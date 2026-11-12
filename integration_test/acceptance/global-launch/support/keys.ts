/**
 * global-launch 인수 테스트가 함께 쓰는 Key 상수와 화면 명세 3절 영어 값과 파일 머리 단언이다.
 *
 * - `GL_KEYS`: 이 에픽 Key 의 레지스트리 문자열이다(brief 5절 표에서 `uxkey:` 를 뗀 값).
 *   구현의 `uxKeyGL` 결과와 같은지는 `expectHeads({ keys: true })` 가 견준다. 스텁 `uxKeyGL` 은 빈 문자열을 내므로 여기서 assertion 으로 실패한다.
 * - `OTU_KEYS`: open-to-unlock 이 단 요소의 레지스트리 문자열이다. 이 에픽은 거기에 새 Key 를 달지 않는다.
 * - `SPEC_EN`: 화면 명세 3절 영어 값(UXDR-0013)을 글자 그대로 옮겼다. 구현 상수를 읽어 만들지 않는다.
 *   ADR 상수가 이 값과 글자 그대로 같은지 `expectHeads({ specEn: true })` 가 단언한다.
 * - `expectHeads`: 화면을 그리거나 문구 상수를 견주는 파일이 `afterEach` 에 둔다. 본문이 먼저 돌아 스텁 위 예외를 드러내고
 *   머리 단언은 마지막에 판정한다. `payButtonCount`·`hangulCount` 는 그 파일이 쓰는 함수만 넘긴다.
 *   `isLocaleEnabled('en')` 머리 단언은 걷었다(2026-11-06 테스트 계획). 스위치 판정은 env 인자로 부르는 TC-global-launch-053 에서 본다.
 *   안에서 `stubGlobalLaunchEnv()` 를 다시 불러 afterEach 등록 순서에 기대지 않는다.
 *
 *   afterEach(restoreEnv);
 *   afterEach(() => expectHeads({ hangulCount, keys: true }));
 *
 * apps/web 의 타입은 `import type` 으로 가져온다. 값은 부작용 없는 문구 모듈에서만 가져온다.
 */

import { expect } from "vitest";

import { OPEN_STEP_CHECKOUT_MESSAGES_EN } from "@/components/open-step/checkout-messages";
import { OPEN_STEP_MESSAGES_EN } from "@/components/open-step/messages";
import { COMMON_ENGLISH_LEGAL_MESSAGES } from "@/components/global-launch/common-english-legal";
import { CHECKOUT_PAYMENT_MESSAGES_EN } from "@/components/global-launch/checkout-payment-messages";
import { SALE_MESSAGES_EN } from "@/components/global-launch/sale-messages";
import { UNCONFIRMED_MESSAGES_EN, UNCONFIRMED_MESSAGES_KO } from "@/components/global-launch/unconfirmed-messages";
import { uxKeyGL, type GlobalLaunchScreen } from "@/components/global-launch/ux-key";

import { assertCounterHeads, type CounterHelpers } from "./preflight";
import { stubGlobalLaunchEnv } from "./switch";

/** 이 에픽 Key 의 (화면 번호, 요소 이름) 짝이다. brief 5절 표 순서를 따른다. */
export const GL_KEY_PAIRS = [
  ["01", "birth_form"],
  ["01", "birth_date_input"],
  ["01", "birth_place_input"],
  ["01", "submit_button"],
  ["01", "match_link"],
  ["01", "loading_status"],
  ["01", "city_empty"],
  ["01", "form_error"],
  ["02", "free_result"],
  ["02", "offer_area"],
  ["02", "offer_title"],
  ["02", "offer_price"],
  ["02", "buy_button"],
  ["02", "eu_unavailable_notice"],
  ["02", "page_loading"],
  ["02", "result_error"],
  ["02", "unconfirmed_notice"],
  ["02", "unconfirmed_contact"],
  ["03", "free_match"],
  ["03", "offer_area"],
  ["03", "offer_title"],
  ["03", "offer_price"],
  ["03", "buy_button"],
  ["03", "eu_unavailable_notice"],
  ["03", "page_loading"],
  ["03", "partner_form"],
  ["03", "partner_birth_input"],
  ["03", "partner_submit"],
  ["03", "partner_error"],
  ["03", "unconfirmed_notice"],
  ["03", "unconfirmed_contact"],
  ["04", "product_name"],
  ["04", "price"],
  ["04", "terms_link"],
  ["04", "refund_link"],
  ["04", "pay_progress"],
  ["04", "pay_error"],
  ["04", "eu_unavailable_notice"],
  ["05", "legal_body"],
  ["05", "refund_same_currency"],
  ["05", "governing_law"],
  ["06", "content"],
  ["06", "not_found"],
] as const satisfies readonly (readonly [GlobalLaunchScreen, string])[];

