/**
 * 결제 화면 법 고지 문구의 판 (ADR-0029 6절). 부수 효과가 없다.
 *
 * 판 표는 `liveAt` 오름차순이고 시각을 받으면 그 시각에 시행 중이던 판을 고른다.
 * 결제 화면은 화면을 그리는 시각으로, 동의 기록은 체크한 시각으로 판을 읽는다.
 * 해요체 새 판은 한국어에만 있다. 다른 로캘은 시각과 상관없이 그 로캘 문구를 낸다.
 */
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { OPEN_STEP_CHECKOUT_MESSAGES_KO, getOpenStepCheckoutMessages, splitWithdrawalNotice } from "./checkout-messages";
import type { OpenStepCheckoutMessages } from "./checkout-messages";

export type CheckoutLegalEditionId = "open-to-unlock" | "haeyo-2026";

/** `liveAt` 은 오프셋이 붙은 ISO 8601 이다. */
export interface CheckoutLegalEdition {
  id: CheckoutLegalEditionId;
  liveAt: string;
  messages: Readonly<Record<PremiumProduct, OpenStepCheckoutMessages>>;
}

/**
 * haeyo-2026 판이 서는 시각이다. 지금 값은 task 명세가 정한 미래 자리값이고 실제 값은 배포 PR 이 정한다(ADR-0030 2절 확인 8).
 */
export const HAEYO_EDITION_LIVE_AT = "2026-12-31T23:00:00+09:00";

/**
 * 두 상품이 같이 쓰는 해요체 글이다. 지금 판 글에서 끝맺음만 바꿨다.
 * 누구나 열기 고지는 궁합 리포트도 「이 결과 링크」 낱말을 그대로 쓴다. 낱말을 바꾸면 뜻이 바뀌어 이 판의 범위 밖이다.
 */
const HAEYO_SHARED_KO = {
  withdrawalNotice:
    "열어보기를 누르기 전에는 결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지 문의하시면 결제 금액 전액을 환불해 드려요. 열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없어요.",
  anyoneOpensNotice:
    "결제가 확인되면 이 결과 링크를 가진 사람은 누구나 어느 브라우저에서나 열어보기를 누를 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요.",
  consentLabel:
    "열어보기를 누르면 리포트 제공이 시작되고, 그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없다는 데 동의해요.",
  payButton: "결제하기",
} as const;

/** 제공 방법 글은 상품마다 리포트가 보이는 화면 이름만 다르다. */
export const CHECKOUT_LEGAL_MESSAGES_HAEYO_KO: Readonly<Record<PremiumProduct, OpenStepCheckoutMessages>> = {
  "luck-deep": {
    ...HAEYO_SHARED_KO,
    deliveryMethod:
      "결제가 확인되면 결과 화면에 리포트 목차와 열어보기 버튼이 보여요. 열어보기를 눌러야 리포트 본문이 열리고, 그때 리포트 제공이 시작돼요.",
  },
  "match-deep": {
    ...HAEYO_SHARED_KO,
    deliveryMethod:
      "결제가 확인되면 궁합 화면에 리포트 목차와 열어보기 버튼이 보여요. 열어보기를 눌러야 리포트 본문이 열리고, 그때 리포트 제공이 시작돼요.",
  },
};

const OPEN_TO_UNLOCK_EDITION: CheckoutLegalEdition = {
  id: "open-to-unlock",
  // open-to-unlock 판이 선 실제 시각은 Source 에 없다. 첫 판이라 어느 시각이든 이 판이 골라지므로 임시값을 뒀다.
  liveAt: "1970-01-01T00:00:00+09:00",
  messages: {
    "luck-deep": OPEN_STEP_CHECKOUT_MESSAGES_KO,
    "match-deep": OPEN_STEP_CHECKOUT_MESSAGES_KO,
  },
};

/** `liveAt` 오름차순이다. */
export const CHECKOUT_LEGAL_EDITIONS: readonly CheckoutLegalEdition[] = [
  OPEN_TO_UNLOCK_EDITION,
  { id: "haeyo-2026", liveAt: HAEYO_EDITION_LIVE_AT, messages: CHECKOUT_LEGAL_MESSAGES_HAEYO_KO },
];

