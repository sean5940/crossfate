/**
 * age-limit-off TC 가 함께 쓰는 순수 글 도우미다(테스트 계획 1절 「본문 텍스트」·「문장」·「문서 순서」).
 * 앱 모듈을 import 하지 않는다.
 */

/** 공백을 하나로 접고 앞뒤를 자른다. */
export function fold(text: string | null | undefined): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

/**
 * 문장 조각이다. 1절 규칙은 `.`·`?`·`!` 뒤 공백에서 나눈다. 렌더한 `textContent` 는 블록 요소 사이에 공백이 없어
 * 「…주세요.만 14세…」 처럼 붙으므로 문장 끝 뒤 공백이 없어도 나눈다. 그래야 옆 문단의 문장이 한 조각으로 묶여
 * 동의 문장 판정이 남의 문장에 가려지지 않는다.
 */
export function sentences(text: string): string[] {
  return fold(text)
    .split(/(?<=[.!?])/)
    .map((piece) => piece.trim())
    .filter((piece) => piece !== "");
}

/** 겹치지 않게 센 등장 횟수다. */
export function occurrences(text: string, needle: string): number {
  if (needle === "") return 0;
  let count = 0;
  for (let at = text.indexOf(needle); at !== -1; at = text.indexOf(needle, at + needle.length)) count += 1;
  return count;
}

/** `first` 가 문서 순서에서 `second` 보다 앞이다. node 환경에는 전역 Node 가 없어 숫자(4 = DOCUMENT_POSITION_FOLLOWING)로 쓴다. */
export function follows(first: Element, second: Element): boolean {
  return (first.compareDocumentPosition(second) & 4) !== 0;
}

export function byKey(root: ParentNode, key: string): Element[] {
  return Array.from(root.querySelectorAll(`[data-ux-key="${key}"]`));
}
