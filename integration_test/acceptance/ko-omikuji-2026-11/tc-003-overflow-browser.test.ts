// @vitest-environment node
/**
 * 입구 묶음 넘침의 브라우저 측정이다. TC-ko-omikuji-2026-11-003 의 테스트 계획 1절 「브라우저」 갈래다(oracle: widget).
 *
 * impl/TASK-0a 확인 6 이 첫 화면을 폭별로 재는 도움은 없고 시험용 앱 서버(`resultAppServer`)만 쓸 수 있다고 적었다.
 * 그 서버의 `${baseUrl}/` 를 Playwright Chromium 으로 375·1280 폭에서 열어 같은 기준을 잰다. 기준은 바꾸지 않는다.
 * - `document.documentElement.scrollWidth <= innerWidth`
 * - 입구 링크(ENTRY)의 그려진 상자가 44×44 이상
 * 같은 `apps/web` 에 `next dev` 를 둘 띄우지 않게 result-expectation-gap-2 의 서버 잠금을 함께 쓴다.
 */

import { chromium, type Browser } from "playwright";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { resultAppServer, stopResultAppServer } from "@/test-support/result-app-server";

import { acquireServerLock, releaseServerLock } from "../result-expectation-gap-2/support/server-lock";
import { CARD_LIST, ENTRY } from "./support/constants";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 600_000, hookTimeout: 1_900_000 });

const WIDTHS = [375, 1280] as const;

let browser: Browser | null = null;

beforeAll(acquireServerLock);
afterAll(async () => {
  try {
    await browser?.close();
    await stopResultAppServer();
  } finally {
    releaseServerLock();
  }
});

interface Measured {
  width: number;
  scrollWidth: number;
  innerWidth: number;
  /** 첫 화면이 실제로 그려졌는지 보는 대조다(빈 문서·오류 화면에서 거짓 판정 막기). */
  hasCardList: boolean;
  entry: { width: number; height: number } | null;
}

async function measure(width: number): Promise<Measured> {
  const { baseUrl } = await resultAppServer();
  browser ??= await chromium.launch();
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  try {
    await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
    return await page.evaluate(
      ({ key, list, w }) => {
        const entry = document.querySelector(`[data-ux-key="${key}"]`);
        const rect = entry?.getBoundingClientRect();
        return {
          width: w,
          hasCardList: document.querySelector(`[data-ux-key="${list}"]`) !== null,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          entry: rect === undefined ? null : { width: rect.width, height: rect.height },
        };
      },
      { key: ENTRY, list: CARD_LIST, w: width },
    );
  } finally {
    await page.close();
  }
}

describe("TC-ko-omikuji-2026-11-003 입구 묶음 넘침 브라우저 측정", () => {
  it("TC-ko-omikuji-2026-11-003 375·1280 폭 첫 화면에 가로 넘침이 없고 입구 링크의 누르는 자리가 44×44 이상이다", async () => {
    const results: Measured[] = [];
    for (const width of WIDTHS) results.push(await measure(width));

    for (const result of results) {
      expect(result.innerWidth, `${result.width} innerWidth`).toBe(result.width);
      expect(result.hasCardList, `${result.width} 첫 화면 기능 줄 묶음이 그려졌다`).toBe(true);
      expect(result.entry, `${result.width} 입구 링크 상자`).not.toBeNull();
    }
    for (const result of results) {
      expect(result.scrollWidth, `${result.width} scrollWidth <= innerWidth`).toBeLessThanOrEqual(result.innerWidth);
      expect(result.entry?.width ?? 0, `${result.width} 입구 링크 너비`).toBeGreaterThanOrEqual(44);
      expect(result.entry?.height ?? 0, `${result.width} 입구 링크 높이`).toBeGreaterThanOrEqual(44);
    }
  });
});
