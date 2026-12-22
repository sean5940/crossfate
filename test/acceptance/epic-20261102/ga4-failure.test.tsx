// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * GA4 가 막혔을 때 카드 이동과 결제창 열기가 이어지는지 보는 인수 테스트다. TC-epic-20261102-027 을 본다.
 *
 * 경우는 셋이다. (가) window.gtag 가 없다. (나) 콜백을 부르지 않는 차단. (다) 부를 때마다 던지는 gtag.
 * 타이머 대역은 (나)만 쓴다. 그 시험은 waitFor 를 쓰지 않고 `vi.advanceTimersByTimeAsync` 로 시간을 옮긴다.
 * 잡히지 않은 오류는 window 의 error·unhandledrejection 리스너와 console.error 호출로 센다.
 * 머리 단언(`assertHeadGa4`)은 각 시험 첫 줄에서 돈다. 타이머 대역을 켜기 전이다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HomeDashboard } from "@/components/home/HomeDashboard";
import { homeCardHref } from "@/components/home/home-cards";
import { getHomeMessages } from "@/components/home/messages";
import { isLocaleEnabled } from "@/i18n/config";
import { ANALYTICS_HANDOFF_TIMEOUT_MS, resetAnalyticsForTest, trackEvent } from "@/lib/analytics/client";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";

import { FIXTURE_SUBJECTS } from "../../../integration_test/acceptance/open-to-unlock/support/fixtures";
import { installBrowserStubs, mountElement, removeBrowserStubs } from "../global-launch/support/b13-15-flow";
import {
  MEASUREMENT_ID,
  OTU_CONSENT_CHECKBOX,
  OTU_PAY_BUTTON,
  PAID_RESULT,
  React,
  byKey,
  epicKey,
  found,
  installLocationRecorder,
  mountFlow,
  newStartCalls,
  newStore,
  recordingOpener,
  resetLocationRecorder,
  restoreEnv,
  stubEnglishEnv,
} from "./support/shared";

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
const uncaught: string[] = [];
let consoleErrors: ReturnType<typeof vi.spyOn> | null = null;

const onError = (event: ErrorEvent) => {
  uncaught.push(`error: ${event.message}`);
  event.preventDefault();
};
const onRejection = (event: Event) => {
  uncaught.push(`unhandledrejection: ${String((event as PromiseRejectionEvent).reason)}`);
};

beforeEach(() => {
  stubEnglishEnv();
  installBrowserStubs();
  uncaught.length = 0;
  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);
  consoleErrors = vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => {
  window.removeEventListener("error", onError);
  window.removeEventListener("unhandledrejection", onRejection);
  consoleErrors?.mockRestore();
  vi.useRealTimers();
  for (const probe of openProbes.splice(0)) probe.restore();
  resetAnalyticsForTest();
  resetLocationRecorder();
  removeBrowserStubs();
  cleanup();
  restoreEnv();
});

/** 머리 단언이다. 대역이 home_view 를 받는지 본다. 이 파일은 문구 상수를 기대값으로 쓰지 않아 문구 대조는 하지 않는다. */
async function assertHeadGa4(): Promise<void> {
  expect(isLocaleEnabled("en"), "머리: 영어가 켜졌다").toBe(true);
  resetAnalyticsForTest();
  const probe = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
  try {
    trackEvent("home_view", { layout: "dashboard" });
    expect(probe.calls.filter((call) => call.command === "event" && call.name === "home_view"), "머리: home_view 이벤트 수").toHaveLength(1);
  } finally {
    probe.restore();
    resetAnalyticsForTest();
  }
}

type Blocking = "missing" | "never-calls-back" | "throws";

/** 경우에 맞는 GA4 대역을 놓는다. */
function installBlocking(kind: Blocking): void {
  resetAnalyticsForTest();
  if (kind === "missing") {
    const probe = installGtagProbe({ consent: "granted", measurementId: null });
    delete (window as unknown as { gtag?: unknown }).gtag;
    openProbes.push(probe);
    return;
  }
  const probe = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: kind === "never-calls-back" ? null : 0 });
  openProbes.push(probe);
  if (kind === "throws") {
    (window as unknown as { gtag: () => void }).gtag = () => {
      throw new Error("gtag blocked");
    };
  }
}

function countUncaught(): number {
  return uncaught.length + (consoleErrors?.mock.calls.length ?? 0);
}

