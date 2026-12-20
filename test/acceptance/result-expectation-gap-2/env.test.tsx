// @vitest-environment jsdom
/**
 * 테스트 실행 환경 확인(테스트 계획 4절, plan-qa-05). 이 에픽 TC 가 쓰는 심볼과 시험 도움을 불러올 수 있는지만 본다.
 * 다른 task 가 채울 값(순서·두 단 값·서비스 이름 줄 요소)은 견주지 않는다.
 */
import { describe, expect, it, vi } from "vitest";

vi.setConfig({ testTimeout: 120_000 });
// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
// jsdom 에서는 import.meta.url 이 file 꼴이 아니라 시험 DB 이관 경로를 못 푼다. TC-007 과 같은 대체를 건다.
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261104/support/jsdom-sqlite")).sqliteD1ModuleForJsdom);

describe("env: result-expectation-gap-2 jsdom", () => {
  it("env: server-only 대체가 서고 jsdom 문서가 있다", async () => {
    // 루트에서는 맨 이름 `server-only` 가 풀리지 않아 apps/web 의 실제 경로로 대체를 확인한다.
    const mocked = await import("@/node_modules/server-only/index.js");
    expect(typeof mocked, "server-only 대체").toBe("object");
    expect(typeof document.createElement, "jsdom document").toBe("function");
  });

  it("env: ADR-0054 6절 심볼과 시험 도움을 불러온다", async () => {
    const keys = await import("@/components/result-layout/ux-key-2");
    const layout = await import("@/components/result-layout/layout");
    const messages = await import("@/components/result-layout/messages");
    const frame = await import("@/components/result-layout/ResultPageFrame");
    const line = await import("@/components/result-layout/ResultServiceNameLine");
    const assemble = await import("@/server/result-view/assemble");
    const chunks = await import("@/test-support/folded-out-chunks");
    const golden = await import("@/test-support/paid-slot-golden");
    const probe = await import("@/lib/analytics/__tests__/gtag-probe");
    const checkout = await import("@/test-support/epic-20261104/checkout");
    const screens = await import("@/test-support/epic-20261104/screens");
    const fixtures = await import("@/test-support/epic-20261104/fixtures");

    const kinds = {
      RESULT_LAYOUT_UX_KEY: typeof keys.RESULT_LAYOUT_UX_KEY,
      RESULT_SERVICE_NAME_LINE_UX_KEY: typeof keys.RESULT_SERVICE_NAME_LINE_UX_KEY,
      LOADING_SERVICE_NAME_LINE_UX_KEY: typeof keys.LOADING_SERVICE_NAME_LINE_UX_KEY,
      resultBodyLayout: typeof layout.resultBodyLayout,
      resultBodyGridRows: typeof layout.resultBodyGridRows,
      paidSlotStateOf: typeof layout.paidSlotStateOf,
      getResultServiceName: typeof messages.getResultServiceName,
      ResultPageFrame: typeof frame.ResultPageFrame,
      ResultServiceNameLine: typeof line.ResultServiceNameLine,
      RESULT_BODY_CHILD_ORDER: Array.isArray(assemble.RESULT_BODY_CHILD_ORDER) ? "array" : typeof assemble.RESULT_BODY_CHILD_ORDER,
      countFoldedOutChunks: typeof chunks.countFoldedOutChunks,
      readPaidSlotGolden: typeof golden.readPaidSlotGolden,
      normalizePaidSlotMarkup: typeof golden.normalizePaidSlotMarkup,
      paidSlotInnerMarkup: typeof golden.paidSlotInnerMarkup,
      installGtagProbe: typeof probe.installGtagProbe,
      checkoutPageElement: typeof checkout.checkoutPageElement,
      streamRouteForTest: typeof screens.streamRouteForTest,
      seedPurchaseForTest: typeof fixtures.seedPurchaseForTest,
    };
    expect(kinds).toEqual({
      RESULT_LAYOUT_UX_KEY: "string",
      RESULT_SERVICE_NAME_LINE_UX_KEY: "string",
      LOADING_SERVICE_NAME_LINE_UX_KEY: "string",
      resultBodyLayout: "function",
      resultBodyGridRows: "function",
      paidSlotStateOf: "function",
      getResultServiceName: "function",
      ResultPageFrame: "function",
      ResultServiceNameLine: "function",
      RESULT_BODY_CHILD_ORDER: "array",
      countFoldedOutChunks: "function",
      readPaidSlotGolden: "function",
      normalizePaidSlotMarkup: "function",
      paidSlotInnerMarkup: "function",
      installGtagProbe: "function",
      checkoutPageElement: "function",
      streamRouteForTest: "function",
      seedPurchaseForTest: "function",
    });
  });
});
