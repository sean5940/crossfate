"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { DEFAULT_LOCALE, findProduct } from "@crossfate/narrate";

import { isEnabledLocale, isLocaleEnabled, localePath, type AppLocale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { addGenderReading, readPickRequest } from "@/lib/genderPick";
import { grantOwnership, isOwner, revokeOwnership } from "@/lib/ownership";
import {
  readLocale,
  submitMatch,
  submitMatchWithMine,
  submitReading,
  type SubmitErrorField,
  type SubmitResult,
} from "@/lib/birth-submit";
import { targetExists } from "@/lib/payment/confirm";
import { isUnlocked, paymentAdapter, type PaymentCheckout } from "@/lib/purchase";
import { deleteMatch, deleteReading, getMatch, getReading, saveReading } from "@/lib/store";
import { unlockCore } from "@/lib/unlock";
import { isPeriodProduct, periodConfirmRedirect } from "@/server/fortune-calendar/products";
import type { SaleContext } from "@/server/global-launch/sale-offer";
import { decideUnlockCheckout, type UnlockCheckoutRejectCode } from "@/server/global-launch/unlock-checkout";
import type { PortOneCheckoutParams } from "@/server/payment/checkout-params";
import { onResultDeleted } from "@/server/groups/on-result-deleted";
import { matchesOfSamePerson, matchHasPurchase, matchOwnership } from "@/server/invite/match-owner";
import { isFreeOpen } from "@/server/paid-sale/free-open";
import { paidCheckoutRejection } from "@/server/paid-sale/paid-sale-gate";
import { getRequestSmokeMarker } from "@/server/smoke-marker/smoke-marker-source";
import { systemClock } from "@/server/time";

export interface FormState {
  error?: string;
  /** 입력 오류일 때 틀린 칸. 화면이 이 칸만 비운다. 입력값은 서버가 돌려주지 않는다. */
  errorField?: SubmitErrorField;
  /** 있으면 브라우저가 이 값으로 결제창을 연다. */
  checkout?: PaymentCheckout | PortOneCheckoutParams;
  /** 결제 시작이 거절된 이유 코드. 없으면 기존 { error } 그대로다. */
  rejectCode?: UnlockCheckoutRejectCode;
  /** 있으면 브라우저가 이 주소로 옮겨 간다. 기간 상품 결제 확인이 산 기간의 상세 자리를 싣는다. */
  redirectTo?: string;
}

/** 초대 화면의 제출 결과다. 성공이면 옮겨 갈 궁합 주소를 싣는다. */
export type MatchSubmitResult = { ok: true; matchPath: string } | { ok: false; state: FormState };

/** 기간 상품(week-deep·year-deep) 결제 확인 성공 때 `confirmPayment` 가 돌려주는 값이다. 키는 `redirectTo` 하나다. */
export type PeriodConfirmPaymentActionResult = { redirectTo: string };

export async function createReading(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const submitted = await submitReading(formData);
  if (!submitted.ok) return { error: submitted.error, errorField: submitted.errorField };
  redirect(submitted.path);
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

  const marker = await getRequestSmokeMarker();
  const result = await addGenderReading(
    readPickRequest(formData),
    {
      isOwner,
      getReading,
      saveReading,
      grantOwnership,
    },
    marker,
  );
  if (!result.ok) {
    return {
      error: {
        not_owner: errors.notOwnerPick,
        bad_gender: errors.badGender,
        not_found: errors.readingGone,
      }[result.code],
    };
  }
  redirect(`${localePath(locale, `/result/${result.id}`)}#paywall`);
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
  redirect(localePath(locale, "/deleted"));
}

/**
 * 궁합 하나만 지운다. 두 결과와 다른 사람과의 궁합은 남는다. 같은 사람이 두 번 넣은 궁합은 함께 지운다.
 *
 * 두 결과 가운데 하나를 만든 브라우저만 지울 수 있다. 구매 기록이 있는 궁합은 화면에 칸이 없고 여기서도 지우지 않는다.
 */
export async function deleteMyMatch(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const locale = readLocale(formData);
  const errors = getMessages(locale).ui.errors;
  const id = String(formData.get("matchId") ?? "").trim();

  const match = id ? await getMatch(id) : null;
  // 상대가 먼저 지운 궁합이다.
  if (!match) return { error: errors.readingGone };
  const { ownsA, boardId } = await matchOwnership(match);
  if (boardId === null || (await matchHasPurchase(id))) return { error: errors.notOwner };
  if (formData.get("confirm") !== "on") return { error: errors.deleteConfirm };

  // 누른 궁합을 맨 나중에 지운다. 중간에 실패해도 이 화면이 남아 다시 누를 수 있다.
  for (const again of await matchesOfSamePerson(match, ownsA)) await deleteMatch(again);
  await deleteMatch(id);
  // 하단 메뉴가 미리 받아 둔 첫 화면에 지운 사람이 세어져 있다. 브라우저가 그것을 버리게 한다.
  revalidatePath("/");
  redirect(localePath(locale, `/invite/${boardId}`));
}

/** 판매 제안 결제 폼이 실어 보낸, 손님이 본 가격의 통화. 모르는 값은 없는 것으로 읽는다. */
function readShownCurrency(formData: FormData): "KRW" | "USD" | undefined {
  const value = formData.get("offerCurrency");
  return value === "KRW" || value === "USD" ? value : undefined;
}

/** 판매 제안 결제 폼이 실어 보낸, 손님이 본 가격의 금액(최소 단위 정수). 0 이상 정수가 아니면 없는 것으로 읽는다. */
function readShownAmount(formData: FormData): number | undefined {
  const value = formData.get("offerAmount");
  if (typeof value !== "string" || !/^\d{1,9}$/.test(value)) return undefined;
  return Number(value);
}

/**
 * 접속 나라와 판매 스위치로 판매 맥락을 만든다.
 * 접속 나라 읽기 모듈은 server-only 라 결제 폼 시험이 이 파일을 불러도 깨지지 않게 부를 때 불러온다.
 */
async function loadSaleContext(locale: AppLocale): Promise<SaleContext> {
  const { getSaleContext } = await import("@/server/global-launch/access-country-source");
  return getSaleContext(locale);
}

/** 유료 리포트를 연다. 판정은 `lib/unlock.ts` 의 `unlockCore` 가 하고 여기서는 폼 읽기·오류 문구·화면 갱신만 맡는다. */
export async function unlockReport(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  // 무료 열기 동안에는 어떤 판정보다 먼저 결제 시작을 거절한다. 구매 기록도 결제 대행사 호출도 없다(ADR-0069 2.8).
  if (isFreeOpen()) {
    return { error: getMessages(readLocale(formData)).ui.errors.payUnavailable, rejectCode: "free_open" };
  }
  // 판매 스위치(GLOBAL_SALES)가 꺼져 있으면 결제가 닫힌 언어의 결제 시작을 구매 기록·결제 대행사 호출 전에 거절한다(ADR-0021).
  // 켜져 있으면 거절하지 않고 아래 판매 제안 판정(decideUnlockCheckout)만 따른다. EU·영국 접속은 거기서 sale_unavailable 이다.
  // 한국어는 스위치와 상관없이 열려 있어 판매 맥락은 영어 요청에서만 미리 읽는다. 그 밖의 언어는 판매 맥락이 없어 늘 거절된다.
  const rawLocale = formData.get("locale");
  const earlySaleContext = rawLocale === "en" ? await loadSaleContext("en") : null;
  if (earlySaleContext?.salesOpen !== true) {
    const rejected = paidCheckoutRejection(rawLocale);
    if (rejected) return rejected;
  }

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
    if (!started.ok) {
      const errors = getMessages(locale).ui.errors;
      if (started.error === "free_open") return { error: errors.payUnavailable, rejectCode: "free_open" };
      return { error: errors[started.error] };
    }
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
    const decision = await decideUnlockCheckout(
      {
        checkout: result.checkout,
        product: product.id,
        subjectId: targetId,
        locale,
        shownCurrency: readShownCurrency(formData),
        shownAmount: readShownAmount(formData),
      },
      earlySaleContext ?? (await loadSaleContext(locale)),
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
 * 옮겨 가기는 브라우저가 `invite_submit` 을 보낸 뒤 하므로 여기서는 redirect 하지 않고 궁합 주소를 돌려준다.
 */
export async function createMatch(formData: FormData): Promise<MatchSubmitResult> {
  return matchResult(await submitMatch(formData));
}

/** 초대받은 사람이 이 브라우저에서 전에 만든 결과로 궁합을 연다. 돌려주는 값은 `createMatch` 와 같다. */
export async function matchWithMine(formData: FormData): Promise<MatchSubmitResult> {
  return matchResult(await submitMatchWithMine(formData));
}

function matchResult(submitted: SubmitResult): MatchSubmitResult {
  if (!submitted.ok) return { ok: false, state: { error: submitted.error, errorField: submitted.errorField } };
  return { ok: true, matchPath: submitted.path };
}
