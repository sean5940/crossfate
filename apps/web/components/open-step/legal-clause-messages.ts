/* eslint-disable @typescript-eslint/no-unused-vars -- 약관은 지금 KR.ko 판 하나라 locale 을 읽지 않는다. */
/**
 * 약관에서 고친 문장과 환불 기간 구절의 문구 모음이다 (ADR-0003 6절 `OpenStepLegalClauseMessages`·`OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO`·`getOpenStepLegalClauseMessages`).
 *
 * 문구는 옆 별도 파일 `i18n/legal/open-step-legal.json` 에서 읽는다. locale 과 상관없이 KR.ko 판 값을 돌려준다.
 * 이 파일은 약관 배포 가지에 따로 옮겨질 수 있어서 열어보기 모듈(`./ux-key`·`./messages` 등)과 `@/lib/legal` 을 가져오지 않는다.
 * 새 절과 고친 문장을 두는 유일한 약관 판은 OPEN_STEP_LEGAL_EDITION 이다. 다른 판은 이 에픽에서 바꾸지 않는다 (ADR-0003 6절).
 */

import legalDictionary from "@/i18n/legal/open-step-legal.json";

import type { OpenStepLegalClauseElement } from "./OpenStepClauseSentence";

export interface OpenStepLegalClauseMessages {
  refundClauseOpenTiming: string;
  refundClauseWithdrawalLimit: string;
  termsClauseContentKind: string;
  termsClauseWithdrawalLimit: string;
  refundWindowPhrase: string;
}

export const OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO: OpenStepLegalClauseMessages = legalDictionary;

export function getOpenStepLegalClauseMessages(locale: string): OpenStepLegalClauseMessages {
  return OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO;
}

/** 새 절·고친 문장을 두는 유일한 약관 판이다 (`${country}.${locale}`). 문구는 `KR.ko.json` 이 아니라 옆 별도 파일 둘에 둔다. 다른 판은 이 에픽에서 바꾸지 않는다. */
export const OPEN_STEP_LEGAL_EDITION = "KR.ko";

/**
 * 결제가 끝나는 때를 제공 시작이나 청약철회 기준으로 쓰던 옛 약관 문장 다섯이다 (AC-open-to-unlock-041).
 * 끝 마침표를 붙이지 않았다. 약관 화면의 글에서 부분 문자열로 찾기 때문이다.
 */
export const OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO: readonly string[] = [
  "리포트는 결제가 끝나는 즉시 열립니다",
  "결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다",
  "결제가 끝나면 단순 변심에 의한 청약철회가 제한됩니다",
  "리포트는 결제가 끝나는 즉시 화면에 열리는 디지털 콘텐츠입니다",
  "리포트는 결제와 동시에 제공이 시작되므로 단순 변심에 의한 청약철회가 제한됩니다",
];

/** 접속한 약관 판이 새 절·고친 문장을 두는 판(KR.ko)인지 본다. 판이 없으면(live 판 없는 언어) 거짓이다. */
export function isOpenStepLegalEdition(edition: { country: string; locale: string } | undefined): boolean {
  return edition !== undefined && `${edition.country}.${edition.locale}` === OPEN_STEP_LEGAL_EDITION;
}

export interface ClauseSplit {
  before: string;
  element: OpenStepLegalClauseElement;
  after: string;
}

// slug 는 refund-policy-page.tsx 의 REFUND_POLICY_SLUG·TERMS_SLUG 와 같은 값이다. 그 파일이 page.tsx 를 가져와 고리가 생기므로 여기에 따로 둔다.
const CLAUSE_PAIRS: Readonly<Record<string, ReadonlyArray<{ element: OpenStepLegalClauseElement; retired: readonly number[] }>>> = {
  refund: [
    { element: "refund_clause_open_timing", retired: [0, 1] },
    { element: "refund_clause_withdrawal_limit", retired: [2] },
  ],
  terms: [
    { element: "terms_clause_content_kind", retired: [3] },
    { element: "terms_clause_withdrawal_limit", retired: [4] },
  ],
};

/**
 * 문단에서 옛 문장이 있는 구간을 찾아 앞·갈 자리·뒤로 나눈다. 문단 하나에서는 앞선 짝 하나만 쓴다.
 * 한 짝의 옛 문장이 모두 색인 순서대로 나와야 한다. 구간은 첫 옛 문장의 시작부터 마지막 옛 문장 뒤 첫 마침표(포함)까지다.
 * 그래서 옛 문장 뒤에 법 조항 괄호가 붙은 문단은 괄호와 마침표까지 한 구간이다.
 * 옛 문장이 없거나 순서가 다르거나 마침표가 없거나 slug 가 짝이 아니면 `null` 이다. `before + 구간 + after` 는 원문과 같다.
 */
export function splitClauseParagraph(slug: string, paragraph: string): ClauseSplit | null {
  const pairs = Object.hasOwn(CLAUSE_PAIRS, slug) ? CLAUSE_PAIRS[slug] : undefined;
  for (const pair of pairs ?? []) {
    let start = -1;
    let cursor = 0;
    let found = true;
    for (const index of pair.retired) {
      const sentence = OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO[index];
      const at = sentence === undefined ? -1 : paragraph.indexOf(sentence, cursor);
      if (at === -1 || sentence === undefined) {
        found = false;
        break;
      }
      if (start === -1) start = at;
      cursor = at + sentence.length;
    }
    if (!found) continue;
    const period = paragraph.indexOf(".", cursor);
    if (period === -1) continue;
    return { before: paragraph.slice(0, start), element: pair.element, after: paragraph.slice(period + 1) };
  }
  return null;
}
