/**
 * integration TC 가 서버 렌더 HTML 을 읽을 때 함께 쓰는 순수 도우미다.
 *
 * 페이지 모듈이나 `server-only` 를 불러오지 않는다. `shared.ts` 가 다시 내보내므로 jsdom 파일이 가져가도 던지지 않아야 해서다.
 * `renderToReadableStream` 은 apps/web 의 react-dom 사본을 빌려 쓴다(open-to-unlock `web-modules.ts`).
 */

import { JSDOM } from "jsdom";

import type { ReactElement } from "react";

import { ReactDOMServer } from "../../open-to-unlock/support/web-modules";
import { byKey } from "./keys";

export interface StreamDocument {
  document: Document;
  html: string;
  /** JSDOM 창을 닫는다. 시험이 끝에서 부른다. */
  close(): void;
}

/** 요소를 스트리밍 렌더로 끝까지 읽은 HTML 을 `JSDOM` 문서로 연다. async 서버 컴포넌트도 끝난 뒤에 읽힌다. */
export async function renderStreamDocument(element: ReactElement | Promise<ReactElement>): Promise<StreamDocument> {
  const stream = await ReactDOMServer.renderToReadableStream(await element);
  await stream.allReady;
  const html = await new Response(stream).text();
  const dom = new JSDOM(html);
  return { document: dom.window.document, html, close: () => dom.window.close() };
}

/** 공백을 한 칸으로 접고 앞뒤를 자른 텍스트다. */
export function foldText(text: string | null | undefined): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

/** `data-ux-key` 가 key 인 첫 요소의 접힌 텍스트다. 요소가 없으면 null 이다. */
export function textOfKey(root: ParentNode, key: string): string | null {
  const element = byKey(root, key);
  return element === null ? null : foldText(element.textContent);
}

/**
 * "접힌 영역 안" 이다(AC-epic-20261102-011 의 세 꼴). 요소나 조상이 `hidden` 속성이거나 `aria-hidden="true"` 이거나,
 * `open` 이 없는 `details` 의 `summary` 밖 자손이면 참이다.
 */
export function isInFoldedArea(element: Element): boolean {
  let child: Element | null = null;
  for (let current: Element | null = element; current !== null; current = current.parentElement) {
    if (current.hasAttribute("hidden") || current.getAttribute("aria-hidden") === "true") return true;
    if (current.tagName === "DETAILS" && !current.hasAttribute("open") && child?.tagName !== "SUMMARY") return true;
    child = current;
  }
  return false;
}

/** `first` 가 문서 순서에서 `second` 보다 앞이다(`second` 가 `first` 를 뒤따른다). 같은 요소면 거짓이다. */
export function follows(first: Element, second: Element): boolean {
  // Node.DOCUMENT_POSITION_FOLLOWING = 4. node 환경에는 전역 Node 가 없어 숫자로 쓴다.
  return (first.compareDocumentPosition(second) & 4) !== 0;
}

/** `class` 속성 값이다. 속성이 없으면 빈 문자열이다. */
export function classOf(element: Element): string {
  return element.getAttribute("class") ?? "";
}
