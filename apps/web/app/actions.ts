"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { DEFAULT_LOCALE, findProduct, type Locale } from "@crossfate/narrate";

import { isEnabledLocale, isLocaleEnabled } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { publicPath } from "@/i18n/public-path";
import { addGenderReading, readPickRequest } from "@/lib/genderPick";
import { grantOwnership, isOwner, revokeOwnership } from "@/lib/ownership";
import { checkAge, errorFieldOf, parseBirthFields, type ErrorField, type ParseResult } from "@/lib/parse";
import { targetExists } from "@/lib/payment/confirm";
import { isUnlocked, paymentAdapter, type PaymentCheckout } from "@/lib/purchase";
import { deleteReading, getMatch, getReading, saveMatch, saveReading } from "@/lib/store";
import { unlockCore } from "@/lib/unlock";
import { isPeriodProduct, periodConfirmRedirect } from "@/server/fortune-calendar/products";
import type { StartCheckoutRejectCode } from "@/server/global-launch/start-checkout";
import { decideUnlockCheckout } from "@/server/global-launch/unlock-checkout";
import type { PortOneCheckoutParams } from "@/server/payment/checkout-params";
import { onResultDeleted } from "@/server/groups/on-result-deleted";
import { paidCheckoutRejection } from "@/server/paid-sale/paid-sale-gate";
import { systemClock } from "@/server/time";

export interface FormState {
  error?: string;
  /** 입력 오류일 때 틀린 칸. 화면이 이 칸만 비운다. 입력값은 서버가 돌려주지 않는다. */
  errorField?: ErrorField;
  /** 있으면 브라우저가 이 값으로 결제창을 연다. */
  checkout?: PaymentCheckout | PortOneCheckoutParams;
  /** 결제 시작이 거절된 이유 코드. 없으면 기존 { error } 그대로다. */
  rejectCode?: StartCheckoutRejectCode;
  /** 있으면 브라우저가 이 주소로 옮겨 간다. 기간 상품 결제 확인이 산 기간의 상세 자리를 싣는다. */
  redirectTo?: string;
}

/** 기간 상품(week-deep·year-deep) 결제 확인 성공 때 `confirmPayment` 가 돌려주는 값이다. 키는 `redirectTo` 하나다. */
export type PeriodConfirmPaymentActionResult = { redirectTo: string };

/** 폼이 보낸 언어. 없거나 켜지 않은 언어면 기본 언어로 본다. */
function readLocale(formData: FormData): Locale {
  const value = String(formData.get("locale") ?? "");
  return isEnabledLocale(value) ? value : DEFAULT_LOCALE;
}

function readForm(formData: FormData, locale: Locale): ParseResult {
  const parsed = parseForm(formData, locale);
  if (!parsed.ok) return parsed;
  const age = checkAge(parsed.input.date);
  return age ? { ok: false, error: age } : parsed;
}

function parseForm(formData: FormData, locale: Locale): ParseResult {
  const field = (name: string) => String(formData.get(name) ?? "");
  return parseBirthFields({
    date: field("date"),
    time: field("time"),
    unknownTime: formData.get("unknownTime") === "on",
    gender: field("gender"),
    calendar: String(formData.get("calendar") ?? "solar"),
    leapMonth: formData.get("leapMonth") === "on",
    place: {
      country: field("placeCountry"),
      city: field("placeCity"),
      name: field("placeName"),
      lat: field("placeLat"),
      lon: field("placeLon"),
      tz: field("placeTz"),
    },
    locale,
  });
}

function readNickname(formData: FormData): string | undefined {
  const value = String(formData.get("nickname") ?? "").trim();
  return value || undefined;
}

export async function createReading(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const locale = readLocale(formData);
  const parsed = readForm(formData, locale);
  if (!parsed.ok) {
    return { error: getMessages(locale).ui.errors[parsed.error], errorField: errorFieldOf(parsed.error) };
  }

  const reading = await saveReading(parsed.input, readNickname(formData));
  await grantOwnership(reading.id);
  redirect(publicPath(locale, `/result/${reading.id}`));
}

