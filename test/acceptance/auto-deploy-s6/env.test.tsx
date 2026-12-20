// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * auto-deploy-s6 인수 테스트(jsdom 환경)가 기대는 시험 환경과 도우미가 이 저장소에서 서는지만 본다.
 * TC 단언은 넣지 않는다. TC 단언은 `task3-checkout.test.tsx` 에 있다.
 * 보는 것: TC-013 이 쓰는 앞 증분 도우미(동의 문맥 렌더·GA4 대역·분석 초기화·결제 화면 진입점)가 import 되고 서는지.
 * 화면 내용에 기대는 단언은 두지 않는다. 구현이 채워진 뒤에도 같은 시험이 통과한다.
 */

import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { installGtagProbe, renderWithConsent, resetAnalyticsForTest } from "../omikuji-draw/support/render";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw/support/router")).navigationModule,
}));
vi.mock("@/node_modules/next/font/google/index.js", async () => (await import("../omikuji-draw/support/render")).nextFontGoogleModule);
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}), unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/global-launch/support/render")).nextServerConnection,
}));

vi.setConfig({ testTimeout: 120_000 });

afterEach(() => {
  resetAnalyticsForTest();
  cleanup();
});

describe("env: 앞 증분 도우미 import", () => {
  it("env: 동의 문맥 렌더·GA4 대역·분석 초기화·결제 화면 진입점을 import 할 수 있다", async () => {
    const { checkoutFlowScreenElement } = await import("@/components/global-launch/__tests__/sale-screens");

    expect(typeof renderWithConsent).toBe("function");
    expect(typeof installGtagProbe).toBe("function");
    expect(typeof resetAnalyticsForTest).toBe("function");
    expect(typeof checkoutFlowScreenElement).toBe("function");
  });

  it("env: 동의 문맥으로 링크를 그리면 그 링크가 문서에 있다", () => {
    const { container } = renderWithConsent(React.createElement("a", { href: "/birth" }, "생년월일 입력"), { locale: "ko", initialConsent: "granted" });

    expect(container.querySelector("a")?.getAttribute("href")).toBe("/birth");
  });
});
