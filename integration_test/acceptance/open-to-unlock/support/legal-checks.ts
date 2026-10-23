/**
 * 환불 정책과 이용약관 페이지 전체를 읽는 인수 테스트(문장 판정)가 함께 쓰는 도우미다.
 * 두 페이지의 기존 조항에서 결제 기준으로 적힌 문장이 모두 사라졌는지 페이지 전체 텍스트로 본다.
 *
 * - `HOLD_SENTENCES`: 때를 적은 문장 판정에서 빼는 기존 문장이다. 아래 목록 위의 설명을 먼저 읽는다.
 * - `expectHoldSentencesNeutral()`: `HOLD_SENTENCES` 가 옛 결제 기준 문장을 몰래 면제하지 않는지 본다. 시험이 판정 앞에서 부른다.
 * - `timingSentenceFailures(root)`: `splitLegalSentences` 조각 가운데 `LEGAL_TIMING_PATTERNS` 에 맞는 조각을 고른다.
 *   그 가운데 「열어보기」 를 담지 않았거나 `PAYMENT_TIMING_PATTERNS` 에도 맞는 조각을 문서 순서대로 돌려준다. `HOLD_SENTENCES` 는 뺀다.
 *   같은 문장이 두 번 나오면 두 번 돌려준다. 빈 배열이면 판정을 통과한 것이다.
 * - `lastHeadingBefore(root, keyElement, titles)`: 문서 순서에서 키 요소보다 앞선 제목 요소(`h1`~`h6`) 가운데
 *   텍스트에 `titles` 중 하나를 담은 마지막 요소의 텍스트다. 없으면 null 이다.
 *   약관 페이지가 조항 제목을 따로 된 제목 요소로 그리는 구조(context/TASK-0b.md 4절)에 맞췄다. 제목 앞에 번호가 붙어도 담는지만 본다.
 * - `withRetiredSentenceAppended(root, index)`: 루트를 복제하고 AC 의 옛 문장 `index` 번째를 담은 `p` 하나를 덧붙인 복제본이다.
 *   원본은 바꾸지 않는다. 판정에 옛 문장이 잡히지 않는 거짓 통과를 거르는 대조군에 쓴다.
 *   테스트 계획은 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 를 쓰라고 적었다. 시험 파일이 그 상수를 AC 문장과 먼저 견주므로 같은 값이고
 *   여기서는 구현 상수에 기대지 않으려고 `ux-copy.ts` 의 AC 문장을 쓴다.
 *
 * `HOLD_SENTENCES` 를 정한 근거. 지금 페이지를 렌더해 `LEGAL_TIMING_PATTERNS` 에 맞는데 「열어보기」 를 담지 않는 조각을 모두 읽었다.
 * 옛 결제 기준 문장(AC 의 다섯 문장과 법 조항을 덧붙인 꼴)은 고쳐야 할 문장이라 목록에서 뺀다. 남는 것은 아래 셋뿐이다.
 * 셋 모두 환불 정책 페이지에만 있고 이용약관 페이지에는 없다.
 * 테스트 계획(context/TASK-0b.md 2절 환불 정책 페이지 문장 판정)은 때를 적지 않는 문장을 Hold 로 두라고 했다.
 * context/TASK-0a.md 4.2 표는 이 가운데 둘째 문장과 「청약철회 제한과 관계없이 환불받는 경우」 제목을 적었다.
 * 「청약철회가 제한되는 경우」 제목도 같은 패턴에 맞아서 함께 올렸다.
 * 테스트 계획이 조항 제목을 그대로 두라고 했으므로(UXDR-0004 2절) 제목은 고쳐지지 않는다.
 * 세 조각을 넘기면 페이지가 바뀐 것이라 목록을 늘리지 말고 멈춰서 알린다.
 * 페이지의 「바뀌기 전 정책」 영역에도 같은 문장이 그대로 있으며 문자열이 같아서 한 번에 빠진다.
 *
 * 지원 모듈이라 전역 `Node` 를 쓰지 않는다. node 환경 파일에서도 import 할 수 있다.
 */

import { expect } from "vitest";

import { phrasesIn } from "./dom-reading";
import { LEGAL_TIMING_PATTERNS, PAYMENT_TIMING_PATTERNS, sentencesMatching, splitLegalSentences } from "./phrases";
import { AC_RETIRED_LEGAL_SENTENCES } from "./ux-copy";

type LegalRoot = Document | Element;

