/**
 * 골든 파일 경로와 본문 텍스트 정규화.
 * 골든을 쓰고 견주는 일은 vitest 의 `toMatchFileSnapshot` 이 한다.
 * 만들 때는 시험 명령에 `-u` 를 붙인다. 그 밖에는 견주기만 하며 파일이 없으면 견주기가 실패한다.
 */

import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { JSDOM } from "jsdom";

const GOLDEN_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "__golden__");

/** 골든 렌더 동안 고정하는 시각이다. 오프셋을 붙인 ISO 문자열이다. */
export const FIXED_NOW = "2026-10-22T12:00:00+09:00";

/** `__golden__` 아래 상대 경로를 절대 경로로 바꾼다. */
export function goldenPath(relative: string): string {
  return resolve(GOLDEN_ROOT, relative);
}

/** 주소 경로로 골든 파일 이름을 결정적으로 만든다. `/type/a` 는 `type-a` 가 된다(`<종류>-<slug>`). */
export function pageName(pathname: string): string {
  const parts = pathname.split("/").filter((s) => s !== "");
  return parts.length === 0 ? "home" : parts.join("-");
}

/**
 * FAQ 표지 속성 이름 넷이다. 이 에픽이 FAQ 요소에 새로 다는 속성이라 에픽 전 코드의 골든에는 없다.
 * 구현의 FAQ_DOM_ATTRS 를 읽지 않고 리터럴로 둔다(에픽 전 코드에는 그 모듈이 없다).
 */
const FAQ_ATTR_NAMES = ["data-faq-list", "data-faq-item", "data-faq-question", "data-faq-answer"] as const;

/** HTML 에서 FAQ 표지 속성 넷(앞 공백 포함, 값은 빈 문자열)만 지운다. 다른 차이는 그대로 둔다. */
export function stripFaqAttrs(html: string): string {
  return FAQ_ATTR_NAMES.reduce((acc, name) => acc.replaceAll(` ${name}=""`, ""), html);
}

/** HTML 에서 script 를 모두 뺀 `body` 텍스트를 공백 하나로 다듬어 낸다. */
export function bodyText(html: string): string {
  const dom = new JSDOM(html);
  const { document } = dom.window;
  for (const script of document.querySelectorAll("script")) script.remove();
  const text = (document.body?.textContent ?? "").replace(/\s+/g, " ").trim();
  dom.window.close();
  return `${text}\n`;
}
