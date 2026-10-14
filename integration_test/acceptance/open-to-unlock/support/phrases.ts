/**
 * 화면 문구를 검사하는 인수 테스트가 함께 쓰는 문구 패턴과 약관 문장 나누기 도우미다.
 * 패턴 세 상수는 테스트 계획(context/TASK-0b.md 1절)의 원문을 글자 그대로 옮겼다. support-phrases.test.ts 가 원문과 같은지 확인한다.
 *
 * - `PAYER_ONLY_PATTERNS`: 결제한 사람이나 브라우저만 열 수 있다는 뜻의 금지 패턴이다.
 * - `LEGAL_TIMING_PATTERNS`: 제공 시작과 청약철회 제한의 때를 적은 문장의 패턴이다(AC-open-to-unlock-041).
 * - `PAYMENT_TIMING_PATTERNS`: 그 때를 결제 기준으로 적은 표현의 패턴이다(ADR-0003 리스크 표의 검색어).
 * 세 상수에는 플래그를 붙이지 않는다. `g`·`y` 가 붙으면 `test` 가 `lastIndex` 를 남겨 두 번째 문장부터 판정이 달라진다.
 *
 * `splitLegalSentences(rootOrHtml)`: 블록 요소(`LEGAL_BLOCK_SELECTOR`)마다 텍스트를 모아 마침표 뒤에서 나눈 조각을 문서 순서로 돌려준다.
 * 테스트 계획 원문이 정하지 않은 세부는 이렇게 정했다.
 * - 블록 안에 블록이 있으면 안쪽 블록의 텍스트를 바깥 블록에서 빼 한 번만 센다. 바깥 블록의 조각이 안쪽 블록의 조각보다 먼저 나온다.
 * - 블록의 텍스트는 연속 공백과 줄바꿈을 한 칸으로 합친 뒤 나누고, 조각의 앞뒤 공백을 떼고, 빈 조각은 버린다.
 * - 마침표는 숫자 사이(`9.900`)에서도 나눈다.
 * - 블록 요소 밖(`div`·`span` 이 직접 가진) 텍스트는 보지 않는다. 넘긴 루트가 블록 요소(`p` 등)면 루트도 블록으로 세고 문서 순서상 맨 앞에 둔다.
 * - 조각을 하나도 못 내면 던진다. 블록 요소가 없거나 블록이 모두 비었다는 뜻이다.
 *   이름표 도우미가 빈 이름표 칸에 던지는 것과 같은 이유다. 빈 배열을 돌려주면 `every` 로 쓴 "모든 조각이 열어보기를 담는다" 검사가 조각 하나 없이도 참이 된다.
 * 한계: 가격 표기가 든 문장은 마침표에서 잘려 `LEGAL_TIMING_PATTERNS` 의 `[^.]*` 때문에 놓칠 수 있다.
 * 약관과 환불 정책의 때 문장은 가격이 아니라 날짜와 기간을 적으므로 영향이 작다고 보고 원문대로 두었다. 이 한계는 사람이 TC-open-to-unlock-064 로 확인한다.
 * 평문 문자열이나 `span` 같은 블록이 아닌 요소를 넘기면 블록을 하나도 못 찾아 던진다. `<p>` 로 감싸 넘긴다.
 *
 * node 환경 파일에서 쓴다. HTML 문자열은 `parseHtml` 로 읽고 닫는다. 노드 종류는 전역 `Node` 대신 숫자 `nodeType` 으로 구분한다.
 */

import { parseHtml } from "./dom-reading";

type PhraseRoot = Document | Element;

export const PAYER_ONLY_PATTERNS: readonly RegExp[] = [
  /결제한 (브라우저|기기)에서만/,
  /결제한 (사람|분)만/,
  /구매자만/,
  /구매한 분만/,
];

export const LEGAL_TIMING_PATTERNS: readonly RegExp[] = [/제공이 시작/, /청약철회[^.]*제한/, /청약철회[^.]*할 수 없/];

export const PAYMENT_TIMING_PATTERNS: readonly RegExp[] = [/결제가 끝나/, /결제와 동시에/, /결제하면 바로/];

/** 약관 문장을 모으는 블록 요소다. */
export const LEGAL_BLOCK_SELECTOR = "p, li, dd, td, h1, h2, h3, h4, h5, h6";

const ELEMENT_NODE_TYPE = 1;
const TEXT_NODE_TYPE = 3;

/** 블록 요소가 직접 가진 텍스트다. 안쪽 블록 요소는 건너뛰고 `span`·`div` 같은 다른 요소는 안으로 들어가 읽는다. */
function ownText(element: Element): string {
  let text = "";
  for (const child of Array.from(element.childNodes)) {
    if (child.nodeType === TEXT_NODE_TYPE) {
      text += child.textContent ?? "";
    } else if (child.nodeType === ELEMENT_NODE_TYPE && !(child as Element).matches(LEGAL_BLOCK_SELECTOR)) {
      text += ownText(child as Element);
    }
  }
  return text;
}

function sentencesOf(root: PhraseRoot): string[] {
  const inner = Array.from(root.querySelectorAll(LEGAL_BLOCK_SELECTOR));
  const rootIsBlock = root.nodeType === ELEMENT_NODE_TYPE && (root as Element).matches(LEGAL_BLOCK_SELECTOR);
  const blocks = rootIsBlock ? [root as Element, ...inner] : inner;
  const pieces = blocks.flatMap((block) =>
    ownText(block)
      .replace(/\s+/g, " ")
      .split(/(?<=\.)/)
      .map((piece) => piece.trim())
      .filter((piece) => piece !== ""),
  );
  if (pieces.length === 0) {
    throw new Error(
      `약관 문장 조각을 하나도 얻지 못했다. ${LEGAL_BLOCK_SELECTOR} 요소가 없거나 모두 비었다. ` +
        "빈 배열로 두면 모든 조각이 어떤 문구를 담는다는 검사가 조각 하나 없이도 참이 된다",
    );
  }
  return pieces;
}

export function splitLegalSentences(rootOrHtml: string | PhraseRoot): string[] {
  if (typeof rootOrHtml !== "string") return sentencesOf(rootOrHtml);
  const { document, close } = parseHtml(rootOrHtml);
  try {
    return sentencesOf(document);
  } finally {
    close();
  }
}

/** 패턴 가운데 하나라도 맞는 조각만 넘긴 순서대로 돌려준다. `g`·`y` 플래그 패턴은 받지 않고 던진다. */
export function sentencesMatching(sentences: readonly string[], patterns: readonly RegExp[]): string[] {
  for (const pattern of patterns) {
    if (pattern.global || pattern.sticky) {
      throw new Error(`g·y 플래그 정규식은 받지 않는다. lastIndex 가 남아 두 번째 조각부터 판정이 달라진다: ${pattern}`);
    }
  }
  return sentences.filter((sentence) => patterns.some((pattern) => pattern.test(sentence)));
}