/** 레지스트리 문자열을 만든다. 구현의 `uxKeyGL` 을 부르지 않는다. */
export function glKey(screen: GlobalLaunchScreen, element: string): string {
  return `ux.global_launch.${screen}.${element}`;
}

/** `"02.buy_button"` 꼴 이름으로 레지스트리 문자열을 찾는 표다. */
export const GL_KEYS = Object.fromEntries(GL_KEY_PAIRS.map(([screen, element]) => [`${screen}.${element}`, glKey(screen, element)])) as Record<
  `${GlobalLaunchScreen}.${string}`,
  string
>;

/** open-to-unlock 이 단 요소의 레지스트리 문자열이다. */
export const OTU_KEYS = {
  luckReportArea: "ux.open_to_unlock.01.report_area",
  luckOpenButton: "ux.open_to_unlock.01.open_button",
  luckOpenProgress: "ux.open_to_unlock.01.open_progress",
  luckOpenError: "ux.open_to_unlock.01.open_error",
  matchReportArea: "ux.open_to_unlock.02.report_area",
  matchOpenButton: "ux.open_to_unlock.02.open_button",
  consentCheckbox: "ux.open_to_unlock.04.consent_checkbox",
  payButton: "ux.open_to_unlock.04.pay_button",
} as const;

/** 화면 명세 3절 영어 값이다. */
export const SPEC_EN = {
  productName: { "luck-deep": "Life Flow In Depth", "match-deep": "Compatibility In Depth" },
  buyButton: { "luck-deep": "Get the full reading", "match-deep": "Get the full compatibility reading" },
  unavailableNotice: "Paid readings aren't available for purchase in your country. Your free reading is still fully available.",
  // 2026-11-01 해외 판매가 엑심베이 US$1.99 에서 KG이니시스 원화 2,900원으로 바뀌었다.
  // 같은 날 사용자 결정으로 영어 화면은 달러 참고 금액을 앞에 두고 실제 청구 원화를 함께 적는다.
  priceLineOverseas: "About US$2, charged as ₩2,900 · One-time payment",
  openStep: {
    tocHeading: "Contents",
    notice:
      "Once you open it, refunds for a change of mind are no longer available. Delivery of the report starts the moment you tap Open report.",
    anyoneOpensNotice:
      "Anyone with this result link can open it, and once anyone does, refunds for a change of mind are no longer available.",
    openButton: "Open report",
    opening: "Opening…",
    errorServer: "We couldn't open the report. Please tap Open report again.",
    errorOffline: "You're offline, so we couldn't open the report. Check your connection and tap Open report again.",
  },
  openStepCheckout: {
    deliveryMethod:
      "Once payment is confirmed, your result page shows the report's contents and an Open report button. The report opens, and delivery starts, only when you tap Open report.",
    withdrawalNotice:
      "Before you tap Open report, you can get a full refund by contacting us by the end of day 7 (23:59:59 KST, Korea time), counting the day after payment is confirmed as day 1. After you tap Open report, no refund is available for a change of mind.",
    anyoneOpensNotice:
      "Once payment is confirmed, anyone with this result link can tap Open report in any browser, and once anyone opens it, no refund is available for a change of mind.",
    consentLabel:
      "I agree that delivery starts when Open report is tapped and that I can't cancel for a refund for a change of mind after that.",
    payButton: "Pay now",
  },
  checkoutPayment: {
    progress: "Opening the payment window…",
    error: "Payment was not completed. Tap Pay now to try again.",
  },
  unconfirmed: {
    notice: "We couldn't confirm your payment. This isn't anything you did wrong. Contact us and we'll look into it for you.",
    contactLabelEn: "Contact us:",
    noticeKo: "결제를 확인하지 못했어요. 손님 잘못이 아니에요. 문의하시면 확인해 드릴게요.",
    contactLabelKo: "문의:",
  },
  legal: {
    openTermsHeading: "Opening a report and refunds",
    clauseOpenStart:
      "Delivery of a paid report starts when you tap Open report. After that, you cannot withdraw from the purchase for a change of mind.",
    clauseRefundWindow:
      "Before you open a report, you can get a full refund by contacting us by the end of day 7, counting the day after the date your payment was confirmed (Korea Standard Time, KST) as day 1.",
    clauseTocPreview: "Before you open a report, you can see its table of contents.",
    refundSameCurrency:
      "Refunds are made in the currency and amount you paid. If you paid in US dollars, you get back the same US dollar amount you paid. If you paid in Korean won, you get back the same Korean won amount. If your card company converted the charge into another currency, the refund on your statement can differ slightly because of the exchange rate.",
    governingLawHeading: "Governing law",
    governingLaw:
      "These Terms are governed by the laws of the Republic of Korea. This does not take away any protection you have under the mandatory consumer protection laws of the country where you live.",
  },
} as const;

