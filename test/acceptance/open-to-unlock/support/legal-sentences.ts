/**
 * 약관 두 페이지의 때 문장 판정 도구다 (AC-open-to-unlock-041, 테스트 계획 context/TASK-0b.md 1절).
 * 제공 시작이나 단순 변심 청약철회 제한을 말하면서 때를 적는 조각을 때 문장으로 센다.
 *
 * `phrases.ts` 에도 같은 이름의 `LEGAL_TIMING_PATTERNS` 가 있다. 그쪽은 옛 판(`/청약철회[^.]*제한/`)이고
 * `support-phrases.test.ts` 가 그 글자로 고정해 두었다. 이 모듈의 상수는 단순 변심을 요구하는 새 판이라 서로 바꿔 쓰지 않는다.
 * 고친 TC 세 파일은 `widget-shared` 에서 옛 상수를 받지 않고 이 모듈에서 받는다.
 *
 * 앱 모듈 중 페이지 모듈은 가져오지 않는다. 문구 상수 모듈만 쓰는 TC-061 이 이 파일을 불러도 페이지 모듈을 끌고 오지 않는다.
 * 정규식에는 플래그를 붙이지 않는다. `g`·`y` 가 붙으면 `test` 가 `lastIndex` 를 남겨 두 번째 조각부터 판정이 달라진다.
 */

import { expect } from "vitest";

import {
  getOpenStepLegalClauseMessages,
  OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO,
  OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO,
} from "@/components/open-step/legal-clause-messages";

import { PAYMENT_TIMING_PATTERNS } from "../../../../integration_test/acceptance/open-to-unlock/support/phrases";
import { AC_RETIRED_LEGAL_SENTENCES, UXDR_0004 } from "../../../../integration_test/acceptance/open-to-unlock/support/ux-copy";
import { UXDR_0002 } from "../../../../integration_test/acceptance/open-to-unlock/support/ux-registry";

/**
 * 환불 정책 「청약철회가 제한되는 경우」 조항의 확정 문장이다. brief.md 5.9 의 글자와 같고 test/acceptance 의 유일한 정본이다.
 * UXDR-0004 의 같은 칸은 괄호가 없는 옛 값이라 이 상수로 덮어 쓴다.
 */
export const CONFIRMED_REFUND_WITHDRAWAL_LIMIT = "열어보기를 눌러 리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호).";

/** 확정 문장에서 법 조항 괄호부터 끝 마침표까지 자른 값이다. */
export const CITATION_TAIL = CONFIRMED_REFUND_WITHDRAWAL_LIMIT.slice(CONFIRMED_REFUND_WITHDRAWAL_LIMIT.indexOf("(전자상거래법"));

/** 법 조항 괄호만 남기고 끝 마침표를 뗀 값이다. */
export const CITATION_PAREN = CITATION_TAIL.slice(0, -1);

/** 제공 시작이나 단순 변심 청약철회 제한을 말하는 패턴이다. */
export const LEGAL_TIMING_PATTERNS: readonly RegExp[] = [/제공이 시작/, /단순 변심[^.]*청약철회[^.]*제한/, /단순 변심[^.]*청약철회[^.]*할 수 없/];

/** 때를 적는 표현의 패턴이다. */
export const TIME_MARKER_PATTERNS: readonly RegExp[] = [/때(?!문)/, /뒤/, /후/, /즉시/, /동시에/, /순간/, /(끝나|되|하|누르)면/];

/** 두 패턴 집합에 각각 하나 이상 맞을 때만 때 문장이다. */
export function isTimingSentence(piece: string): boolean {
  return LEGAL_TIMING_PATTERNS.some((pattern) => pattern.test(piece)) && TIME_MARKER_PATTERNS.some((pattern) => pattern.test(piece));
}

/** 때 문장인 조각만 넘긴 순서대로 거른다. 같은 문장이 두 번 나오면 두 번 돌려준다. */
export function timingSentencesIn(pieces: readonly string[]): string[] {
  return pieces.filter(isTimingSentence);
}

/** 때 문장 가운데 「열어보기」 를 담지 않았거나 결제 기준 표현에도 맞는 조각이다. 비어 있어야 통과한다. */
export function timingFailuresIn(pieces: readonly string[]): string[] {
  return timingSentencesIn(pieces).filter((piece) => !piece.includes("열어보기") || PAYMENT_TIMING_PATTERNS.some((pattern) => pattern.test(piece)));
}

/** 글을 마침표 뒤에서 나눠 앞뒤 공백을 떼고 빈 조각을 버린다. DOM 이 필요 없다. */
export function sentencesOfText(text: string): string[] {
  return text
    .split(/(?<=\.)/)
    .map((piece) => piece.trim())
    .filter((piece) => piece !== "");
}