/**
 * 성별 없이 만든 결과에 성별을 더해 새 결과로 보낸다.
 *
 * 서버 액션은 화면 없이 요청을 직접 보내도 실행된다. 그래서 소유자 검사를 `addGenderReading` 안에서
 * 맨 먼저 하고 요청에서는 결과 아이디와 성별만 읽는다. 새 결과 주소에 `#paywall` 을 붙여 결제 구획이 바로 보이게 한다.
 */
export async function pickGender(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const locale = readLocale(formData);
  const errors = getMessages(locale).ui.errors;

  const result = await addGenderReading(readPickRequest(formData), {
    isOwner,
    getReading,
    saveReading,
    grantOwnership,
  });
  if (!result.ok) {
    return {
      error: {
        not_owner: errors.notOwnerPick,
        bad_gender: errors.badGender,
        not_found: errors.readingGone,
      }[result.code],
    };
  }
  redirect(`${publicPath(locale, `/result/${result.id}`)}#paywall`);
}

/**
 * 결과를 만든 사람이 자기 결과를 지운다.
 *
 * 결과를 만든 브라우저의 소유 쿠키로 확인한다. 링크를 공유받은 사람은 지울 수
 * 없다. 그 결과로 만든 궁합도 함께 지워진다.
 */
export async function deleteMyReading(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const locale = readLocale(formData);
  const errors = getMessages(locale).ui.errors;
  const id = String(formData.get("readingId") ?? "").trim();

  if (!id || !(await isOwner(id))) return { error: errors.notOwner };
  if (formData.get("confirm") !== "on") return { error: errors.deleteConfirm };

  await deleteReading(id);
  try {
    await onResultDeleted(id);
  } catch (error) {
    // 정리가 실패해도 지우기 응답은 막지 않는다. 남은 멤버 행은 볼 때 거른다.
    console.error("결과 지우기 뒤 그룹 정리에 실패했다", error);
  }
  await revokeOwnership(id);
  redirect(publicPath(locale, "/deleted"));
}

/** 유료 리포트를 연다. 판정은 `lib/unlock.ts` 의 `unlockCore` 가 하고 여기서는 폼 읽기·오류 문구·화면 갱신만 맡는다. */
export async function unlockReport(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  // 결제가 닫힌 언어의 결제 시작은 구매 기록·결제 대행사 호출 전에 거절한다.
  const rejected = paidCheckoutRejection(formData.get("locale"));
  if (rejected) return rejected;

  const locale = readLocale(formData);

  const rawProductId = String(formData.get("productId") ?? "");
  if (isPeriodProduct(rawProductId)) {
    // 기간 상품 코어는 server-only 모듈을 끌어온다. 결제 폼 시험이 이 모듈을 불러도 깨지지 않게 갈래 안에서 불러온다.
    const { startPeriodCheckout } = await import("@/server/fortune-calendar/period-checkout");
    const started = await startPeriodCheckout({
      productId: rawProductId,
      targetId: String(formData.get("targetId") ?? "").trim(),
      locale,
      consent: formData.get("consent") === "on",
      // 쿠키는 group-deep 만 쓴다. week-deep·year-deep 은 헤더를 읽지 않는다.
      cookieHeader: rawProductId === "group-deep" ? (await headers()).get("cookie") : null,
    });
    if (!started.ok) return { error: getMessages(locale).ui.errors[started.error] };
    return { checkout: started.checkout };
  }

  const product = findProduct(rawProductId, locale);
  const targetId = String(formData.get("targetId") ?? "").trim();
  const result = await unlockCore(
    {
      now: () => new Date(),
      targetExists: (productId, targetId) =>
        targetExists({ getReading, getMatch }, productId, targetId),
      isUnlocked,
      adapter: paymentAdapter,
    },
    {
      product,
      targetId,
      consent: formData.get("consent") === "on",
    },
  );

  if (!result.ok) return { error: getMessages(locale).ui.errors[result.error] };
  if (result.checkout && product) {
    // 판매 제안이 정해진 두 언어 밖은 이 에픽 전 결제창 값 그대로다.
    if (!isLocaleEnabled(locale)) return { checkout: result.checkout };
    // 접속 나라 읽기 모듈은 server-only 라 결제 폼 시험이 이 파일을 불러도 깨지지 않게 갈래 안에서 불러온다.
    const { getSaleContext } = await import("@/server/global-launch/access-country-source");
    const decision = await decideUnlockCheckout(
      { checkout: result.checkout, product: product.id, subjectId: targetId, locale },
      await getSaleContext(locale),
    );
    if (decision.kind === "ready") return { checkout: decision.checkout };
    const errors = getMessages(locale).ui.errors;
    const unavailable = decision.code === "sale_unavailable" || decision.code === "channel_unavailable";
    return { error: unavailable ? errors.payUnavailable : errors.payFailed, rejectCode: decision.code };
  }
  revalidatePath("/");
  return {};
}

