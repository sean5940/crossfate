// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * epic-20261115 인수 시험 환경 확인(jsdom). TC 가 아니라 이름 앞머리가 `env:` 다.
 * GA4 대역(`installGtagProbe`)이 이벤트를 잡는지와 결제 화면 시험 진입점(`checkoutFlowScreenElement`·`checkoutPageElement`)을 jsdom 에서 import 할 수 있는지 본다.
 * 모듈 대체 줄은 `events.test.tsx` 와 같다.
 */

import { afterAll, describe, expect, it, vi } from "vitest";

import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest, trackEvent } from "@/lib/analytics/client";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261104/support/jsdom-sqlite")).sqliteD1ModuleForJsdom);
vi.mock("@/test-support/legacy-results", async () => (await import("./support/jsdom-legacy-results")).legacyResultsModuleForJsdom);

vi.setConfig({ testTimeout: 120_000 });

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

describe("epic-20261115 시험 환경(jsdom)", () => {
  it("env: installGtagProbe 대역이 result_section_view 한 건을 잡는다", () => {
    resetAnalyticsForTest();
    const probe = installGtagProbe({ consent: "granted", measurementId: "G-TEST1234", callbackDelayMs: 0 });
    try {
      trackEvent("result_section_view", { section: "timing" });
      expect(probe.calls.filter((call) => call.command === "event"), "잡힌 이벤트").toHaveLength(1);
    } finally {
      probe.restore();
      resetAnalyticsForTest();
    }
  });

  it("env: 결제 화면 시험 진입점 checkoutFlowScreenElement 와 checkoutPageElement 를 import 할 수 있다", async () => {
    const { checkoutFlowScreenElement } = await import("@/components/global-launch/__tests__/sale-screens");
    const { checkoutPageElement } = await import("@/test-support/epic-20261104");
    expect(typeof checkoutFlowScreenElement, "checkoutFlowScreenElement").toBe("function");
    expect(typeof checkoutPageElement, "checkoutPageElement").toBe("function");
  });
});