function retiredSentenceAt(index: number): string {
  const sentence = AC_RETIRED_LEGAL_SENTENCES[index];
  expect(sentence, `AC 옛 문장 ${index} 번째`).toBeDefined();
  return sentence as string;
}

/**
 * 때 문장 분류를 상수만으로 단언한다. 분류가 비어 판정이 거짓으로 통과하거나 제목을 잡아 거짓으로 실패하는 일을 막는다.
 * 어느 문장이 틀렸는지는 단언 메시지에 적는다.
 */
export function expectTimingClassification(): void {
  const openTimingSecond = sentencesOfText(UXDR_0004.refundClauseOpenTiming)[1];
  expect(openTimingSecond, "refundClauseOpenTiming 의 둘째 문장").toBeDefined();

  const timing: ReadonlyArray<readonly [string, string]> = [
    ["옛 문장 [1]", retiredSentenceAt(1)],
    ["옛 문장 [2]", retiredSentenceAt(2)],
    ["옛 문장 [4]", retiredSentenceAt(4)],
    ["refundClauseOpenTiming 둘째 문장", openTimingSecond as string],
    ["refundClauseWithdrawalLimit", CONFIRMED_REFUND_WITHDRAWAL_LIMIT],
    ["termsClauseWithdrawalLimit", UXDR_0004.termsClauseWithdrawalLimit],
    ["약관 문장 1(termsClauseOpenStart)", UXDR_0002.termsClauseOpenStart],
    ["결제 후 단순 변심 청약철회 제한 문장", "결제 후에는 단순 변심에 의한 청약철회가 제한됩니다."],
  ];
  for (const [label, sentence] of timing) {
    expect(isTimingSentence(sentence), `때 문장이어야 한다: ${label} — ${sentence}`).toBe(true);
  }

  const notTiming: ReadonlyArray<readonly [string, string]> = [
    ["조항 제목", "청약철회가 제한되는 경우"],
    ["조항 제목", "리포트가 열리는 때"],
    ["번호가 붙은 제목", "제7조(청약철회가 제한되는 경우)"],
    ["때를 적지 않는 기존 문장", "디지털 콘텐츠 제공이 시작된 경우에는 관계 법령에 따릅니다."],
  ];
  for (const [label, sentence] of notTiming) {
    expect(isTimingSentence(sentence), `때 문장이 아니어야 한다: ${label} — ${sentence}`).toBe(false);
  }
}

/**
 * UXDR-0004 의 메시지 칸 다섯에서 환불 정책 청약철회 제한 칸만 확정 문장으로 바꾼 값이다. 다른 네 칸은 UXDR-0004 그대로다.
 * UXDR-0004 가 확정 문장으로 고쳐지면(TASK-0d) 이 덮어쓰기를 걷고 `expectLegalClauseMessagesMatchUxdr` 로 되돌린다.
 */
export function confirmedClauseMessages(): Record<keyof typeof UXDR_0004, string> {
  return { ...UXDR_0004, refundClauseWithdrawalLimit: CONFIRMED_REFUND_WITHDRAWAL_LIMIT };
}

/** 메시지 모듈의 조항 문장 다섯 칸과 옛 문장 다섯이 확정 문장 기준 값과 같은지 견준다. 지원하지 않는 로캘은 한국어로 돌아와야 한다. */
export function expectLegalClauseMessagesMatchConfirmed(): void {
  const confirmed = confirmedClauseMessages();
  expect(OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO, "OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO").toEqual(confirmed);
  expect(getOpenStepLegalClauseMessages("ko"), "getOpenStepLegalClauseMessages('ko')").toEqual(confirmed);
  expect(getOpenStepLegalClauseMessages("xx"), "getOpenStepLegalClauseMessages('xx')").toEqual(confirmed);
  expect(OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO, "OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO").toEqual([...AC_RETIRED_LEGAL_SENTENCES]);
}

/** 확정 문장 상수의 꼴을 상수만으로 단언한다. 상수가 비거나 괄호가 밀려 아래 판정이 거짓으로 통과하는 일을 막는다. */
export function expectConfirmedSentenceShape(): void {
  expect(CONFIRMED_REFUND_WITHDRAWAL_LIMIT.endsWith(CITATION_TAIL), "확정 문장은 법 조항 괄호와 마침표로 끝난다").toBe(true);
  expect(CITATION_TAIL.startsWith("(전자상거래법"), "괄호 조각은 괄호로 시작한다").toBe(true);
  expect(CONFIRMED_REFUND_WITHDRAWAL_LIMIT, "마침표 뒤에 괄호가 오면 안 된다").not.toMatch(/\.\s*\(/);
  expect(CONFIRMED_REFUND_WITHDRAWAL_LIMIT, "마침표가 겹치면 안 된다").not.toMatch(/\.\s*\.$/);
  expect(CONFIRMED_REFUND_WITHDRAWAL_LIMIT.split(".").length - 1, "마침표는 문장 끝에 하나뿐이다").toBe(1);
}