function renderDashboard() {
  return render(React.createElement(HomeDashboard, { locale: "ko", messages: getHomeMessages("ko"), readingCount: 1235 })).container;
}

function pressGroupCard(root: ParentNode): void {
  fireEvent.click(found(byKey(root, epicKey("01.card_group")), "그룹 운세 카드"));
}

async function mountPaidCheckout() {
  const opener = recordingOpener([PAID_RESULT]);
  const root = await mountElement(
    () => mountFlow({ product: "luck-deep", subjectId: FIXTURE_SUBJECTS["luck-deep"][0], store: newStore(), opener, startCalls: newStartCalls() }),
    "결제 화면",
  );
  return { root, opener };
}

function pressPayWithConsent(root: ParentNode): void {
  fireEvent.click(found(byKey(root, OTU_CONSENT_CHECKBOX), "결제 확인 칸"));
  fireEvent.click(found(byKey(root, OTU_PAY_BUTTON), "결제 버튼"));
}

describe("TC-epic-20261102-027 GA4 가 막힌 경우", () => {
  it("TC-epic-20261102-027 측정 아이디가 없어 gtag 가 없으면 카드 이동과 결제창 열기가 바로 이어진다", async () => {
    await assertHeadGa4();
    installBlocking("missing");
    const recorder = installLocationRecorder();

    pressGroupCard(renderDashboard());

    expect(recorder.assign, "그룹 카드를 누른 뒤 location.assign 인자").toEqual([homeCardHref("group", "ko")]);
    cleanup();
    const { root, opener } = await mountPaidCheckout();
    pressPayWithConsent(root);
    await waitFor(() => expect(opener.calls, "결제창 열기 수").toHaveLength(1));
    expect(recorder.assign, "시간을 옮기지 않은 뒤 location.assign 횟수").toHaveLength(1);
    expect(countUncaught(), "잡히지 않은 오류 수").toBe(0);
  });

  it("TC-epic-20261102-027 GA4 요청이 콜백 없이 막히면 300ms 가 지나서야 카드 이동과 결제창 열기가 한 번씩 이어진다", async () => {
    await assertHeadGa4();
    installBlocking("never-calls-back");
    const recorder = installLocationRecorder();
    vi.useFakeTimers();

    pressGroupCard(renderDashboard());
    await vi.advanceTimersByTimeAsync(0);
    expect(recorder.assign, "시간을 옮기기 전 location.assign 횟수").toHaveLength(0);
    await vi.advanceTimersByTimeAsync(ANALYTICS_HANDOFF_TIMEOUT_MS);
    expect(recorder.assign, "300ms 뒤 location.assign 인자").toEqual([homeCardHref("group", "ko")]);
    await vi.advanceTimersByTimeAsync(5 * ANALYTICS_HANDOFF_TIMEOUT_MS);
    expect(recorder.assign, "더 옮긴 뒤 location.assign 횟수").toHaveLength(1);

    cleanup();
    const { root, opener } = await mountPaidCheckout();
    pressPayWithConsent(root);
    await vi.advanceTimersByTimeAsync(0);
    expect(opener.calls, "시간을 옮기기 전 결제창 열기 수").toHaveLength(0);
    await vi.advanceTimersByTimeAsync(ANALYTICS_HANDOFF_TIMEOUT_MS);
    expect(opener.calls, "300ms 뒤 결제창 열기 수").toHaveLength(1);
    await vi.advanceTimersByTimeAsync(5 * ANALYTICS_HANDOFF_TIMEOUT_MS);
    expect(opener.calls, "더 옮긴 뒤 결제창 열기 수").toHaveLength(1);
    expect(countUncaught(), "잡히지 않은 오류 수").toBe(0);
  });

  it("TC-epic-20261102-027 gtag 가 부를 때마다 던져도 카드 이동과 결제창 열기가 바로 이어진다", async () => {
    await assertHeadGa4();
    installBlocking("throws");
    const recorder = installLocationRecorder();

    pressGroupCard(renderDashboard());

    expect(recorder.assign, "그룹 카드를 누른 뒤 location.assign 인자").toEqual([homeCardHref("group", "ko")]);
    cleanup();
    const { root, opener } = await mountPaidCheckout();
    pressPayWithConsent(root);
    await waitFor(() => expect(opener.calls, "결제창 열기 수").toHaveLength(1));
    expect(recorder.assign, "location.assign 횟수").toHaveLength(1);
    expect(countUncaught(), "잡히지 않은 오류 수").toBe(0);
  });
});
