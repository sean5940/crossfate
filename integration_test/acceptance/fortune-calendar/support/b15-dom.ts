/**
 * node 환경 시험 안에서 클라이언트 컴포넌트를 눌러 보는 도우미다 (TC-fortune-calendar-030·041 의 화면 흐름).
 *
 * 이 시험들은 서버 판정(route handler)이 본체라 `// @vitest-environment node` 이다. 화면 쪽 응답(가득 참 표시, 요청 수)은
 * 같은 파일에서 확인해야 해서 jsdom 창 하나를 직접 만들어 전역에 걸고 `@testing-library/react` 를 그 뒤에 불러온다.
 *
 * - `withDom(run)`: jsdom 창을 만들고 전역(`window`·`document`·`FormData` 등)에 건 뒤 `run({ rtl, container })` 를 돈다.
 *   끝나면 화면을 치우고 창을 닫고 전역을 되돌린다. 던짐은 다시 던지지 않고 `{ ok: false, thrown }` 으로 받는다.
 * - `keyedIn(container, screen, element)`: 레지스트리 Key 요소를 찾는다. `fcKey` 를 거치지 않는다.
 *
 * `@testing-library/react` 는 첫 호출 때 불러온다. 정적으로 불러오면 전역 `document` 가 없을 때 평가된다.
 */

import { JSDOM } from "jsdom";
import { vi } from "vitest";

import { settle } from "./observe";
import type { Settled } from "./observe";

type Rtl = typeof import("@testing-library/react");

export interface DomHarness {
  rtl: Rtl;
}

/** jsdom 창을 걸기 전의 Node 쪽 `FormData` 다. route handler 가 읽는 `Request` 본문은 이 클래스여야 한다. */
const NodeFormData = globalThis.FormData;

/** 화면이 만든 jsdom `FormData` 를 route handler 가 읽을 수 있는 Node `FormData` 로 옮긴다. 다른 본문은 그대로 둔다. */
export function bodyForRoute(body: unknown): BodyInit | null {
  if (body === null || body === undefined) return null;
  if (body instanceof NodeFormData || typeof body === "string") return body as BodyInit;
  const entries = (body as { entries?: () => Iterable<[string, unknown]> }).entries;
  if (typeof entries !== "function") return body as BodyInit;
  const copy = new NodeFormData();
  for (const [name, value] of entries.call(body)) copy.set(name, String(value));
  return copy;
}

const GLOBAL_NAMES = [
  "window",
  "document",
  "navigator",
  "HTMLElement",
  "HTMLInputElement",
  "HTMLButtonElement",
  "HTMLFormElement",
  "Node",
  "Element",
  "Event",
  "MouseEvent",
  "KeyboardEvent",
  "InputEvent",
  "MutationObserver",
  "FormData",
] as const;

export async function withDom<T>(run: (harness: DomHarness) => Promise<T>): Promise<Settled<T>> {
  const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost/", pretendToBeVisual: true });
  const win = dom.window as unknown as Record<string, unknown>;
  for (const name of GLOBAL_NAMES) vi.stubGlobal(name, win[name]);
  let rtl: Rtl | null = null;
  try {
    return await settle(async () => {
      rtl = await import("@testing-library/react");
      return run({ rtl });
    });
  } finally {
    (rtl as Rtl | null)?.cleanup();
    dom.window.close();
    vi.unstubAllGlobals();
  }
}

export function keyedIn<T extends Element = HTMLElement>(container: ParentNode, screen: string, element: string): T | null {
  return container.querySelector<T>(`[data-ux-key="ux.fortune_calendar.${screen}.${element}"]`);
}

export function keysIn(container: ParentNode): string[] {
  return Array.from(container.querySelectorAll("[data-ux-key]"), (node) => node.getAttribute("data-ux-key") ?? "");
}

export function tick(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
