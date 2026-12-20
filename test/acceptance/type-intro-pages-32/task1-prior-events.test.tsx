// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 앞 에픽의 결과·결제 화면 이벤트가 그대로 나가는지 보는 회귀 인수 테스트(TC-type-intro-pages-32-009).
 * 이 에픽은 두 화면을 바꾸지 않으므로 쓰자마자 통과해야 해요. 유형 페이지 이벤트(type_page_view·type_cta_click)가 두 화면의 이벤트에 섞이지 않는지도 봐요.
 *
 * 결과 화면은 e2-e3-54-23 의 TC-e2-e3-54-23-022 와 같은 `ResultViewTracker`·`TypeSeenStore` 대역·`now` 로,
 * 결제 화면은 epic-20261102 의 TC-epic-20261102-024·025 와 같은 `mountFlow`(luck-deep, 결제창 응답은 paid)로 그려요.
 * 이벤트 대역이 직접 부른 이벤트를 잡는지는 머리에서 먼저 확인해요(대역이 늘 0건을 내 부정 단언이 거짓 통과하는 일을 막아요).
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ResultViewTracker } from "@/components/analytics/ResultViewTracker";
import { resetAnalyticsForTest, trackEvent } from "@/lib/analytics/client";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { typeKeyForSlug } from "@/server/type-pages/type-page-content";

import { loadAxes } from "../../../integration_test/acceptance/e2-e3-54-23/support/axes-access";
import {
  createEventLog,
  mountFlow,
  newStartCalls,
  newStore,
  PAID_RESULT,
  recordingOpener,
  type EventLog,
} from "../../../integration_test/acceptance/epic-20261102/support/checkout-flow";
import { MEASUREMENT_ID } from "../../../integration_test/acceptance/epic-20261102/support/fixtures";
import { byKey, OTU_CONSENT_CHECKBOX, OTU_PAY_BUTTON } from "../../../integration_test/acceptance/epic-20261102/support/keys";
import { restoreEnv, stubGlobalLaunchEnv } from "../../../integration_test/acceptance/global-launch/support/switch";
import { found } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { FIXTURE_SUBJECTS } from "../../../integration_test/acceptance/open-to-unlock/support/fixtures";
import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { TYPE_COUNT, TYPE_SLUGS } from "../../../integration_test/acceptance/type-intro-pages-32/support/constants";
import { memoryTypeSeenStore, flush } from "../e2-e3-54-23/support/task7-support";
import { installBrowserStubs, mountElement, removeBrowserStubs } from "../global-launch/support/b13-15-flow";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("../../../integration_test/acceptance/global-launch/support/switch")).globalLaunchOnConfig(await importOriginal()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).libDbModule,
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}), unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/global-launch/support/render")).nextServerConnection,
}));

vi.setConfig({ testTimeout: 120_000 });

type Probe = ReturnType<typeof installGtagProbe>;

const openProbes: Probe[] = [];
const NOW_2026_11_10 = () => new Date("2026-11-10T12:00:00+09:00");
const GA4_DEFAULT_KEYS = ["page_location", "page_referrer", "page_title", "event_callback", "event_timeout", "transport_type"];

beforeEach(() => {
  stubGlobalLaunchEnv();
  installBrowserStubs();
});

afterEach(() => {
  for (const probe of openProbes.splice(0)) probe.restore();
  resetAnalyticsForTest();
  removeBrowserStubs();
  cleanup();
  window.history.replaceState({}, "", "/");
  restoreEnv();
});

/** 이벤트 호출을 `log` 에도 `gtag.<이벤트 이름>` 으로 쌓는 대역을 놓아요. */
function installRecordedProbe(log?: EventLog): Probe {
  resetAnalyticsForTest();
  const probe = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
  openProbes.push(probe);
  if (log) {
    const host = window as unknown as { gtag: (...args: unknown[]) => void };
    const inner = host.gtag;
    host.gtag = (...args: unknown[]) => {
      if (args[0] === "event") log.add(`gtag.${String(args[1])}`, args[2]);
      inner(...args);
    };
  }
  return probe;
}

/** 대역을 거두고 분석 상태를 비워요. 다음 화면을 새 대역으로 보려는 것이에요. */
function releaseProbe(probe: Probe): void {
  probe.restore();
  openProbes.splice(openProbes.indexOf(probe), 1);
  resetAnalyticsForTest();
}

function eventsNamed(probe: Probe, name: string) {
  return probe.calls.filter((call) => call.command === "event" && call.name === name);
}

