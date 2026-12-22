// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/**
 * 분석 쿠키에 동의한 방문자의 입구 누름 이벤트 인수 시험이다. TC-ko-omikuji-2026-11-005 를 본다(oracle: widget).
 *
 * GA4 대역은 ADR-0024 `installGtagProbe` 다. 이벤트는 `calls` 가운데 command 가 `event` 인 것만 센다.
 * 「실은 값」 은 이벤트 매개변수에서 gtag 제어 키(`transport_type`·`event_callback`·`event_timeout`)를 뺀 나머지다.
 * 이동은 전역 `location` 의 `assign` 을 `vi.fn()` 으로 바꿔 본다. 가짜 타이머로 시간을 앞당긴다.
 * 입구 요소는 쓰기 전에 `not.toBeNull()` 로 먼저 단언한다.
 */

import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { homePageElement } from "@/components/home/home-page-element";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest } from "@/lib/analytics/client";

import { OMIKUJI, TEST_MEASUREMENT_ID } from "./support/constants";
import { entryParts, eventsOf, installAssignSpy, sentValues, type AssignSpy } from "./support/dom";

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

/** 개인 값 미끼와 금지 패턴이다(테스트 안 독립 상수). */
const BAIT_COOKIE = "omikuji_token=0123456789abcdef0123456789abcdef";
const FORBID = [/[0-9a-f]{32}/, /draw-7f3a/, /1990/, /omikuji_token/];

let spy: AssignSpy | null = null;
const probes: ReturnType<typeof installGtagProbe>[] = [];

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("FORTUNE_CALENDAR_PHASES", "week,year,group");
  resetAnalyticsForTest();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  spy?.restore();
  spy = null;
  for (const probe of probes.splice(0).reverse()) probe.restore();
  resetAnalyticsForTest();
  document.cookie = "omikuji_token=; Max-Age=0; Path=/";
  sessionStorage.clear();
  localStorage.clear();
  vi.unstubAllEnvs();
});

function install(callbackDelayMs?: number | null) {
  const probe = installGtagProbe({
    consent: "granted",
    measurementId: TEST_MEASUREMENT_ID,
    ...(callbackDelayMs === undefined ? {} : { callbackDelayMs }),
  });
  probes.push(probe);
  return probe;
}

describe("TC-ko-omikuji-2026-11-005 동의한 방문자의 입구 누름", () => {
  it("TC-ko-omikuji-2026-11-005 분석 쿠키에 동의한 방문자가 입구를 한 번 누르면 omikuji_entry_click 이 placement=home 하나만 싣고 정확히 한 번 나간 뒤 /omikuji 로 이동하며 첫 화면 보기 이벤트는 그대로 한 번 나간다", async () => {
    // (가) 동의 뒤 첫 화면 렌더
    const probe = install();
    document.cookie = `${BAIT_COOKIE}; Path=/`;
    sessionStorage.setItem("omikuji:fresh", "draw-7f3a");
    localStorage.setItem("birth", "1990-05-17");
    spy = installAssignSpy();
    const element = await homePageElement("ko");
    vi.useFakeTimers();
    const { container } = render(element);
    vi.runOnlyPendingTimers();

    const views = eventsOf(probe).filter((call) => call.name === "home_view");
    expect(views, "home_view 정확히 1건").toHaveLength(1);
    // layout 값은 crossfate-s3-design-md TC-004 가 본다.
    expect(Object.keys(sentValues(views[0])), "home_view 가 실은 칸").toEqual(["layout"]);

    // (나) 보통 누름 두 번(이동 전) 뒤 300ms
    const entry = entryParts(container).entry;
    expect(entry, "입구 링크").not.toBeNull();
    if (entry === null) return;
    fireEvent.click(entry, { button: 0 });
    fireEvent.click(entry, { button: 0 });
    vi.advanceTimersByTime(300);

    const clicks = eventsOf(probe).filter((call) => call.name === "omikuji_entry_click");
    expect(clicks, "omikuji_entry_click 정확히 1건(두 번째 누름은 무시)").toHaveLength(1);
    expect(sentValues(clicks[0]), "omikuji_entry_click 실은 값").toEqual({ placement: "home" });
    expect(eventsOf(probe).filter((call) => call.name === "home_card_click"), "home_card_click 0건").toHaveLength(0);
    expect(spy.assign.mock.calls, "location.assign 은 /omikuji 로 정확히 한 번").toEqual([[OMIKUJI]]);
    const sent = JSON.stringify(probe.calls);
    expect(FORBID.filter((pattern) => pattern.test(sent)).map(String), "GA4 호출에 개인 값 없음").toEqual([]);

    // (다) GA4 가 응답하지 않을 때
    cleanup();
    vi.useRealTimers();
    for (const old of probes.splice(0).reverse()) old.restore();
    spy.restore();
    resetAnalyticsForTest();
    const silent = install(null);
    spy = installAssignSpy();
    const again = await homePageElement("ko");
    vi.useFakeTimers();
    const second = render(again);
    vi.runOnlyPendingTimers();
    const entryAgain = entryParts(second.container).entry;
    expect(entryAgain, "다시 그린 입구 링크").not.toBeNull();
    if (entryAgain === null) return;
    fireEvent.click(entryAgain, { button: 0 });
    vi.advanceTimersByTime(300);

    expect(eventsOf(silent).filter((call) => call.name === "omikuji_entry_click"), "응답 없음에도 omikuji_entry_click 1건").toHaveLength(1);
    expect(spy.assign.mock.calls, "300ms 안에 location.assign 이 /omikuji 로 정확히 한 번").toEqual([[OMIKUJI]]);
  });
});
