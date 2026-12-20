// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 결제 화면의 분석 이벤트 인수 테스트다. TC-epic-20261102-024·025 를 본다.
 *
 * 머리 단언(`assertHeadGa4`)은 각 시험 첫 줄에서 돈다. 영어 켬과 GA4 대역이 home_view 를 1건 받는지와
 * 문구 상수 = ADR 상수를 본다. 대역이 늘 0건을 내 부정 단언이 거짓 통과하는 일을 막으려는 것이다.
 * 결제 화면은 `mountFlow` 로 그린다. 대역 호출과 결제창 열기는 한 기록기에 차례로 쌓는다.
 * 동의 칸을 비운 시험과 서버 시작 거절 시험은 부정 단언만 있어서 checkout_view 1건을 양성 대조로 먼저 본다.
 */

import { cleanup, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { isLocaleEnabled } from "@/i18n/config";
import { resetAnalyticsForTest, trackEvent } from "@/lib/analytics/client";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";

import { FIXTURE_SUBJECTS } from "../../../integration_test/acceptance/open-to-unlock/support/fixtures";
import { GL_KEYS } from "../../../integration_test/acceptance/global-launch/support/keys";
import { installBrowserStubs, mountElement, removeBrowserStubs } from "../global-launch/support/b13-15-flow";
import {
  MEASUREMENT_ID,
  OTU_CONSENT_CHECKBOX,
  OTU_PAY_BUTTON,
  PAID_RESULT,
  byKey,
  createEventLog,
  epicKey,
  found,
  mountFlow,
  newStartCalls,
  newStore,
  recordingOpener,
  restoreEnv,
  stubEnglishEnv,
  type EventLog,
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
type Product = "luck-deep" | "match-deep";

const PRODUCTS: readonly Product[] = ["luck-deep", "match-deep"];
const openProbes: Probe[] = [];

beforeEach(() => {
  stubEnglishEnv();
  installBrowserStubs();
});
afterEach(() => {
  for (const probe of openProbes.splice(0)) probe.restore();
  resetAnalyticsForTest();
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

/** 이벤트 호출을 `log` 에도 `gtag.<이벤트 이름>` 으로 쌓는 대역을 놓는다. */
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

function eventsNamed(probe: Probe, name: string) {
  return probe.calls.filter((call) => call.command === "event" && call.name === name);
}

const GA4_DEFAULT_KEYS = ["page_location", "page_referrer", "page_title", "event_callback", "event_timeout", "transport_type"];

/** GA4 기본 칸을 뺀 사용자 정의 매개변수다. */
function userParams(call: { params?: Record<string, unknown> } | undefined): Record<string, unknown> {
  return Object.fromEntries(Object.entries(call?.params ?? {}).filter(([key]) => !GA4_DEFAULT_KEYS.includes(key)));
}

async function mountCheckout(product: Product, log?: EventLog, extra: { startCountry?: string } = {}) {
  const opener = recordingOpener([PAID_RESULT], log);
  const startCalls = newStartCalls();
  const root = await mountElement(
    () => mountFlow({ product, subjectId: FIXTURE_SUBJECTS[product][0], store: newStore(), opener, startCalls, ...extra }),
    "결제 화면",
  );
  return { root, opener, startCalls };
}

function checkConsent(root: ParentNode): void {
  fireEvent.click(found(byKey(root, OTU_CONSENT_CHECKBOX), "결제 확인 칸"));
}

function pressPay(root: ParentNode): void {
  fireEvent.click(found(byKey(root, OTU_PAY_BUTTON), "결제 버튼"));
}

/** 늦게 나가는 이벤트를 놓치지 않도록 짧게 기다린다. 0건 단언 앞에서 쓴다. */
async function settleTicks(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 100));
}

describe("TC-epic-20261102-024 결제 화면 보기 이벤트", () => {
  for (const product of PRODUCTS) {
    it(`TC-epic-20261102-024 ${product} 결제 화면을 열고 안내를 펼쳤다 접어도 checkout_view 가 그 상품 값으로 한 번만 나간다`, async () => {
      await assertHeadGa4();
      const probe = installRecordedProbe();

      const { root } = await mountCheckout(product);

      const views = eventsNamed(probe, "checkout_view");
      expect(views, "열었을 때 checkout_view 수").toHaveLength(1);
      expect(userParams(views[0]), "checkout_view 매개변수").toEqual({ product });
      const toggle = found(byKey(root, epicKey("04.notice_toggle")), "안내 펼침 단추");
      fireEvent.click(toggle);
      fireEvent.click(toggle);
      expect(eventsNamed(probe, "checkout_view"), "펼치고 접은 뒤 checkout_view 수").toHaveLength(1);
      expect(eventsNamed(probe, "purchase_button_click"), "purchase_button_click 수").toHaveLength(0);
      expect(
        probe.calls.filter((call) => call.command === "event" && call.name?.startsWith("home_")),
        "home_ 이벤트 수",
      ).toHaveLength(0);
    });
  }
});

describe("TC-epic-20261102-025 결제 버튼 누름 이벤트", () => {
  it("TC-epic-20261102-025 동의 칸을 비운 채 결제 버튼을 누르면 purchase_button_click 도 결제창 열기도 없다", async () => {
    await assertHeadGa4();

    for (const product of PRODUCTS) {
      cleanup();
      resetAnalyticsForTest();
      const log = createEventLog();
      const probe = installRecordedProbe(log);
      const { root, opener } = await mountCheckout(product, log);
      expect(eventsNamed(probe, "checkout_view"), `${product} 양성 대조: 열었을 때 checkout_view 수`).toHaveLength(1);

      pressPay(root);
      await settleTicks();

      expect(eventsNamed(probe, "purchase_button_click"), `${product} 비운 채 누른 뒤 purchase_button_click 수`).toHaveLength(0);
      expect(opener.calls, `${product} 비운 채 누른 뒤 결제창 열기 수`).toHaveLength(0);
    }
  });

  it("TC-epic-20261102-025 동의 칸을 체크하고 결제 버튼을 누르면 purchase_button_click 이 결제창 열기보다 먼저 한 번 나간다", async () => {
    await assertHeadGa4();

    for (const product of PRODUCTS) {
      cleanup();
      resetAnalyticsForTest();
      const log = createEventLog();
      const probe = installRecordedProbe(log);
      const { root, opener } = await mountCheckout(product, log);

      checkConsent(root);
      pressPay(root);
      await waitFor(() => expect(opener.calls, `${product} 체크 뒤 결제창 열기 수`).toHaveLength(1));

      const clicks = eventsNamed(probe, "purchase_button_click");
      expect(clicks, `${product} 체크 뒤 purchase_button_click 수`).toHaveLength(1);
      expect(userParams(clicks[0]), `${product} purchase_button_click 매개변수`).toEqual({ product });
      expect(log.isBefore("gtag.purchase_button_click", "opener.open"), `${product} purchase_button_click 이 결제창 열기보다 앞`).toBe(true);
    }
  });

  it("TC-epic-20261102-025 서버가 결제 시작을 거절하면 purchase_button_click 도 결제창 열기도 없다", async () => {
    await assertHeadGa4();

    for (const product of PRODUCTS) {
      cleanup();
      resetAnalyticsForTest();
      const log = createEventLog();
      const probe = installRecordedProbe(log);
      const { root, opener, startCalls } = await mountCheckout(product, log, { startCountry: "GB" });
      expect(eventsNamed(probe, "checkout_view"), `${product} 양성 대조: 열었을 때 checkout_view 수`).toHaveLength(1);

      checkConsent(root);
      pressPay(root);
      await waitFor(() => expect(startCalls.count, `${product} 결제 시작 요청 수`).toBe(1));
      await waitFor(() => expect(byKey(root, GL_KEYS["04.eu_unavailable_notice"]), `${product} 결제 불가 안내`).not.toBeNull());
      await settleTicks();

      expect(eventsNamed(probe, "purchase_button_click"), `${product} 거절된 뒤 purchase_button_click 수`).toHaveLength(0);
      expect(opener.calls, `${product} 거절된 뒤 결제창 열기 수`).toHaveLength(0);
    }
  });
});