/**
 * 결제창을 거친 결제를 서버가 포트원에 다시 물어 확인하고 구매로 기록한다.
 *
 * 브라우저가 알려 준 결제 아이디만 쓰고, 금액과 상태는 서버가 조회해서 판정한다.
 * 결제 아이디 모양과 대상 존재 확인은 어댑터의 `confirm` 이 포트원을 부르기 전에 한다.
 */
export async function confirmPayment(input: {
  paymentId: string;
  productId: string;
  targetId: string;
  locale: string;
}): Promise<FormState> {
  const locale = isEnabledLocale(input.locale) ? input.locale : DEFAULT_LOCALE;
  if (isPeriodProduct(input.productId)) {
    const { confirmPeriodCheckout } = await import("@/server/fortune-calendar/period-checkout");
    const confirmed = await confirmPeriodCheckout({
      paymentId: input.paymentId,
      productId: input.productId,
      targetId: input.targetId,
    });
    if (confirmed.status === "confirmed") {
      revalidatePath("/");
      // 결제 화면은 궁합·결과 페이지와 떨어진 주소라 다시 그려도 폼이 남는다. 모바일 복귀 route 와 같은 함수로 주소를 받는다.
      const redirectTo = await periodConfirmRedirect({
        purchase: confirmed.purchase,
        locale,
        now: systemClock.now(),
      });
      const result: PeriodConfirmPaymentActionResult = { redirectTo };
      return result;
    }
    const errors = getMessages(locale).ui.errors;
    return { error: confirmed.reason === "bad_input" ? errors.badProduct : errors.payFailed };
  }
  const product = findProduct(input.productId, locale);
  if (!product || !input.targetId || !input.paymentId) {
    return { error: getMessages(locale).ui.errors.badProduct };
  }

  const { confirmCheckoutPayment } = await import("@/server/payment/confirm-checkout");
  const result = await confirmCheckoutPayment({
    productId: product.id,
    targetId: input.targetId,
    paymentId: input.paymentId,
  });
  if (!result.ok) return { error: getMessages(locale).ui.errors.payFailed };
  revalidatePath("/");
  return {};
}

/**
 * 초대받은 사람이 자기 생일을 넣으면 궁합이 만들어진다.
 *
 * 초대한 쪽은 이미 저장돼 있으므로 아이디만 받아 짝을 짓는다.
 */
export async function createMatch(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const locale = readLocale(formData);
  const errors = getMessages(locale).ui.errors;
  const inviterId = String(formData.get("inviterId") ?? "").trim();
  if (!inviterId) return { error: errors.badInvite };

  const parsed = readForm(formData, locale);
  if (!parsed.ok) return { error: errors[parsed.error], errorField: errorFieldOf(parsed.error) };

  const partner = await saveReading(parsed.input, readNickname(formData));
  await grantOwnership(partner.id);
  const match = await saveMatch(inviterId, partner.id);

  redirect(publicPath(locale, `/match/${match.id}`));
}
