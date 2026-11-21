/**
 * 운영 문구 상수가 `copy.ts` 의 기대값과 글자 그대로 같은지 단언하는 머리 단언이다.
 * TC 가 시험 몸체 첫머리에서 자기가 쓰는 묶음만 골라 부른다. 파일 머리나 `beforeAll` 에 두지 않는다.
 * 한 묶음이 어긋나도 다른 TC 가 함께 빨개지지 않게 한 앞 에픽 규칙이다.
 *
 * 어긋난 칸을 `칸: 기대 / 실제` 로 모아 한 번에 단언한다. 운영 모듈은 함수 안에서 동적 import 한다.
 * 이 파일을 부르는 시험 파일은 머리에서 `server-only` 를 대체해야 한다.
 * 스텁에서는 실패하는 것이 정상이라 `env:` 시험은 부르지 않는다.
 * 짝이 안 맞는 칸이 나오면 이 파일을 고치지 않고 구현 task 에 알린다.
 *
 * 견주지 않는 것(구현 문서 판정 요약 6번): 새 제한 사실 문장(해요체)과 `RECEIPT_DELIVERY_METHOD_KO` 는 운영 상수 자리가
 * ADR-0029 6절 export 에 없다. 제한 사실 문장은 `restriction_sentence` Key 요소 글을 읽는 TC 가 `CHECKOUT_COPY` 와 견준다.
 */

import { expect } from "vitest";

import { CHECKOUT_COPY, INVITE_COPY, RECEIPT_COPY, RESULT_COPY } from "./copy";

type Locale = "ko" | "en";

function collector() {
  const mismatches: string[] = [];
  const same = (label: string, expected: string, actual: string | undefined): void => {
    if (expected !== actual) mismatches.push(`${label}: 기대 ${JSON.stringify(expected)} / 실제 ${JSON.stringify(actual)}`);
  };
  return { mismatches, same };
}

/** 결과 화면 묶음 소제목 셋(ko·en)을 견준다. */
export async function assertResultCopy(): Promise<void> {
  const { getResultSectionGroupMessages } = await import("@/server/result-view/section-groups");
  const { mismatches, same } = collector();

  for (const locale of ["ko", "en"] as const satisfies readonly Locale[]) {
    const actual = getResultSectionGroupMessages(locale);
    const expected = RESULT_COPY[locale].sectionGroups;
    same(`getResultSectionGroupMessages(${locale}).self`, expected.self, actual.self);
    same(`getResultSectionGroupMessages(${locale}).timing`, expected.timing, actual.timing);
    same(`getResultSectionGroupMessages(${locale}).more`, expected.more, actual.more);
  }

  expect(mismatches, "결과 화면 문구가 운영 상수와 다른 칸").toEqual([]);
}

/** 결제 안내 카드 버튼 글(ko·en)을 견준다. */
export async function assertGuideCardCopy(): Promise<void> {
  const { getGuideCardMessages } = await import("@/components/premium/PurchaseGuideCard");
  const { mismatches, same } = collector();

  for (const locale of ["ko", "en"] as const satisfies readonly Locale[]) {
    same(`getGuideCardMessages(${locale}).buttonLabel`, RESULT_COPY[locale].guideCardButton, getGuideCardMessages(locale).buttonLabel);
  }

  expect(mismatches, "결제 안내 카드 문구가 운영 상수와 다른 칸").toEqual([]);
}

/** 초대 폼 제목 둘, 제출 버튼, 불러오는 중 글을 견준다. */
export async function assertInviteCopy(): Promise<void> {
  const { getInviteFormMessages } = await import("@/components/invite/InvitePageBody");
  const { mismatches, same } = collector();
  const actual = getInviteFormMessages("ko");

  same("getInviteFormMessages(ko).titleGuest", INVITE_COPY.titleGuest, actual.titleGuest);
  same("getInviteFormMessages(ko).titleOwner", INVITE_COPY.titleOwner, actual.titleOwner);
  same("getInviteFormMessages(ko).submit", INVITE_COPY.submit, actual.submit);
  same("getInviteFormMessages(ko).loading", INVITE_COPY.loading, actual.loading);

  expect(mismatches, "초대 문구가 운영 상수와 다른 칸").toEqual([]);
}

