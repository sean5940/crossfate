/**
 * 골든 파일 읽기·쓰기와 본문 텍스트 정규화.
 * 환경값 `UPDATE_GOLDEN=1` 일 때만 쓴다. 그 밖에는 비교만 한다.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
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

export function goldenExists(relative: string): boolean {
  return existsSync(goldenPath(relative));
}

/** 골든 글을 읽는다. 파일이 없으면 null 이다. */
export function readGolden(relative: string): string | null {
  return goldenExists(relative) ? readFileSync(goldenPath(relative), "utf8") : null;
}

export function isUpdatingGolden(): boolean {
  return process.env.UPDATE_GOLDEN === "1";
}

/** `UPDATE_GOLDEN=1` 일 때만 파일을 쓴다. 썼으면 참이다. */
export function writeGolden(relative: string, content: string): boolean {
  if (!isUpdatingGolden()) return false;
  const path = goldenPath(relative);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content, "utf8");
  return true;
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