const DOCUMENT_POSITION_FOLLOWING = 4;

const HEADING_SELECTOR = "h1, h2, h3, h4, h5, h6";

/** 때를 적은 문장 판정에서 빼는 기존 문장이다. 문자열이 조각과 글자 그대로 같을 때만 뺀다. */
export const HOLD_SENTENCES: readonly string[] = [
  // 조항 「청약철회가 제한되는 경우」 의 제목이다. 때를 적지 않고 조항 이름만 말한다.
  "청약철회가 제한되는 경우",
  // 같은 조항의 둘째 문장이다. 결제 화면이 무엇을 알리는지 말할 뿐 제공이 언제 시작되는지는 적지 않는다.
  "결제 화면에서 결제 전에 청약철회가 제한된다는 사실을 알리고 리포트 미리보기를 보여 드립니다.",
  // 조항 「청약철회 제한과 관계없이 환불받는 경우」 의 제목이다. 때를 적지 않고 조항 이름만 말한다.
  "청약철회 제한과 관계없이 환불받는 경우",
];

/** 면제 목록의 문장이 결제 기준 표현을 담지 않고 AC 옛 문장도 담지 않는다고 단언한다. 둘 중 하나를 담으면 면제가 고칠 문장을 가린다. */
export function expectHoldSentencesNeutral(): void {
  for (const hold of HOLD_SENTENCES) {
    expect(sentencesMatching([hold], PAYMENT_TIMING_PATTERNS), `면제 문장의 결제 기준 표현: ${hold}`).toEqual([]);
    expect(
      AC_RETIRED_LEGAL_SENTENCES.filter((retired) => hold.includes(retired)),
      `면제 문장이 담은 AC 옛 문장: ${hold}`,
    ).toEqual([]);
  }
}

/**
 * 때를 적은 문장 가운데 열어보기 기준이 아닌 조각을 문서 순서로 돌려준다.
 * 열어보기 기준이 아닌 조각은 「열어보기」 를 담지 않았거나 결제 기준 표현(`PAYMENT_TIMING_PATTERNS`)에도 맞는 조각이다.
 * 문장 조각을 하나도 못 얻으면 `splitLegalSentences` 가 던진다.
 */
export function timingSentenceFailures(root: LegalRoot): string[] {
  const timing = sentencesMatching(splitLegalSentences(root), LEGAL_TIMING_PATTERNS);
  return timing.filter((piece) => {
    if (HOLD_SENTENCES.includes(piece)) return false;
    const paymentBased = PAYMENT_TIMING_PATTERNS.some((pattern) => pattern.test(piece));
    return !piece.includes("열어보기") || paymentBased;
  });
}

/** 키 요소보다 문서 순서에서 앞선 제목 요소 가운데 `titles` 중 하나를 담은 마지막 요소의 텍스트다. 없으면 null 이다. */
export function lastHeadingBefore(root: LegalRoot, keyElement: Element, titles: readonly string[]): string | null {
  let last: string | null = null;
  for (const heading of Array.from(root.querySelectorAll(HEADING_SELECTOR))) {
    const precedesKey = (heading.compareDocumentPosition(keyElement) & DOCUMENT_POSITION_FOLLOWING) !== 0 && !heading.contains(keyElement);
    const text = heading.textContent ?? "";
    if (precedesKey && titles.some((title) => text.includes(title))) last = text;
  }
  return last;
}

/** 루트를 복제해 AC 옛 문장 `index` 번째를 담은 `p` 를 맨 끝에 덧붙인 복제본을 돌려준다. */
export function withRetiredSentenceAppended(root: Element, index = 0): Element {
  const sentence = AC_RETIRED_LEGAL_SENTENCES[index];
  if (sentence === undefined) throw new Error(`AC 옛 문장은 ${AC_RETIRED_LEGAL_SENTENCES.length}개라 ${index} 번째는 없다`);
  const copy = root.cloneNode(true) as Element;
  const paragraph = root.ownerDocument.createElement("p");
  paragraph.textContent = sentence;
  copy.append(paragraph);
  return copy;
}

/** 옛 문장 다섯 가운데 페이지 텍스트와 `title`·`aria-label` 에서 찾은 것이다. 비어 있어야 통과한다. */
export function retiredSentencesIn(root: LegalRoot): string[] {
  return phrasesIn(root, AC_RETIRED_LEGAL_SENTENCES).map(String);
}
