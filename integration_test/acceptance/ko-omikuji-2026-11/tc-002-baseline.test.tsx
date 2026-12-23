// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/**
 * 뽑기 입구와 신년 운세 입구를 단 한국어 첫 화면이 변경 전 기준의 기능 줄과 링크 대상을 잃지 않는지 보는 인수 시험이다. TC-ko-omikuji-2026-11-002 를 본다(oracle: widget).
 *
 * 머리 단언은 기준 파일 성질만 본다(sourceCommit 40자 hex, ko 카드 3·en 카드 2, ko 의 CARD_PERSONAL → /birth).
 * 입구 요소·이벤트처럼 다른 task 가 채울 값은 머리에서 견주지 않는다(plan-qa-07).
 * 기준 덤프와 지금 덤프는 같은 대체(결과 수 null, 그룹 단계 열림, 영어 켬)로 뽑는다.
 */

import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { dumpHomeBaseline, readHomeBaseline } from "./home-baseline";
import { BIRTH, CARD_PERSONAL, OMIKUJI } from "./support/constants";

/** newyear-screens 에픽이 첫 화면 서비스 이름 아래에 더한 신년 운세 입구의 주소다. */
const NEWYEAR = "/newyear";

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

/** 기준 파일 머리 단언이다(테스트 계획 1절 공통 규칙). */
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

describe("TC-ko-omikuji-2026-11-002 기준과 같은 첫 화면", () => {
  it("TC-ko-omikuji-2026-11-002 입구를 단 한국어 첫 화면의 기능 줄 셋은 변경 전 기준과 순서·링크 대상이 같고 기준에 있던 링크 대상이 하나도 없어지지 않으며 신년 운세 입구 /newyear 와 뽑기 입구 /santong 가 있다", async () => {
    assertBaselineHead();
    const now = await dumpHomeBaseline("ko");
    const base = readHomeBaseline().locales.ko;

    // (1) 기능 줄 셋. 카드 글은 crossfate-s3-design-md TC-003 이 본다.
    const targets = (cards: typeof base.cards) => cards.map(({ key, href }) => ({ key, href }));
    expect(targets(now.cards), "기능 줄은 순서와 링크 대상이 기준과 같다").toEqual(targets(base.cards));
    expect(now.cards.find((card) => card.key === CARD_PERSONAL)?.href, "CARD_PERSONAL href").toBe(BIRTH);
    // (2) 링크 대상. 새 배치는 같은 곳으로 가는 링크 수를 바꿀 수 있어 대상 종류로 견준다.
    const links = new Set(now.links);
    expect(base.links.filter((href) => !links.has(href)), "없어지거나 바뀐 링크 대상 0").toEqual([]);
    expect([NEWYEAR, OMIKUJI].filter((href) => !links.has(href)), "신년 운세와 뽑기 입구가 있다").toEqual([]);
  });
});
