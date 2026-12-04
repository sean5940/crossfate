/**
 * 골든 파일 경로와 본문 텍스트 정규화.
 * 골든을 쓰고 견주는 일은 vitest 의 `toMatchFileSnapshot` 이 한다.
 * 만들 때는 시험 명령에 `-u` 를 붙인다. 그 밖에는 견주기만 하며 파일이 없으면 견주기가 실패한다.
 */

import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { JSDOM } from "jsdom";

// 렌더용 임시 worktree 사본이다. 골든은 PR worktree 의 디렉토리에 바로 쓴다(사본 간 복사 명령을 쓰지 않으려는 것이다).
const GOLDEN_ROOT = "/Users/green5940/Source/.sdlc/crossfate/.worktrees/wt-seo-geo-aeo-TASK-0b-r2/test/acceptance/seo-geo-aeo/__golden__";
void dirname;
void fileURLToPath;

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

/** HTML 에서 script 를 모두 뺀 `body` 텍스트를 공백 하나로 다듬어 낸다. */
export function bodyText(html: string): string {
  const dom = new JSDOM(html);
  const { document } = dom.window;
  for (const script of document.querySelectorAll("script")) script.remove();
  const text = (document.body?.textContent ?? "").replace(/\s+/g, " ").trim();
  dom.window.close();
  return `${text}\n`;
}
