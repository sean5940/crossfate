// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * epic-20261116-i2 인수 시험 환경 확인(jsdom). TC 가 아니라 이름 앞머리가 `env:` 다.
 * GA4 대역(`installGtagProbe`)이 이벤트를 잡는지, 결제 화면 시험 진입점 `checkoutPageElement` 와
 * 화면 관측기 `observeSubtypeScreen`·픽스처 `subtypeKindFixtures` 를 jsdom 에서 import 할 수 있는지,
 * 시험 D1 에 픽스처 결과를 넣을 수 있는지 본다. 모듈 대체 줄은 위젯 TC 파일과 같다.
 * 계획이 적은 `typePageUxKey` import 는 보지 않는다. 그 함수는 유형 페이지 구현 task 가 만든다(TC-005 본문이 본다).
 */

import { afterAll, describe, expect, it, vi } from "vitest";

import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest, trackEvent } from "@/lib/analytics/client";

import { seedFixtureResults } from "../../../integration_test/acceptance/epic-20261116-i2/support/fixture-results";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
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
vi.mock("@/test-support/judgment-regression", async () => (await import("./support/jsdom-support")).judgmentRegressionModuleForJsdom);

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

describe("epic-20261116-i2 시험 환경(jsdom)", () => {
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

  it("env: 결제 화면 시험 진입점 checkoutPageElement 를 import 할 수 있다", async () => {
    const { checkoutPageElement } = await import("@/test-support/epic-20261104");
    expect(typeof checkoutPageElement, "checkoutPageElement").toBe("function");
  });

  it("env: 화면 관측기 observeSubtypeScreen 과 픽스처 subtypeKindFixtures 를 import 할 수 있다", async () => {
    const { observeSubtypeScreen } = await import("@/test-support/subtype-screen");
    const { subtypeKindFixtures } = await import("@/test-support/subtype-sample");
    expect(typeof observeSubtypeScreen, "observeSubtypeScreen").toBe("function");
    expect(typeof subtypeKindFixtures, "subtypeKindFixtures").toBe("function");
  });

  it("env: jsdom 에서 시험 D1 에 픽스처 결과 F 를 넣을 수 있다", async () => {
    const { resetFixtureDb } = await import("@/test-support/epic-20261104/fixtures");
    const { fixtures, results } = await seedFixtureResults(resetFixtureDb());
    expect(results.length, "F 로 넣은 결과 수").toBe(fixtures.length);
    expect(results.length, "F 로 넣은 결과 수").toBeGreaterThan(0);
  });
});
