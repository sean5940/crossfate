// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/**
 * 입구 묶음의 넘침 클래스 인수 시험이다. TC-ko-omikuji-2026-11-003 을 본다(oracle: widget).
 *
 * jsdom 은 폭과 계산된 px 를 재지 못한다. 그래서 넘침을 만드는 클래스 낱말이 없고 넘침을 막는 낱말이 있는지 본다.
 * 같은 기준의 브라우저 측정(375·1280 폭 `scrollWidth <= innerWidth`, 입구 링크 44×44 이상)은 `tc-003-overflow-browser.test.ts` 가 node 환경에서 한다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { homePageElement } from "@/components/home/home-page-element";

import { LINK_TEXT, classWords, fold } from "./support/constants";
import { entryParts } from "./support/dom";

vi.setConfig({ testTimeout: 120_000 });
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("../global-launch/support/switch")).englishOnConfig(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../global-launch/support/render")).nextServerConnection,
}));
vi.mock("@/server/home/reading-count", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getHomeReadingCount: async () => null,
}));

/** 넘침 위험 낱말이다(테스트 안 독립 상수). */
const RISK = /^(w-\[\d+px\]|min-w-\[\d+px\]|whitespace-nowrap|-m[xlr]?-|-translate-x-|translate-x-|overflow-x-scroll)/;
/** 누르는 자리 높이 44 이상 낱말이다. */
const TALL = ["min-h-11", "min-h-[44px]", "h-11", "h-[44px]"];

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("FORTUNE_CALENDAR_PHASES", "week,year,group");
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

/** 인라인 style 에서 넘침을 만들 수 있는 선언이다. */
function riskyStyles(element: Element): string[] {
  const style = (element as HTMLElement).style;
  const found: string[] = [];
  if (style.width !== "") found.push(`width:${style.width}`);
  if (style.minWidth !== "") found.push(`min-width:${style.minWidth}`);
  if (style.whiteSpace === "nowrap") found.push("white-space:nowrap");
  for (const side of [style.margin, style.marginLeft, style.marginRight, style.marginTop, style.marginBottom]) {
    if (side.trim().startsWith("-") || / -\d/.test(side)) found.push(`margin:${side}`);
  }
  return found;
}

describe("TC-ko-omikuji-2026-11-003 입구 묶음 넘침", () => {
  it("TC-ko-omikuji-2026-11-003 입구 묶음에는 375px 에서 가로 넘침을 만드는 클래스가 없고 넘침을 막는 min-w-0 과 누르는 자리 높이 44 이상의 클래스가 있다", async () => {
    const { container } = render(await homePageElement("ko"));
    const parts = entryParts(container);
    expect(parts.entry, "입구 링크").not.toBeNull();
    expect(parts.group, "입구 묶음(LEAD 와 ENTRY 를 함께 담는 조상)").not.toBeNull();
    if (parts.entry === null || parts.group === null) return;

    const scope = [parts.group, ...Array.from(parts.group.querySelectorAll("*"))];
    // (1)
    expect(classWords(parts.group), "묶음 클래스에 min-w-0").toContain("min-w-0");
    // (2)
    expect(scope.flatMap(classWords).filter((word) => RISK.test(word)), "넘침 위험 클래스 낱말").toEqual([]);
    expect(scope.flatMap(riskyStyles), "넘침 위험 인라인 style").toEqual([]);
    // (3)
    const linkWords = classWords(parts.entry);
    expect(linkWords, "입구 링크 inline-flex").toContain("inline-flex");
    expect(linkWords, "입구 링크 items-center").toContain("items-center");
    expect(linkWords.filter((word) => TALL.includes(word)).length, "입구 링크 높이 44 이상 낱말").toBeGreaterThanOrEqual(1);
    // (4)
    // 계획 원문은 「12자」 라 적었지만 LINK_TEXT 는 공백 포함 13자다. 글자가 비지 않았는지와 문구가 같은지만 본다.
    expect(fold(parts.entry.textContent), "입구 링크 글자가 비지 않는다").not.toBe("");
    expect(fold(parts.entry.textContent), "입구 링크 글자").toBe(LINK_TEXT);
  });
});
