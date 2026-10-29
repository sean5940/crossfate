/**
 * 렌더한 HTML 문자열을 `JSDOM` 으로 읽어 Key 로 요소를 찾는 도우미다 (테스트 계획 1절 "UX Key", TC-global-launch-045).
 *
 * node 환경 파일에서도 쓴다. `parseHtml`·`findByKey`·`findAllByKey` 는 open-to-unlock `dom-reading.ts` 것을 그대로 다시 내보낸다.
 * 여기서 더하는 것은 둘이다.
 * - `uxKeySet(root)`: 루트와 자손의 `data-ux-key` 값 집합. 같은 Key 가 여럿이어도 한 번만 든다.
 * - `withHtml(html, read)`: HTML 을 읽어 `read(document)` 를 부르고 창을 닫은 뒤 그 값을 돌려준다. `read` 가 던져도 창을 닫는다.
 *   창을 닫은 뒤에 돌려주므로 `read` 는 문자열·숫자·집합 같은 값을 뽑아 돌려준다. 요소를 돌려받아 나중에 읽지 않는다.
 */

import { parseHtml } from "../../open-to-unlock/support/dom-reading";

export { findAllByKey, findByKey, parseHtml } from "../../open-to-unlock/support/dom-reading";

export function uxKeySet(root: ParentNode): Set<string> {
  const keys = new Set<string>();
  const self = root as Partial<Element>;
  const own = typeof self.getAttribute === "function" ? self.getAttribute("data-ux-key") : null;
  if (own !== null && own !== undefined) keys.add(own);
  for (const element of Array.from(root.querySelectorAll("[data-ux-key]"))) {
    const key = element.getAttribute("data-ux-key");
    if (key !== null) keys.add(key);
  }
  return keys;
}

export function withHtml<T>(html: string, read: (document: Document) => T): T {
  const { document, close } = parseHtml(html);
  try {
    return read(document);
  } finally {
    close();
  }
}