export interface HeadOptions extends CounterHelpers {
  /** `GL_KEY_PAIRS` 전부가 `uxKeyGL` 결과와 같은지 견준다. */
  keys?: boolean;
  /**
   * `SPEC_EN` 과 ADR 영어 상수가 글자 그대로 같은지 견준다.
   * `'unconfirmed'` 면 결제 미확인 문구 상수(`UNCONFIRMED_MESSAGES_EN`·`UNCONFIRMED_MESSAGES_KO`)만 견준다.
   * `'openStep'` 이면 리포트 자리 열어보기 문구 상수(`OPEN_STEP_MESSAGES_EN`)만 견준다.
   * `'legal'` 이면 공통 영어 약관 상수(`COMMON_ENGLISH_LEGAL_MESSAGES`)만 견준다.
   * `'sale'` 이면 판매 문구 상수(`SALE_MESSAGES_EN`)만 견준다.
   * 그 파일의 TC 가 기대값으로 쓰는 상수만 보게 해 다른 task 가 채울 상수에 TC 가 묶이지 않게 한다.
   */
  specEn?: boolean | "unconfirmed" | "openStep" | "legal" | "sale";
}

/** 파일 머리 단언이다. 넘긴 셈 도우미와 고른 상수 대조만 단언한다. */
export function expectHeads(options: HeadOptions): void {
  stubGlobalLaunchEnv();
  const { keys, specEn, ...helpers } = options;
  assertCounterHeads(helpers);
  if (keys) expectKeysMatch();
  if (specEn === "unconfirmed") expectUnconfirmedSpecMatches();
  else if (specEn === "openStep") expectOpenStepSpecMatches();
  else if (specEn === "legal") expectLegalSpecMatches();
  else if (specEn === "sale") expectSaleSpecMatches();
  else if (specEn) expectSpecEnMatches();
}

function expectSaleSpecMatches(): void {
  expect(SALE_MESSAGES_EN.productName, "SALE_MESSAGES_EN.productName").toEqual(SPEC_EN.productName);
  expect(SALE_MESSAGES_EN.unavailableNotice, "SALE_MESSAGES_EN.unavailableNotice").toBe(SPEC_EN.unavailableNotice);
  expect(Object.values(SPEC_EN.buyButton), "SALE_MESSAGES_EN.buyButton").toContain(SALE_MESSAGES_EN.buyButton);
}