/** `liveAt <= at` 인 판 가운데 가장 늦은 판을 고른다. 그런 판이 없으면 첫 판이다. */
export function checkoutLegalEditionAt(at: Date): CheckoutLegalEdition {
  let chosen = OPEN_TO_UNLOCK_EDITION;
  for (const edition of CHECKOUT_LEGAL_EDITIONS) {
    if (Date.parse(edition.liveAt) <= at.getTime()) chosen = edition;
  }
  return chosen;
}

/** 동의를 체크한 시각에 시행 중이던 판의 id 다. */
export function consentEditionAt(checkedAt: Date): CheckoutLegalEditionId {
  return checkoutLegalEditionAt(checkedAt).id;
}

/** 한국어는 `at` 시각의 판에서 상품 문구를 고르고 다른 로캘은 그 로캘 문구를 그대로 낸다. */
export function getCheckoutLegalMessages(locale: string, product: PremiumProduct, at: Date): OpenStepCheckoutMessages {
  if (locale === "ko") return checkoutLegalEditionAt(at).messages[product];
  return getOpenStepCheckoutMessages(locale);
}

export interface LegalNoticePair {
  slot: "restriction" | "consentLabel" | "withdrawalNotice" | "deliveryMethod" | "anyoneOpensNotice";
  product: PremiumProduct;
  before: string;
  after: string;
  keep: readonly string[];
}

const LEGAL_NOTICE_PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];

/**
 * 자리마다 두 판 글에 글자 그대로 남아야 하는 구절이다. 두 상품이 같은 값을 쓴다.
 * 제공 방법의 「이 화면에」·「결과 화면에」·「궁합 화면에」 는 판마다 낱말이 달라 넣지 않는다.
 */
const LEGAL_NOTICE_KEEP_KO: Readonly<Record<LegalNoticePair["slot"], readonly string[]>> = {
  restriction: ["열어보기를 누른 뒤에는", "단순 변심"],
  consentLabel: ["열어보기를 누르면 리포트 제공이 시작", "단순 변심으로는 청약철회(환불)를 할 수 없다는 데 동의"],
  withdrawalNotice: [
    "열어보기를 누르기 전에는",
    "결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지",
    "결제 금액 전액",
    "열어보기를 누른 뒤에는",
    "단순 변심",
  ],
  deliveryMethod: ["열어보기를 눌러야 리포트 본문이", "리포트 제공이 시작"],
  anyoneOpensNotice: [
    "이 결과 링크를 가진 사람은 누구나 어느 브라우저에서나 열어보기를 누를 수",
    "누가 열든 그때부터 단순 변심으로는 환불할 수 없",
  ],
};

/** 제한 사실 자리는 청약철회 안내의 둘째 문장이다. 나머지 자리는 메시지 칸 글 그대로다. */
function legalNoticeSlotText(messages: OpenStepCheckoutMessages, slot: LegalNoticePair["slot"]): string {
  if (slot === "restriction") return splitWithdrawalNotice(messages.withdrawalNotice).restriction;
  return messages[slot];
}

/** 첫 판과 해요체 판의 법 고지 짝이다. 두 상품 곱하기 다섯 자리, 열 개다. */
export const LEGAL_NOTICE_PAIRS_KO: readonly LegalNoticePair[] = LEGAL_NOTICE_PRODUCTS.flatMap((product) =>
  (Object.keys(LEGAL_NOTICE_KEEP_KO) as LegalNoticePair["slot"][]).map((slot) => ({
    slot,
    product,
    before: legalNoticeSlotText(OPEN_TO_UNLOCK_EDITION.messages[product], slot),
    after: legalNoticeSlotText(CHECKOUT_LEGAL_MESSAGES_HAEYO_KO[product], slot),
    keep: LEGAL_NOTICE_KEEP_KO[slot],
  })),
);

/** 끝에 붙은 공백·마침표·물음표·느낌표·말줄임표·닫는 따옴표·닫는 괄호다. */
const TRAILING_MARKS = /[\s.!?…"'」』)\]]+$/u;

/** 끝 부호를 뗀 마지막 글자가 「요」 이면 참이다. */
export function endsWithHaeyo(sentence: string): boolean {
  return sentence.replace(TRAILING_MARKS, "").endsWith("요");
}
