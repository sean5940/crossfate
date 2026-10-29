/**
 * node 환경 시험에서 클라이언트 컴포넌트 하나를 jsdom 에 그리고 `data-ux-key` 요소를 눌러 나간 `fetch` 요청을 모으는 도우미다.
 *
 * - `clickByKey(element, key)`: `element` 를 새 jsdom 문서에 렌더한 뒤 `key` 요소를 한 번 누른다.
 *   그 사이 전역 `fetch` 는 500 을 돌려주는 대체 값이라 바깥으로 나가지 않는다. 부른 주소와 JSON 으로 읽은 본문은 `calls` 에 쌓인다.
 *   `found` 는 그 키의 요소가 있었는지다. 요소가 없으면(스텁이 빈 컨테이너만 그릴 때) 누르지 않으므로 `calls` 는 빈 배열이다.
 *
 * 전역 `window`·`document`·`fetch` 를 바꾸므로 끝에서 `vi.unstubAllGlobals()` 로 되돌린다. 같은 시험에서 쓴 다른 전역 대체도 함께 풀린다.
 * react 는 apps/web 의 사본을 빌려 쓴다(open-to-unlock `web-modules.ts`).
 */

import { JSDOM } from "jsdom";
import { vi } from "vitest";

import type { ReactElement } from "react";

import { React, requireFromWeb } from "../../open-to-unlock/support/web-modules";

export interface FetchCall {
  url: string;
  body: unknown;
}

export interface ClickResult {
  found: boolean;
  calls: FetchCall[];
}

function parsedBody(body: unknown): unknown {
  if (typeof body !== "string") return body ?? null;
  try {
    return JSON.parse(body) as unknown;
  } catch {
    return body;
  }
}

export async function clickByKey(element: ReactElement, key: string): Promise<ClickResult> {
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { url: "http://localhost/" });
  const calls: FetchCall[] = [];
  vi.stubGlobal("window", dom.window);
  vi.stubGlobal("document", dom.window.document);
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", async (input: unknown, init?: { body?: unknown }) => {
    calls.push({ url: input instanceof Request ? input.url : String(input), body: parsedBody(init?.body) });
    return new Response("{}", { status: 500 });
  });
  try {
    const { createRoot } = requireFromWeb("react-dom/client") as typeof import("react-dom/client");
    const container = dom.window.document.getElementById("root");
    if (container === null) throw new Error("jsdom 문서에 root 가 없다");
    const root = createRoot(container);
    await React.act(async () => {
      root.render(element);
    });
    const target = container.querySelector(`[data-ux-key="${key}"]`);
    if (target !== null) {
      await React.act(async () => {
        target.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
      });
    }
    await React.act(async () => {
      root.unmount();
    });
    return { found: target !== null, calls };
  } finally {
    vi.unstubAllGlobals();
    dom.window.close();
  }
}
