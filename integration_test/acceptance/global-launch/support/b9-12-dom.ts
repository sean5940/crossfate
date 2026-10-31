/**
 * batch 9~12 시험 파일이 함께 쓰는 HTML 읽기 도우미다. 지원 모듈(dom.ts·render.ts)에 없는 읽기만 둔다.
 *
 * 모두 렌더한 HTML 문자열을 받아 값을 뽑아 돌려준다. 요소가 없으면 null 이라 시험이 `found` 로 먼저 단언한다.
 * `withHtml` 이 창을 닫은 뒤 값을 돌려주므로 요소는 돌려주지 않고 문자열·배열만 돌려준다.
 */

import { withHtml } from "./dom";

/** 공백류를 한 칸으로 합치고 앞뒤를 자른다. */
export function collapse(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** Key 로 찾은 첫 요소의 글이다. 공백을 합쳐 돌려준다. 없으면 null 이다. */
export function textOfKey(html: string, key: string): string | null {
  return withHtml(html, (document) => {
    const element = document.querySelector(`[data-ux-key="${key}"]`);
    return element === null ? null : collapse(element.textContent ?? "");
  });
}

/** Key 로 찾은 첫 요소의 `href` 다. 요소나 속성이 없으면 null 이다. */
export function hrefOfKey(html: string, key: string): string | null {
  return withHtml(html, (document) => document.querySelector(`[data-ux-key="${key}"]`)?.getAttribute("href") ?? null);
}

/** Key 로 찾은 첫 요소의 `role` 이다. 요소나 속성이 없으면 null 이다. */
export function roleOfKey(html: string, key: string): string | null {
  return withHtml(html, (document) => document.querySelector(`[data-ux-key="${key}"]`)?.getAttribute("role") ?? null);
}

/** 문서 순서대로 모은 `data-ux-key` 값이다. 같은 Key 가 여럿이면 그만큼 담긴다. */
export function keysInOrder(html: string): string[] {
  return withHtml(html, (document) =>
    Array.from(document.querySelectorAll("[data-ux-key]")).map((element) => element.getAttribute("data-ux-key") ?? ""),
  );
}

/** 영역 요소를 찾아 `read` 로 값을 뽑는다. 영역이 없으면 null 이다. */
export function readArea<T>(html: string, areaKey: string, read: (area: Element) => T): T | null {
  return withHtml(html, (document) => {
    const area = document.querySelector(`[data-ux-key="${areaKey}"]`);
    return area === null ? null : read(area);
  });
}

/** 영역 안 자손의 `data-ux-key` 값을 문서 순서대로 모은다. 영역이 없으면 null 이다. */
export function keysInArea(html: string, areaKey: string): string[] | null {
  return readArea(html, areaKey, (area) =>
    Array.from(area.querySelectorAll("[data-ux-key]")).map((element) => element.getAttribute("data-ux-key") ?? ""),
  );
}

/** `a[href]` 가운데 주소에 `part` 가 든 것의 주소 목록이다. */
export function linksContaining(html: string, part: string): string[] {
  return withHtml(html, (document) =>
    Array.from(document.querySelectorAll("a[href]"))
      .map((link) => link.getAttribute("href") ?? "")
      .filter((href) => href.includes(part)),
  );
}
