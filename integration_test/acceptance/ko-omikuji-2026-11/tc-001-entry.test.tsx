// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/**
 * 한국어 첫 화면 입구 링크 인수 시험이다. TC-ko-omikuji-2026-11-001 을 본다(oracle: widget).
 *
 * 첫 화면은 `/` 와 `/ko` 가 같은 `page.tsx` 를 `ko` 로 그린다(impl/TASK-0a 확인 2). 그래서 (가)는 `homePageElement('ko')` 한 번으로 돈다.
 * (다)는 뽑기 화면 라우트 기본 export 를 `locale: 'ko'` 로 그린다. 요청 쿠키가 비어 있어 뽑기 토큰이 없고 저장소를 열지 않는다.
 * `notFound` 는 원래 동작을 그대로 두고 부른 횟수만 센다.
 * 입구 요소는 쓰기 전에 `not.toBeNull()` 로 먼저 단언한다. 입구가 없는 판에서 `TypeError` 가 아니라 assertion 으로 서게 하려는 것이다.
 */

import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import OmikujiPage from "@/app/[locale]/omikuji/page";
import { homePageElement } from "@/components/home/home-page-element";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest } from "@/lib/analytics/client";

import { CARD_LIST, LEAD_TEXT, OMIKUJI, REMAINING, SHAKE_START, TEST_MEASUREMENT_ID, allByKey, fold, precedes } from "./support/constants";
import { entryParts, installAssignSpy, installBrowserStubs, type AssignSpy } from "./support/dom";

const nav = vi.hoisted(() => ({ notFoundCalls: 0 }));

vi.setConfig({ testTimeout: 120_000 });
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("../global-launch/support/switch")).englishOnConfig(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => {
  const original = await importOriginal<{ notFound: () => never }>();
  return {
    ...original,
    ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
    notFound: () => {
      nav.notFoundCalls += 1;
      return original.notFound();
    },
  };
});
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../global-launch/support/render")).nextServerConnection,
}));
vi.mock("@/server/home/reading-count", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getHomeReadingCount: async () => null,
}));

let spy: AssignSpy | null = null;
let probe: ReturnType<typeof installGtagProbe> | null = null;
let restoreStubs: (() => void) | null = null;

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("FORTUNE_CALENDAR_PHASES", "week,year,group");
  nav.notFoundCalls = 0;
  resetAnalyticsForTest();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  spy?.restore();
  spy = null;
  probe?.restore();
  probe = null;
  restoreStubs?.();
  restoreStubs = null;
  resetAnalyticsForTest();
  vi.unstubAllEnvs();
});

describe("TC-ko-omikuji-2026-11-001 한국어 첫 화면 입구", () => {
  it("TC-ko-omikuji-2026-11-001 한국어 첫 화면에 글자가 보이는 입구 링크가 하나 있고 대상이 /omikuji 이며 누르면 그리로 이동하고 한국어 뽑기 화면이 남은 횟수와 뽑기 동작을 그린다", async () => {
    probe = installGtagProbe({ consent: "denied", measurementId: TEST_MEASUREMENT_ID });
    spy = installAssignSpy();
    const element = await homePageElement("ko");
    vi.useFakeTimers();

    // (가) 첫 화면 렌더
    const { container } = render(element);
    const parts = entryParts(container);
    expect(parts.entries, "입구 링크(ENTRY)는 정확히 1개").toHaveLength(1);
    const entry = parts.entry;
    expect(entry).not.toBeNull();
    if (entry === null) return;
    expect(entry.tagName, "입구 요소는 a").toBe("A");
    expect(entry.getAttribute("href"), "입구 href").toBe(OMIKUJI);
    expect(fold(entry.textContent), "입구 글자가 비지 않는다").not.toBe("");
    // 공통 틀(머리·서랍·바닥 내비)도 뽑기로 잇는다. 틀은 `data-frame-chrome` 으로 찾아 빼고 본문만 센다.
    const bodyLinks = [...container.querySelectorAll(`a[href="${OMIKUJI}"]`)].filter((link) => link.closest("[data-frame-chrome]") === null);
    expect(bodyLinks, "a[href=/omikuji] 는 본문에 1개").toHaveLength(1);
    expect(bodyLinks[0] === entry, "본문의 /omikuji 링크는 입구 링크다").toBe(true);

    expect(parts.leads, "입구 안내(LEAD)는 정확히 1개").toHaveLength(1);
    const lead = parts.lead;
    expect(lead).not.toBeNull();
    if (lead === null) return;
    expect(fold(lead.textContent), "입구 안내 글자").toBe(LEAD_TEXT);
    expect(lead.tagName, "입구 안내는 링크가 아니다").not.toBe("A");
    expect(lead.closest("a"), "입구 안내는 링크 안에 있지 않다").toBeNull();
    expect(precedes(lead, entry), "안내가 입구 링크보다 앞").toBe(true);

    const list = allByKey(container, CARD_LIST)[0] ?? null;
    expect(list, "기능 줄 묶음(CARD_LIST)").not.toBeNull();
    if (list === null) return;
    expect(list.contains(entry), "입구 링크는 기능 줄 묶음 안에 있지 않다").toBe(false);
    expect(precedes(list, entry), "입구 링크는 기능 줄 묶음보다 뒤").toBe(true);

    // (나) 보통 누름 한 번
    fireEvent.click(entry, { button: 0 });
    vi.runOnlyPendingTimers();
    expect(spy.assign.mock.calls, "location.assign 은 /omikuji 로 정확히 한 번").toEqual([[OMIKUJI]]);

    // (다) 화면을 비우고 한국어 뽑기 화면 라우트를 그린다
    cleanup();
    vi.useRealTimers();
    restoreStubs = installBrowserStubs();
    const page = await OmikujiPage({ params: Promise.resolve({ locale: "ko" }) });
    const drawn = render(page);
    expect(nav.notFoundCalls, "notFound 가 불리지 않는다").toBe(0);
    expect(allByKey(drawn.container, REMAINING), "남은 횟수(REMAINING) 1개").toHaveLength(1);
    expect(allByKey(drawn.container, SHAKE_START), "흔들기 시작(SHAKE_START) 1개").toHaveLength(1);
  });
});
