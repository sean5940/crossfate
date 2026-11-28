/**
 * 「접힌 영역」 판정이다(테스트 계획 1절, epic-20261104 테스트 계획 1절과 같다).
 * 자신이나 조상에 `hidden` 속성이나 `aria-hidden="true"` 가 있거나 닫힌 `details` 의 `summary` 밖 자손이면 접힌 영역이다.
 */
export function inFoldedArea(element: Element): boolean {
  for (let node: Element | null = element; node !== null; node = node.parentElement) {
    if (node.hasAttribute("hidden")) return true;
    if (node.getAttribute("aria-hidden") === "true") return true;
    const parent = node.parentElement;
    if (parent !== null && parent.tagName === "DETAILS" && !parent.hasAttribute("open") && node.tagName !== "SUMMARY") return true;
  }
  return false;
}
