/**
 * 「바로 다음 요소」 도우미다. 테스트 계획 1절의 정의를 그대로 옮긴 것이다.
 *
 * 어떤 요소의 바로 다음 요소는 그 요소의 자손을 모두 건너뛴 문서 순서상 다음 요소다.
 * 구현의 형제 관계(`nextElementSibling`)와 다르다. 부모가 달라도 문서 순서에서 이어지면 다음 요소다.
 */

/** `TreeWalker` 의 요소만 보기 값이다. node 환경에는 전역 `NodeFilter` 가 없어 숫자로 쓴다. */
const SHOW_ELEMENT = 1;

/** `start` 의 자손을 건너뛴 다음 요소다. 문서 끝이면 null 이다. */
export function nextElementAfter(start: Element): Element | null {
  let last: Element = start;
  while (last.lastElementChild !== null) last = last.lastElementChild;

  const document = start.ownerDocument;
  const walker = document.createTreeWalker(document.body, SHOW_ELEMENT);
  walker.currentNode = last;
  return walker.nextNode() as Element | null;
}