function expectOpenStepSpecMatches(): void {
  expect(OPEN_STEP_MESSAGES_EN, "OPEN_STEP_MESSAGES_EN").toEqual(SPEC_EN.openStep);
}

/**
 * `refundSameCurrency` 는 빼고 견준다. 그 문장은 TC-global-launch-029 본문에서 견주고,
 * 같은 파일의 027·028 이 그 문장을 고치는 구현 task 에 묶이지 않게 하려는 것이다.
 */
function expectLegalSpecMatches(): void {
  const { refundSameCurrency, ...rest } = COMMON_ENGLISH_LEGAL_MESSAGES;
  void refundSameCurrency;
  expect(rest, "COMMON_ENGLISH_LEGAL_MESSAGES(refundSameCurrency 제외)").toEqual({
    openTerms: {
      heading: SPEC_EN.legal.openTermsHeading,
      clauseOpenStart: SPEC_EN.legal.clauseOpenStart,
      clauseRefundWindow: SPEC_EN.legal.clauseRefundWindow,
      clauseTocPreview: SPEC_EN.legal.clauseTocPreview,
    },
    governingLawHeading: SPEC_EN.legal.governingLawHeading,
    governingLaw: SPEC_EN.legal.governingLaw,
  });
}

function expectUnconfirmedSpecMatches(): void {
  expect(UNCONFIRMED_MESSAGES_EN.notice, "UNCONFIRMED_MESSAGES_EN.notice").toBe(SPEC_EN.unconfirmed.notice);
  expect(UNCONFIRMED_MESSAGES_EN.contactLabel, "UNCONFIRMED_MESSAGES_EN.contactLabel").toContain(SPEC_EN.unconfirmed.contactLabelEn);
  expect(UNCONFIRMED_MESSAGES_KO.notice, "UNCONFIRMED_MESSAGES_KO.notice").toBe(SPEC_EN.unconfirmed.noticeKo);
  expect(UNCONFIRMED_MESSAGES_KO.contactLabel, "UNCONFIRMED_MESSAGES_KO.contactLabel").toContain(SPEC_EN.unconfirmed.contactLabelKo);
}

function expectKeysMatch(): void {
  const mismatched = GL_KEY_PAIRS.filter(([screen, element]) => uxKeyGL(screen, element) !== glKey(screen, element)).map(
    ([screen, element]) => `${screen}.${element}`,
  );
  expect(mismatched, "uxKeyGL 결과가 레지스트리 문자열과 다른 Key").toEqual([]);
}

function expectSpecEnMatches(): void {
  expectSaleSpecMatches();
  expectOpenStepSpecMatches();
  expect(OPEN_STEP_CHECKOUT_MESSAGES_EN, "OPEN_STEP_CHECKOUT_MESSAGES_EN").toEqual(SPEC_EN.openStepCheckout);
  expect(CHECKOUT_PAYMENT_MESSAGES_EN, "CHECKOUT_PAYMENT_MESSAGES_EN").toEqual(SPEC_EN.checkoutPayment);
  expect(UNCONFIRMED_MESSAGES_EN.notice, "UNCONFIRMED_MESSAGES_EN.notice").toBe(SPEC_EN.unconfirmed.notice);
  expect(UNCONFIRMED_MESSAGES_EN.contactLabel, "UNCONFIRMED_MESSAGES_EN.contactLabel").toContain(SPEC_EN.unconfirmed.contactLabelEn);
  expect(UNCONFIRMED_MESSAGES_KO.notice, "UNCONFIRMED_MESSAGES_KO.notice").toBe(SPEC_EN.unconfirmed.noticeKo);
  expect(UNCONFIRMED_MESSAGES_KO.contactLabel, "UNCONFIRMED_MESSAGES_KO.contactLabel").toContain(SPEC_EN.unconfirmed.contactLabelKo);
  expectLegalSpecMatches();
}