/** GA4 기본 칸을 뺀 사용자 정의 매개변수예요. */
function userParams(call: { params?: Record<string, unknown> } | undefined): Record<string, unknown> {
  return Object.fromEntries(Object.entries(call?.params ?? {}).filter(([key]) => !GA4_DEFAULT_KEYS.includes(key)));
}

describe("앞 에픽 결과·결제 화면 이벤트", () => {
  it("TC-type-intro-pages-32-009 판정 기준이 쓰는 결과·결제 화면 이벤트가 앞 에픽 정의 그대로 나간다", async () => {
    // 머리: 대역이 직접 부른 이벤트를 잡는지, 유형 slug 짝에서 첫 유형 키 얻기
    const { TYPE_KEYS } = await loadAxes();
    expect(TYPE_KEYS, "TYPE_KEYS 개수").toHaveLength(TYPE_COUNT);
    expect(TYPE_SLUGS.ko, "한국어 slug 개수").toHaveLength(TYPE_COUNT);
    const typeKey = typeKeyForSlug(TYPE_SLUGS.ko[0] ?? "");
    expect(typeKey, "첫 slug 의 유형 키").not.toBeNull();
    const head = installRecordedProbe();
    trackEvent("home_view", { layout: "dashboard" });
    expect(eventsNamed(head, "home_view"), "머리: 대역이 직접 부른 home_view 수").toHaveLength(1);
    releaseProbe(head);

    // 결과 화면이에요. 마운트마다 result_view 가 유형 키와 type_changed 로 1건 나가요.
    window.history.replaceState({}, "", "/result/r-1");
    const resultProbe = installRecordedProbe();
    const seen = memoryTypeSeenStore({});
    const tracker = React.createElement(ResultViewTracker, { typeKey: typeKey as string, store: seen.store, now: NOW_2026_11_10 });
    const { unmount } = render(tracker);
    await flush();
    const resultViews = eventsNamed(resultProbe, "result_view");
    expect(resultViews, "결과 화면 result_view 수").toHaveLength(1);
    expect(Object.keys(userParams(resultViews[0])).sort(), "result_view 사용자 정의 매개변수 키").toEqual(["type_changed", "type_key"]);
    expect(userParams(resultViews[0]).type_key, "result_view 의 type_key").toBe(typeKey);
    const resultEvents = resultProbe.calls.filter((call) => call.command === "event");
    unmount();
    releaseProbe(resultProbe);

    // 결제 화면이에요. 열면 checkout_view, 동의 칸을 체크하고 결제 버튼을 누르면 결제창보다 앞서 purchase_button_click 이 나가요.
    const log = createEventLog();
    const checkoutProbe = installRecordedProbe(log);
    const opener = recordingOpener([PAID_RESULT], log);
    const root = await mountElement(
      () => mountFlow({ product: "luck-deep", subjectId: FIXTURE_SUBJECTS["luck-deep"][0], store: newStore(), opener, startCalls: newStartCalls() }),
      "결제 화면",
    );
    const checkoutViews = eventsNamed(checkoutProbe, "checkout_view");
    expect(checkoutViews, "결제 화면 checkout_view 수").toHaveLength(1);
    expect(userParams(checkoutViews[0]), "checkout_view 사용자 정의 매개변수").toEqual({ product: "luck-deep" });

    fireEvent.click(found(byKey(root, OTU_CONSENT_CHECKBOX), "결제 확인 칸"));
    fireEvent.click(found(byKey(root, OTU_PAY_BUTTON), "결제 버튼"));
    await waitFor(() => expect(opener.calls, "결제창 열기 수").toHaveLength(1));
    const clicks = eventsNamed(checkoutProbe, "purchase_button_click");
    expect(clicks, "purchase_button_click 수").toHaveLength(1);
    expect(userParams(clicks[0]), "purchase_button_click 사용자 정의 매개변수").toEqual({ product: "luck-deep" });
    expect(log.isBefore("gtag.purchase_button_click", "opener.open"), "purchase_button_click 이 결제창 열기보다 앞").toBe(true);

    // 세 이벤트 어디에도 유형 페이지 이벤트와 그 매개변수가 섞이지 않아요.
    const checkoutEvents = checkoutProbe.calls.filter((call) => call.command === "event");
    const mixed = JSON.stringify([...resultEvents, ...checkoutEvents]);
    for (const word of ["type_page_view", "type_cta_click", "cta_position"]) {
      expect(mixed.includes(word), `결과·결제 화면 이벤트 안의 ${word}`).toBe(false);
    }
  });
});
