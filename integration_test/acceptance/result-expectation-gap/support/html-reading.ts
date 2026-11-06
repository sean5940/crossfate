/**
 * 결과 페이지 HTML 을 jsdom 으로 읽어 `data-ux-key` 요소를 찾고 순서·숨김·문구를 판정하는 도우미다.
 *
 * 읽기 도우미(`parseHtml`·`findByKey`·`findAllByKey`·`visibleStrings`·`phrasesIn`)는
 * 앞 에픽(open-to-unlock) 지원 모듈의 것을 이름 그대로 다시 내보낸다. 복제하지 않는다.
 *
 * node 환경에는 전역 `Node` 가 없어 `DOCUMENT_POSITION_FOLLOWING` 값을 숫자 4 로 둔다.
 *
 * - `isBefore(a, b)`: a 가 b 보다 문서에서 앞이면 참이다.
 * - `isHidden(el)`: 그 요소나 조상에 `hidden` 속성이 있으면 참이다.
 * - `childKeys(el)`: 직계 자식 요소의 `data-ux-key` 값 목록이다. 값이 없는 자식은 빈 문자열이다.
 * - `textsByKey(root, key)`: 같은 키 요소들의 `textContent` 를 문서 순서로 낸다.
 * - `attributeValues(root, attr)`: 문서 안 모든 요소의 속성 값을 문서 순서로 낸다. 속성이 없는 요소는 건너뛴다.
 * - `countByKeyPrefix(root, prefix)`: 키가 prefix 로 시작하는 요소 수다.
 */

import { findAllByKey } from "../../open-to-unlock/support/dom-reading";

export { findAllByKey, findByKey, parseHtml, phrasesIn, visibleStrings } from "../../open-to-unlock/support/dom-reading";

/** `Node.DOCUMENT_POSITION_FOLLOWING` 의 값이다. */
const DOCUMENT_POSITION_FOLLOWING = 4;

export function isBefore(a: Element, b: Element): boolean {
  return (a.compareDocumentPosition(b) & DOCUMENT_POSITION_FOLLOWING) !== 0;
}

export function isHidden(element: Element): boolean {
  return element.closest("[hidden]") !== null;
}

export function childKeys(element: Element): string[] {
  return Array.from(element.children).map((child) => child.getAttribute("data-ux-key") ?? "");
}

export function textsByKey(root: ParentNode, key: string): string[] {
  return findAllByKey(root, key).map((element) => element.textContent ?? "");
}

export function attributeValues(root: ParentNode, attribute: string): string[] {
  return Array.from(root.querySelectorAll(`[${attribute}]`)).map((element) => element.getAttribute(attribute) ?? "");
}

export function countByKeyPrefix(root: ParentNode, prefix: string): number {
  return root.querySelectorAll(`[data-ux-key^="${prefix}"]`).length;
}
