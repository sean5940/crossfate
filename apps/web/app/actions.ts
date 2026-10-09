"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { DEFAULT_LOCALE, findProduct, type Locale } from "@crossfate/narrate";

import { isEnabledLocale, localePath } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { addGenderReading, readPickRequest } from "@/lib/genderPick";
import { grantOwnership, isOwner, revokeOwnership } from "@/lib/ownership";
import { checkAge, errorFieldOf, parseBirthFields, type ErrorField, type ParseResult } from "@/lib/parse";
import { targetExists } from "@/lib/payment/confirm";
import { isUnlocked, paymentAdapter, type PaymentCheckout } from "@/lib/purchase";
import { deleteReading, getMatch, getReading, saveMatch, saveReading } from "@/lib/store";

export interface FormState {
  error?: string;
  /** 입력 오류일 때 틀린 칸. 화면이 이 칸만 비운다. 입력값은 서버가 돌려주지 않는다. */
  errorField?: ErrorField;
  /** 있으면 브라우저가 이 값으로 결제창을 연다. */
  checkout?: PaymentCheckout;
}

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
  redirect(localePath(locale, `/result/${reading.id}`));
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
  await revokeOwnership(id);
  redirect(localePath(locale, "/deleted"));
}

/**
 * 유료 리포트를 연다.
 *
 * 로컬 `next dev` 처럼 포트원 값이 없는 개발 환경(Worker 에서는 `PAYMENT_MODE=dev` 를
 * 명시한 때만)에서는 개발용 어댑터가 돈을 받지 않고 연다. 그 사실은 어댑터가
 * 알려주고, 구매 기록에도 실제 결제가 아니었음을 남긴다. 포트원이 켜져 있으면
 * 결제창을 열 값만 돌려주고, 기록은 결제를 확인한 뒤에 한다(`confirmPayment`).
 */
export async function unlockReport(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const locale = readLocale(formData);
  const productId = String(formData.get("productId") ?? "");
  const targetId = String(formData.get("targetId") ?? "").trim();

  const product = findProduct(productId, locale);
  if (!product || !targetId) {
    return { error: getMessages(locale).ui.errors.badProduct };
  }
  // 청약철회 제한과 미리보기를 확인했다는 표시가 있어야 연다. 화면이 버튼을
  // 막아 두지만 요청을 직접 보내는 경우까지 여기서 막는다.
  if (formData.get("consent") !== "on") {
    return { error: getMessages(locale).ui.errors.needConsent };
  }

  // 없는 결과·궁합의 구매 기록이나 결제창이 만들어지지 않게 한다.
  if (!(await targetExists({ getReading, getMatch }, product.id, targetId))) {
    return { error: getMessages(locale).ui.errors.badProduct };
  }

  if (await isUnlocked(product.id, targetId)) {
    revalidatePath("/");
    return {};
  }

  const adapter = paymentAdapter();
  const prepared = await adapter.prepare({
    productId: product.id,
    targetId,
    orderName: product.name,
    amount: product.price,
  });

  if (!prepared.ok) return { error: getMessages(locale).ui.errors.payUnavailable };
  if (prepared.mode === "window") return { checkout: prepared.checkout };

  const result = await adapter.confirm({ productId: product.id, targetId });
  if (!result.ok) return { error: getMessages(locale).ui.errors.payFailed };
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
  const product = findProduct(input.productId, locale);
  if (!product || !input.targetId || !input.paymentId) {
    return { error: getMessages(locale).ui.errors.badProduct };
  }

  const result = await paymentAdapter().confirm({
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

  redirect(localePath(locale, `/match/${match.id}`));
}
