/**
 * 서버 렌더 요소를 HTML 로 그려 `[data-ux-key]` 로 찾는 도우미다 (테스트 계획 1절 integration oracle).
 * `renderToStaticMarkup` 문자열을 jsdom `JSDOM` 으로 읽는다. 페이지 진입점이 낸 요소를 그대로 넘긴다.
 * 시험은 쓴 뒤 `rendered.close()` 로 창을 닫아도 되고 그냥 두어도 된다.
 */

import { JSDOM } from "jsdom";

import type { ReactElement } from "react";

import { ReactDOMServer } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";

import { norm } from "./helpers";

export interface RenderedHtml {
  html: string;
  doc: Document;
  /** `data-ux-key` 가 `key` 인 요소 전부다. 문서 순서이고 없으면 빈 배열이다. */
  all(key: string): Element[];
  /** 그 Key 의 첫 요소다. 없으면 null 이다. */
  first(key: string): Element | null;
  /** 그 Key 첫 요소의 글을 `norm` 으로 접은 값이다. 요소가 없으면 빈 글이다. */
  text(key: string): string;
  /** 문서 안 `data-ux-key` 값을 문서 순서대로 모은 목록이다. */
  keys(): string[];
  /** 본문(`body`) 글을 `norm` 으로 접은 값이다. */
  bodyText(): string;
  /** `src` 가 있는 `script` 요소의 `src` 목록이다. */
  scriptSrcs(): string[];
  close(): void;
}

export function renderHtml(element: ReactElement): RenderedHtml {
  const html = ReactDOMServer.renderToStaticMarkup(element);
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  const all = (key: string): Element[] => [...doc.querySelectorAll(`[data-ux-key="${key}"]`)];
  return {
    html,
    doc,
    all,
    first: (key) => all(key)[0] ?? null,
    text: (key) => norm(all(key)[0]?.textContent ?? ""),
    keys: () => [...doc.querySelectorAll("[data-ux-key]")].map((node) => node.getAttribute("data-ux-key") ?? ""),
    bodyText: () => norm(doc.body.textContent ?? ""),
    scriptSrcs: () => [...doc.querySelectorAll("script[src]")].map((node) => node.getAttribute("src") ?? ""),
    close: () => dom.window.close(),
  };
}
