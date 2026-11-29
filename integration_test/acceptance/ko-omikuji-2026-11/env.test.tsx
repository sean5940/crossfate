// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/**
 * 테스트 실행 환경 확인(jsdom, plan-qa-05)이다. TC 가 아니라서 이름에 TC-ID 를 쓰지 않는다. TASK-0a 스텁 위에서도 green 이어야 한다.
 *
 * widget TC 가 기대는 것이 서는지 본다: `server-only`·`next/server` 대체 아래 `homePageElement` 렌더, ADR-0024 `installGtagProbe`,
 * `location.assign` 대역, 가짜 타이머, ADR-0035 뽑기 화면 라우트 렌더(TC-001 (다)), 6절 입구 심볼 import.
 * 입구 요소 유무처럼 다른 task 가 채울 값은 견주지 않는다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import OmikujiPage from "@/app/[locale]/omikuji/page";
import { HomeOmikujiEntry } from "@/components/home/HomeOmikujiEntry";
import { HomeOmikujiEntryLink } from "@/components/home/HomeOmikujiEntryLink";
import { homeOmikujiEntryHref } from "@/components/home/omikuji-entry";
import { homePageElement } from "@/components/home/home-page-element";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest, trackEvent } from "@/lib/analytics/client";

import { CARD_LIST, REMAINING, SHAKE_START, TEST_MEASUREMENT_ID, allByKey } from "./support/constants";
import { eventsOf, installAssignSpy, installBrowserStubs, sentValues } from "./support/dom";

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

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  resetAnalyticsForTest();
  vi.unstubAllEnvs();
});

describe("env: ko-omikuji-2026-11 jsdom 실행 환경", () => {
  it("env: ADR-0055 6절 입구 심볼을 import 한다", () => {
    expect(typeof HomeOmikujiEntry).toBe("function");
    expect(typeof HomeOmikujiEntryLink).toBe("function");
    expect(typeof homeOmikujiEntryHref).toBe("function");
  });

  it("env: 대체 아래 homePageElement('ko') 를 testing-library 로 렌더하면 기능 줄 묶음이 있다", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    vi.stubEnv("GLOBAL_LAUNCH", "on");
    vi.stubEnv("FORTUNE_CALENDAR_PHASES", "week,year,group");

    const { container } = render(await homePageElement("ko"));

    expect(allByKey(container, CARD_LIST)).toHaveLength(1);
  });

  it("env: installGtagProbe 가 동의 문맥에서 이벤트를 잡고 제어 키를 뺀 값을 낸다", () => {
    resetAnalyticsForTest();
    const probe = installGtagProbe({ consent: "granted", measurementId: TEST_MEASUREMENT_ID });
    try {
      trackEvent("home_view", { layout: "dashboard" });
      const views = eventsOf(probe).filter((call) => call.name === "home_view");
      expect(views).toHaveLength(1);
      expect(sentValues(views[0])).toEqual({ layout: "dashboard" });
    } finally {
      probe.restore();
    }
  });

  it("env: location.assign 대역이 부른 인자를 잡고 되돌리면 실제 location 으로 돌아간다", () => {
    const real = window.location;
    const spy = installAssignSpy();
    window.location.assign("/omikuji");
    expect(spy.assign.mock.calls).toEqual([["/omikuji"]]);
    expect(window.location.href).toBe(real.href);
    spy.restore();
    expect(window.location).toBe(real);
  });

  it("env: 가짜 타이머가 300ms 를 앞당긴다", () => {
    vi.useFakeTimers();
    const fired = vi.fn();
    setTimeout(fired, 300);
    vi.advanceTimersByTime(300);
    expect(fired).toHaveBeenCalledTimes(1);
  });

  it("env: 한국어 뽑기 화면 라우트를 그리면 남은 횟수와 흔들기 시작 요소가 하나씩 있다", async () => {
    const restore = installBrowserStubs();
    try {
      const page = await OmikujiPage({ params: Promise.resolve({ locale: "ko" }) });
      const { container } = render(page);

      expect(allByKey(container, REMAINING)).toHaveLength(1);
      expect(allByKey(container, SHAKE_START)).toHaveLength(1);
    } finally {
      cleanup();
      restore();
    }
  });
});
