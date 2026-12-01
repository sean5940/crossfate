// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * auto-deploy-s6-i2-redo 인수 테스트(jsdom 환경)가 기대는 도우미가 이 저장소에서 import 되는지만 본다.
 * TC 단언은 넣지 않는다. TC 단언은 `checkout.test.tsx` 에 있다. 화면 내용에 기대는 단언도 두지 않는다.
 */

import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../omikuji-draw-i3/support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../omikuji-draw-i3/support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}), unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/global-launch/support/render")).nextServerConnection,
}));

vi.setConfig({ testTimeout: 120_000 });

describe("env: 결제 화면 시험 도우미", () => {
  it("env: TC-015 가 쓰는 결제 화면 진입점·GA4 대역·구매 버튼 키를 import 할 수 있다", async () => {
    const flow = await import("../../../integration_test/acceptance/epic-20261102/support/checkout-flow");
    const ga4 = await import("../omikuji-draw-i3/support/ga4");
    const smoke = await import("@/scripts/release/preview-smoke");

    expect(typeof flow.mountFlow).toBe("function");
    expect(typeof flow.recordingOpener).toBe("function");
    expect(typeof ga4.installGa4).toBe("function");
    expect(typeof smoke.CHECKOUT_PURCHASE_BUTTON_KEY).toBe("string");
  });
});