/**
 * 법 고지 새 글(해요체) 다섯 칸과 영수증 청약철회 글을 견준다.
 * match-deep 누구나 열기 문장은 값 대신 모양을 본다.
 * 끝이 `요.` 여야 하고 `LEGAL_NOTICE_PAIRS_KO` 에 그 행이 있어야 한다.
 * 행의 `before` 는 지금 문장과 같아야 하고 `keep` 구절은 새 문장에 모두 들어 있어야 한다. 행이 없으면 실패한다.
 */
export async function assertLegalCopy(): Promise<void> {
  const legal = await import("@/components/open-step/legal-editions");
  const checkout = await import("@/components/open-step/checkout-messages");
  const receipt = await import("@/lib/receipt");
  const { mismatches, same } = collector();

  const luck = legal.CHECKOUT_LEGAL_MESSAGES_HAEYO_KO["luck-deep"];
  same("CHECKOUT_LEGAL_MESSAGES_HAEYO_KO['luck-deep'].deliveryMethod", CHECKOUT_COPY.deliveryMethod.luckDeep, luck.deliveryMethod);
  same("CHECKOUT_LEGAL_MESSAGES_HAEYO_KO['luck-deep'].withdrawalNotice", CHECKOUT_COPY.withdrawalNotice, luck.withdrawalNotice);
  same("CHECKOUT_LEGAL_MESSAGES_HAEYO_KO['luck-deep'].anyoneOpensNotice", CHECKOUT_COPY.anyoneOpensLuckDeep, luck.anyoneOpensNotice);
  same("CHECKOUT_LEGAL_MESSAGES_HAEYO_KO['luck-deep'].consentLabel", CHECKOUT_COPY.consentLabel, luck.consentLabel);
  same("CHECKOUT_LEGAL_MESSAGES_HAEYO_KO['luck-deep'].payButton", CHECKOUT_COPY.payButton, luck.payButton);

  const match = legal.CHECKOUT_LEGAL_MESSAGES_HAEYO_KO["match-deep"];
  same("CHECKOUT_LEGAL_MESSAGES_HAEYO_KO['match-deep'].deliveryMethod", CHECKOUT_COPY.deliveryMethod.matchDeep, match.deliveryMethod);
  same("CHECKOUT_LEGAL_MESSAGES_HAEYO_KO['match-deep'].withdrawalNotice", CHECKOUT_COPY.withdrawalNotice, match.withdrawalNotice);
  same("CHECKOUT_LEGAL_MESSAGES_HAEYO_KO['match-deep'].consentLabel", CHECKOUT_COPY.consentLabel, match.consentLabel);
  same("CHECKOUT_LEGAL_MESSAGES_HAEYO_KO['match-deep'].payButton", CHECKOUT_COPY.payButton, match.payButton);

  same("RECEIPT_WITHDRAWAL_KO", RECEIPT_COPY.withdrawalText, receipt.RECEIPT_WITHDRAWAL_KO);

  const anyoneOpens = match.anyoneOpensNotice;
  if (!anyoneOpens.endsWith("요.")) {
    mismatches.push(`CHECKOUT_LEGAL_MESSAGES_HAEYO_KO['match-deep'].anyoneOpensNotice: 끝이 「요.」 여야 한다 / 실제 ${JSON.stringify(anyoneOpens)}`);
  }
  const pair = legal.LEGAL_NOTICE_PAIRS_KO.find((row) => row.product === "match-deep" && row.slot === "anyoneOpensNotice");
  if (pair === undefined) {
    mismatches.push("LEGAL_NOTICE_PAIRS_KO: ('match-deep', 'anyoneOpensNotice') 행이 없다");
  } else {
    same("LEGAL_NOTICE_PAIRS_KO match-deep anyoneOpensNotice.before", checkout.OPEN_STEP_CHECKOUT_MESSAGES_KO.anyoneOpensNotice, pair.before);
    for (const phrase of pair.keep) {
      if (!anyoneOpens.includes(phrase)) mismatches.push(`match-deep anyoneOpensNotice 에 keep 구절이 없다: ${JSON.stringify(phrase)}`);
    }
  }

  expect(mismatches, "법 고지 문구가 운영 상수와 다른 칸").toEqual([]);
}
