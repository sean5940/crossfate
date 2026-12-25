// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 메인 대시보드를 jsdom 에서 누르고 보는 인수 시험이다. TC-epic-20261102-003·022·023 을 본다.
 *
 * 머리 단언은 각 시험 첫 줄의 `assertHead` 다. 영어가 켜졌는지, 문구 상수가 ADR 상수와 같은지,
 * (이벤트 시험만) GA4 대역에 `home_view` 를 한 번 불러 1건이 잡히는지를 본다. 대역이 늘 0건이어서 거짓으로 통과하는 일을 막으려는 대조다.
 * 스텁 위에서는 `HomeDashboard` 가 아무것도 그리지 않으므로 요소를 `found` 로 먼저 단언해 assertion 으로 끝낸다.
 * TC-003 의 생년월일 입력 렌더는 서버 모듈을 끌고 와서 머리에 서버 대체 줄을 복사하고 시험 안에서 늦게 불러온다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HomeDashboard } from "@/components/home/HomeDashboard";
import { homeCardHref } from "@/components/home/home-cards";
import { getHomeMessages } from "@/components/home/messages";
import { isLocaleEnabled, type AppLocale } from "@/i18n/config";
import { publicPath } from "@/i18n/public-path";
import { ANALYTICS_HANDOFF_TIMEOUT_MS, resetAnalyticsForTest, trackEvent } from "@/lib/analytics/client";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";

import { describeError, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import {
  MEASUREMENT_ID,
  React,
  byKey,
  clearAllCookies,
  createEventLog,
  epicKey,
  found,
  freshDocument,
  installLocationRecorder,
  resetAnalyticsDoubles,
  resetLocationRecorder,
  restoreEnv,
  stubEnglishEnv,
} from "./support/shared";
import { GL_KEYS } from "../../../integration_test/acceptance/global-launch/support/keys";

vi.setConfig({ testTimeout: 120_000 });
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/global-launch/support/render")).nextServerConnection,
}));
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).libDbModule,
}));
vi.mock("@/app/actions", () => ({
  confirmPayment: async () => undefined,
  unlockReport: async () => undefined,
  createReading: async () => undefined,
  pickGender: async () => undefined,
  deleteMyMatch: async () => undefined,
  deleteMyReading: async () => undefined,
  createMatch: async () => undefined,
}));

beforeEach(() => stubEnglishEnv());
afterEach(cleanup);
afterEach(() => {
  restoreEnv();
  freshDocument();
  resetAnalyticsDoubles();
  resetLocationRecorder();
  clearAllCookies();
});

const LOCALES: readonly AppLocale[] = ["ko", "en"];

/** GA4 기본 칸이다. 이 칸을 뺀 키가 사용자 정의 매개변수다 (테스트 계획 1절 「GA4 대역」). */
const GA4_BASE_PARAMS = new Set(["page_location", "page_referrer", "page_title", "event_callback", "event_timeout", "transport_type"]);

async function assertHead(options: { events: boolean }): Promise<void> {
  expect(isLocaleEnabled("en"), "머리: 영어가 켜져 있다").toBe(true);
  if (options.events) {
    resetAnalyticsForTest();
    const probe = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
    trackEvent("home_view", { layout: "dashboard" });
    const seen = probe.calls.filter((call) => call.command === "event" && call.name === "home_view").length;
    probe.restore();
    resetAnalyticsForTest();
    expect(seen, "머리: GA4 대역이 home_view 1건을 잡는다").toBe(1);
  }
}

function userParams(params: Record<string, unknown> | undefined): Record<string, unknown> {
  return Object.fromEntries(Object.entries(params ?? {}).filter(([key]) => !GA4_BASE_PARAMS.has(key)));
}

/** 대역이 받은 이벤트 호출을 기록기에도 쌓아 이동과 앞뒤를 견줄 수 있게 한다. */
function logGtagEvents(log: ReturnType<typeof createEventLog>): void {
  const bag = window as unknown as { gtag: (...args: unknown[]) => void };
  const original = bag.gtag;
  bag.gtag = (...args: unknown[]) => {
    if (args[0] === "event") log.add("gtag.event", args[1]);
    original(...args);
  };
}

/** 콜백 지연 0 의 타이머가 돌 시간을 준다. */
function flush(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 30));
}

function dashboard(locale: AppLocale, readingCount: number | null) {
  return <HomeDashboard locale={locale} messages={getHomeMessages(locale)} readingCount={readingCount} />;
}

describe("TC-epic-20261102-003 개인 운세 카드는 시작 표시 없이 같은 로케일의 생년월일 입력을 연다", () => {
  it("TC-epic-20261102-003 ko 와 en 에서 개인 운세 카드를 누르면 location.assign 이 시작 표시 없는 생년월일 주소로 한 번 불린다", async () => {
    await assertHead({ events: false });

    for (const locale of LOCALES) {
      const recorder = installLocationRecorder();
      const expected = publicPath(locale, "/birth");
      const { container, unmount } = render(dashboard(locale, null));
      const card = found(byKey(container, epicKey("01.card_personal")), `${locale} 개인 운세 카드`);

      fireEvent.click(card);
      await flush();

      expect(recorder.assign, `${locale} location.assign 인자`).toEqual([expected]);
      expect(card.getAttribute("href"), `${locale} 카드 href`).toBe(expected);
      expect(card.getAttribute("href") ?? "", `${locale} 쿼리 없음`).not.toContain("?");
      unmount();
      recorder.restore();
    }
  });

  it("TC-epic-20261102-003 시작 인자 없는 생년월일 입력에는 의도 안내 구획이 있고 안내 제목·설명·start 입력은 없다", async () => {
    await assertHead({ events: false });

    for (const locale of LOCALES) {
      const rendered = await settle(async () => {
        const { birthPageElement } = await import("@/components/start-intent/birth-flow");
        const { renderToHtmlStream } = await import("../../../integration_test/acceptance/open-to-unlock/support/page-env");
        return renderToHtmlStream(await birthPageElement(locale));
      });
      expect(rendered.ok, `${locale} 생년월일 입력 렌더: ${rendered.ok ? "" : describeError(rendered.error)}`).toBe(true);
      const html = rendered.ok ? rendered.value : "";
      const doc = new DOMParser().parseFromString(html, "text/html");

      const intentForm = found(byKey(doc, epicKey("02.intent_form")), `${locale} 02.intent_form`);
      expect(byKey(intentForm, GL_KEYS["01.birth_form"]), `${locale} 구획 안 기존 입력 폼`).not.toBeNull();
      expect(byKey(doc, epicKey("02.intent_title")), `${locale} 02.intent_title`).toBeNull();
      expect(byKey(doc, epicKey("02.intent_lead")), `${locale} 02.intent_lead`).toBeNull();
      expect(doc.querySelector('input[name="start"]'), `${locale} start 입력`).toBeNull();
    }
  });
});

