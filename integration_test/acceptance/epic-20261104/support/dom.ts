/**
 * epic-20261104 인수 테스트가 HTML 을 읽을 때 함께 쓰는 DOM 도우미다.
 *
 * - `nextElementAfter`: 「바로 다음 요소」다. 자손을 건너뛴 문서 순서상 다음 요소이고 `nextElementSibling` 과 다르다.
 * - `renderStreamDocument`: 요소를 스트리밍 렌더로 끝까지 읽은 HTML 을 `JSDOM` 문서로 연다.
 * - `isInFoldedRegion`: 「접힌 영역」이다. 앞 에픽 `isInFoldedArea` 의 세 꼴에 네 번째를 더했다.
 *
 * 페이지 모듈이나 `server-only` 를 불러오지 않는다. `shared.ts` 가 다시 내보내므로 jsdom 파일이 가져가도 던지지 않아야 한다.
 */

import { NOTICE_FOLD_KEY, NOTICE_TOGGLE_KEY, byKey } from "./keys";
import { isInFoldedArea } from "../../epic-20261102/support/tc-helpers";

export { nextElementAfter } from "../../e2-e3-54-23/support/dom-order";
export { renderStreamDocument, type StreamDocument } from "../../epic-20261102/support/tc-helpers";

/**
 * 닫힌 `notice_fold` 본문이다. 접힘 안 요소이고 토글 밖이며 토글의 `aria-expanded` 가 `"false"` 일 때 참이다.
 * `aria-expanded` 가 없으면 이 꼴은 적용하지 않는다. 본문이 `hidden` 이나 `details` 로 닫혀 있으면 앞의 세 꼴이 잡는다.
 */
function isInClosedNoticeFold(element: Element): boolean {
  const fold = element.closest(`[data-ux-key="${NOTICE_FOLD_KEY}"]`);
  if (fold === null || fold === element) return false;
  const toggle = byKey(fold, NOTICE_TOGGLE_KEY) ?? byKey(element.ownerDocument, NOTICE_TOGGLE_KEY);
  if (toggle === null || toggle.contains(element)) return false;
  return toggle.getAttribute("aria-expanded") === "false";
}

/**
 * 「접힌 영역 안」이다(테스트 계획 1절).
 * 조상 가운데 `hidden` 속성, `aria-hidden="true"`, `open` 없는 `details` 의 `summary` 밖 자손이 있거나(요소가 `summary` 자신이면 아니다)
 * 닫힌 `notice_fold` 본문이면 참이다.
 */
export function isInFoldedRegion(element: Element): boolean {
  return isInFoldedArea(element) || isInClosedNoticeFold(element);
}
