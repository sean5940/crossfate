/**
 * HTML 을 jsdom 으로 읽어 `data-ux-key` 요소를 찾고 화면에 보이는 문구를 모으는 도우미다.
 * 열기 전 HTML 에 새는 문구가 없는지와 옛 문구가 남아 있지 않은지를 시험이 이 도우미로 확인한다.
 *
 * node 환경 파일에서도 쓴다. 이 환경에는 전역 `document` 와 `Node` 가 없다.
 * 그래서 `new JSDOM(html)` 로 직접 읽고 노드 종류는 `Node.DOCUMENT_NODE` 대신 숫자 `nodeType` 으로 구분한다.
 *
 * - `parseHtml(html)`: `{ document, close }` 를 돌려준다. 다 쓰면 `close()` 로 창을 닫는다.
 * - `findByKey(root, key)`, `findAllByKey(root, key)`: `[data-ux-key="<key>"]` 요소다. 문서 순서로 돌려주며 없으면 null 과 빈 배열이다.
 * - `visibleStrings(root)`: 루트의 `textContent` 하나와 루트와 자손의 `title`·`aria-label`·`placeholder` 값들이다.
 *   `Document` 를 넘기면 `documentElement` 를 읽는다. `alt` 와 `data-*` 는 모으지 않는다(`data-ux-key` 의 Key 이름이 문구로 잡히면 안 된다).
 *   `textContent` 의 공백과 줄바꿈은 손대지 않고 그대로 돌려준다.
 * - `phrasesIn(rootOrHtml, needles)`: 문자열 needle 은 부분 문자열로 정규식 needle 은 `test` 로 화면 문구에서 찾는다.
 *   화면 문구는 `visibleStrings` 의 값들에 `br` 요소를 공백으로 본 텍스트 하나를 더한 것이다.
 *   `<p>결제한<br>사람만</p>` 의 `textContent` 는 "결제한사람만" 으로 붙지만 화면에서는 줄이 나뉜 "결제한 사람만" 이다.
 *   그래서 루트를 복제해 복제본의 `br` 을 공백 텍스트로 바꾼 뒤 읽은 `textContent` 를 문구에 더한다. 원본 DOM 은 바꾸지 않는다.
 *   찾은 needle 만 넘긴 순서대로 돌려준다. HTML 문자열을 넘기면 읽고 닫는다.
 *   찾기 직전에 화면 문구와 문자열 needle 의 공백류(`\s+`, 줄바꿈과 NBSP 포함)를 한 칸으로 합친다.
 *   그래서 `결제한&nbsp;사람만` 이나 줄바꿈이 낀 문구도 `결제한 사람만` 으로 찾는다. 금지 문구가 공백만 달라 빠져나가는 일을 막는다.
 *   정규식 needle 의 패턴은 합치지 않는다. 공백이 든 정규식은 한 칸으로 쓴다.
 *   `g`·`y` 플래그 정규식은 `lastIndex` 가 남아 두 번째 문자열부터 맞는 문구를 놓치므로 던진다.
 *   빈 문자열 needle(공백만 있는 것 포함)도 던진다. 어떤 문구에도 들어 있어 늘 찾은 것으로 나오기 때문이다.
 *   그러면 "있어야 하는 문구" 검사에서 빈 이름표 스텁이 그대로 통과한다.
 */

import { JSDOM } from "jsdom";

type DomRoot = Document | Element;

/** 문구가 들어가는 속성이다. */
const TEXT_ATTRIBUTES = ["title", "aria-label", "placeholder"] as const;

/** `Node.DOCUMENT_NODE` 의 값이다. node 환경에는 전역 `Node` 가 없어 숫자를 쓴다. */
const DOCUMENT_NODE_TYPE = 9;

export function parseHtml(html: string): { document: Document; close: () => void } {
  const dom = new JSDOM(html);
  return { document: dom.window.document, close: () => dom.window.close() };
}

export function findByKey(root: ParentNode, key: string): Element | null {
  return root.querySelector(`[data-ux-key="${key}"]`);
}

export function findAllByKey(root: ParentNode, key: string): Element[] {
  return Array.from(root.querySelectorAll(`[data-ux-key="${key}"]`));
}

/** 루트의 텍스트 하나와 루트·자손의 `title`·`aria-label`·`placeholder` 값들이다. */
export function visibleStrings(root: DomRoot): string[] {
  const element = root.nodeType === DOCUMENT_NODE_TYPE ? (root as Document).documentElement : (root as Element);
  const attributeValues = [element, ...Array.from(element.querySelectorAll("*"))].flatMap((target) =>
    TEXT_ATTRIBUTES.map((name) => target.getAttribute(name)).filter((value): value is string => value !== null),
  );
  return [element.textContent ?? "", ...attributeValues];
}

/** 루트를 복제해 복제본의 `br` 을 공백 텍스트로 바꾼 뒤 읽은 `textContent` 다. 원본 DOM 은 바꾸지 않는다. */
function textWithBreaksAsSpaces(root: DomRoot): string {
  const element = root.nodeType === DOCUMENT_NODE_TYPE ? (root as Document).documentElement : (root as Element);
  const copy = element.cloneNode(true) as Element;
  for (const lineBreak of Array.from(copy.querySelectorAll("br"))) {
    lineBreak.replaceWith(element.ownerDocument.createTextNode(" "));
  }
  return copy.textContent ?? "";
}

/** `visibleStrings` 의 값들에 `br` 을 공백으로 본 텍스트 하나를 더한 문구들이다. */
function searchableStrings(root: DomRoot): string[] {
  return [...visibleStrings(root), textWithBreaksAsSpaces(root)];
}

function stringsOf(rootOrHtml: string | DomRoot): string[] {
  if (typeof rootOrHtml !== "string") return searchableStrings(rootOrHtml);
  const { document, close } = parseHtml(rootOrHtml);
  try {
    return searchableStrings(document);
  } finally {
    close();
  }
}

/** 공백류(줄바꿈과 NBSP 포함)가 이어진 곳을 한 칸으로 합친다. */
function collapseSpaces(text: string): string {
  return text.replace(/\s+/g, " ");
}

/** 화면 문구에서 찾은 needle 들이다. 찾지 못한 needle 은 넣지 않는다. */
export function phrasesIn(rootOrHtml: string | DomRoot, needles: readonly (string | RegExp)[]): (string | RegExp)[] {
  for (const needle of needles) {
    if (typeof needle === "string" && needle.trim() === "") {
      throw new Error(`빈 문자열 needle 은 받지 않는다. 어떤 문구에도 들어 있어 늘 찾은 것으로 나온다: ${JSON.stringify(needle)}`);
    }
    if (typeof needle !== "string" && (needle.global || needle.sticky)) {
      throw new Error(`g·y 플래그 정규식은 받지 않는다. lastIndex 가 남아 두 번째 문자열부터 판정이 달라진다: ${needle}`);
    }
  }
  const strings = stringsOf(rootOrHtml).map(collapseSpaces);
  return needles.filter((needle) => {
    if (typeof needle === "string") {
      const collapsed = collapseSpaces(needle);
      return strings.some((text) => text.includes(collapsed));
    }
    return strings.some((text) => needle.test(text));
  });
}