// layout 값은 crossfate-s3-design-md TC-004 가 본다. 여기서는 실은 칸이 layout 하나뿐인지 본다.
describe("TC-epic-20261102-022 메인을 열면 home_view 가 layout 하나를 싣고 한 번 나간다", () => {
  it("TC-epic-20261102-022 ko 와 en 에서 마운트하면 home_view 1건이 layout 하나만 싣고 다른 이름의 이벤트는 0건이다", async () => {
    await assertHead({ events: true });

    for (const locale of LOCALES) {
      resetAnalyticsForTest();
      const probe = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
      const { unmount } = render(dashboard(locale, 1235));
      await flush();

      const events = probe.calls.filter((call) => call.command === "event");
      expect(
        events.map((call) => call.name),
        `${locale} 이벤트 이름`,
      ).toEqual(["home_view"]);
      expect(Object.keys(userParams(events[0]?.params)), `${locale} 사용자 정의 매개변수`).toEqual(["layout"]);
      unmount();
      probe.restore();
    }
  });

  it("TC-epic-20261102-022 StrictMode 로 감싸도 home_view 는 1건이다", async () => {
    await assertHead({ events: true });
    resetAnalyticsForTest();
    const probe = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });

    render(<React.StrictMode>{dashboard("ko", 1235)}</React.StrictMode>);
    await flush();

    const events = probe.calls.filter((call) => call.command === "event");
    expect(events.map((call) => call.name)).toEqual(["home_view"]);
    expect(Object.keys(userParams(events[0]?.params))).toEqual(["layout"]);
    probe.restore();
  });

  it("TC-epic-20261102-022 언마운트하고 다시 마운트하면 로케일마다 home_view 누적이 2건이다", async () => {
    await assertHead({ events: true });

    for (const locale of LOCALES) {
      resetAnalyticsForTest();
      const probe = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });

      const first = render(dashboard(locale, 1235));
      await flush();
      first.unmount();
      const second = render(dashboard(locale, 1235));
      await flush();

      const events = probe.calls.filter((call) => call.command === "event");
      expect(
        events.map((call) => call.name),
        `${locale} 이벤트 이름`,
      ).toEqual(["home_view", "home_view"]);
      second.unmount();
      probe.restore();
    }
  });
});

describe("TC-epic-20261102-023 카드를 누르면 이동 전에 home_card_click 이 그 카드 값으로 한 번 나간다", () => {
  it("TC-epic-20261102-023 카드 셋을 하나씩 누르면 그 카드 값의 home_card_click 이 이동 전에 한 번 나가고 이동은 한 번이다", async () => {
    await assertHead({ events: true });

    for (const card of ["personal", "group", "match"] as const) {
      resetAnalyticsForTest();
      const log = createEventLog();
      const probe = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
      logGtagEvents(log);
      const recorder = installLocationRecorder(log);
      const { container, unmount } = render(dashboard("ko", null));
      const link = found(byKey(container, epicKey(`01.card_${card}`)), `${card} 카드`);
      // 테스트 계획대로 누르기 전에 기록을 비운다. 마운트 때 나간 home_view 는 TC-022 가 따로 센다.
      await flush();
      probe.calls.length = 0;
      log.entries.length = 0;

      fireEvent.click(link);
      await flush();

      const events = probe.calls.filter((call) => call.command === "event");
      expect(
        events.map((call) => call.name),
        `${card} 이벤트 이름`,
      ).toEqual(["home_card_click"]);
      expect(userParams(events[0]?.params), `${card} 매개변수`).toMatchObject({ card });
      expect(events[0]?.params?.event_timeout, `${card} event_timeout`).toBe(ANALYTICS_HANDOFF_TIMEOUT_MS);
      expect(events[0]?.params?.transport_type, `${card} transport_type`).toBe("beacon");
      expect(log.isBefore("gtag.event", "location.assign"), `${card} 이벤트가 이동보다 앞`).toBe(true);
      expect(recorder.assign, `${card} location.assign 인자`).toEqual([homeCardHref(card, "ko")]);
      unmount();
      recorder.restore();
      probe.restore();
    }
  });

  it("TC-epic-20261102-023 Ctrl 을 누른 채 카드를 누르면 location.assign 을 부르지 않는다", async () => {
    await assertHead({ events: true });
    resetAnalyticsForTest();
    const probe = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
    const recorder = installLocationRecorder();
    const { container } = render(dashboard("ko", null));
    const link = found(byKey(container, epicKey("01.card_match")), "궁합 카드");

    fireEvent.click(link, { ctrlKey: true });
    await flush();

    expect(recorder.assign).toEqual([]);
    probe.restore();
  });
});
