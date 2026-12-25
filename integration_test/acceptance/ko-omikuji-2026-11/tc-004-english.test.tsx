// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/**
 * 영어 첫 화면에 영어 산통 입구가 하나 있고 변경 전 기준의 링크 대상이 남아 있는지 보는 인수 시험이다. TC-ko-omikuji-2026-11-004 를 본다(oracle: widget; baseline: green).
 *
 * 영어는 `@/i18n/config` 대체와 `ENABLED_LOCALES`·`GLOBAL_LAUNCH` 를 `vi.stubEnv` 로 함께 켠다(global-launch `switch.ts`).
 * 머리 단언은 기준 파일 성질만 본다.
 * 처음 계획은 영어 입구가 없는 것을 보았다. 영어 산통 화면(`/en/santong`)을 연 뒤로는 입구가 그 화면으로 가는지 본다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { homePageElement } from "@/components/home/home-page-element";

import { dumpHomeBaseline, readHomeBaseline } from "./home-baseline";
import { BIRTH, CARD_PERSONAL, ENTRY, LEAD, LEAD_TEXT, LINK_TEXT, allByKey, fold } from "./support/constants";

/** newyear-screens 에픽이 영어 첫 화면 서비스 이름 아래에 더한 신년 운세 입구의 주소다. */
const NEWYEAR_EN = "/en/newyear";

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

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("FORTUNE_CALENDAR_PHASES", "week,year,group");
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

function assertBaselineHead(): void {
  const baseline = readHomeBaseline();
  expect(baseline.sourceCommit, "sourceCommit 은 40자 소문자 hex").toMatch(/^[0-9a-f]{40}$/);
  expect(baseline.locales.ko.cards, "ko 카드 3개").toHaveLength(3);
  expect(baseline.locales.en.cards, "en 카드 2개").toHaveLength(2);
  expect(
    baseline.locales.ko.cards.some((card) => card.key === CARD_PERSONAL && card.href === BIRTH),
    "ko 카드에 CARD_PERSONAL → /birth",
  ).toBe(true);
}

describe("TC-ko-omikuji-2026-11-004 영어 첫 화면", () => {
  it("TC-ko-omikuji-2026-11-004 영어 첫 화면에는 영어 산통으로 가는 입구가 하나 있고 한국어 입구 글이 없으며 변경 전 기준의 링크 대상이 하나도 없어지지 않는다", async () => {
    assertBaselineHead();
    const now = await dumpHomeBaseline("en");
    const base = readHomeBaseline().locales.en;
    // (1) 카드 수와 글은 crossfate-s3-design-md TC-003 이 본다. 여기서는 기준의 링크 대상이 남았는지 본다.
    expect(now.links.filter((href) => href === NEWYEAR_EN), "신년 운세 입구 링크는 하나").toHaveLength(1);
    const links = new Set(now.links);
    expect(base.links.filter((href) => !links.has(href)), "없어지거나 바뀐 링크 대상 0").toEqual([]);

    const { container } = render(await homePageElement("en"));
    expect(container.querySelector("main"), "렌더한 문서에 main 이 있다(빈 문서 거짓 통과 막기)").not.toBeNull();
    // (2)
    expect(allByKey(container, ENTRY), "ENTRY 1개").toHaveLength(1);
    expect(allByKey(container, LEAD), "LEAD 1개").toHaveLength(1);
    // (3)
    const omikujiLinks = Array.from(container.querySelectorAll("a[href]"))
      .map((a) => a.getAttribute("href") ?? "")
      .filter((href) => /omikuji|santong/.test(href));
    expect([...new Set(omikujiLinks)], "뽑기로 가는 링크의 대상").toEqual(["/en/santong"]);
    // (4)
    const text = fold(container.textContent);
    expect(text.includes(LINK_TEXT), "문서 글자에 LINK_TEXT 없음").toBe(false);
    expect(text.includes(LEAD_TEXT), "문서 글자에 LEAD_TEXT 없음").toBe(false);
  });
});
