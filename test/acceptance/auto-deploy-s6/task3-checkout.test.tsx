// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 결제 화면 회귀 인수 테스트(TC-auto-deploy-s6-013, oracle: widget, baseline: green).
 * 이 에픽은 결제 화면과 GA4 이벤트를 바꾸지 않는다. 미리보기 스모크가 찾는 구매 버튼이 지금도 그려지고
 * 참고 지표가 읽는 `checkout_view`·`purchase_button_click` 이 앞 에픽 정의 그대로 나가는지만 본다.
 * 결제 화면 진입점과 GA4 대역, 모듈 대체는 앞 증분 시험(omikuji-draw-i3 의 TC-013)과 같은 것을 옮겨 쓴다.
 * 머리 단언은 TASK-0a 가 채운 `CHECKOUT_PURCHASE_BUTTON_KEY` 만 견준다.
 */

import { cleanup, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { trackEvent } from "@/lib/analytics/client";
import { CHECKOUT_PURCHASE_BUTTON_KEY } from "@/scripts/release/preview-smoke";

import { createEventLog, mountFlow, newStartCalls, newStore, PAID_RESULT, recordingOpener } from "../../../integration_test/acceptance/epic-20261102/support/checkout-flow";
import { clearAllCookies, freshDocument, resetAnalyticsDoubles } from "../../../integration_test/acceptance/epic-20261102/support/ga4-count";
import { byKey, OTU_CONSENT_CHECKBOX, OTU_PAY_BUTTON } from "../../../integration_test/acceptance/epic-20261102/support/keys";
import { restoreEnv, stubGlobalLaunchEnv } from "../../../integration_test/acceptance/global-launch/support/switch";
import { found } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { FIXTURE_SUBJECTS } from "../../../integration_test/acceptance/open-to-unlock/support/fixtures";
import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import { installBrowserStubs, mountElement, removeBrowserStubs } from "../global-launch/support/b13-15-flow";
import { installGa4, resetGa4, userParams } from "../omikuji-draw-i3/support/ga4";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../omikuji-draw-i3/support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../omikuji-draw-i3/support/modules")).nextFontModule);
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

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

beforeEach(() => {
  installResizeObserverStub();
  stubGlobalLaunchEnv();
  installBrowserStubs();
});

afterEach(() => {
  cleanup();
  resetGa4();
  freshDocument();
  resetAnalyticsDoubles();
  clearAllCookies();
  resetResizeObserverStub();
  removeBrowserStubs();
  restoreEnv();
  vi.useRealTimers();
  window.history.replaceState({}, "", "/");
});

describe("TC-auto-deploy-s6-013 결제 화면 구매 버튼과 GA4 이벤트가 앞 에픽 그대로다 (baseline: green)", () => {
  it("TC-auto-deploy-s6-013 결제 화면에 구매 버튼이 하나 그려지고 checkout_view 와 purchase_button_click 이 앞 에픽 정의 그대로 나간다", async () => {
    expect(typeof CHECKOUT_PURCHASE_BUTTON_KEY, "머리: 구매 버튼 키").toBe("string");
    expect(CHECKOUT_PURCHASE_BUTTON_KEY, "머리: 구매 버튼 키가 빈 글이 아니다").not.toBe("");

    // 머리: 대역이 직접 부른 이벤트를 잡는지
    const head = installGa4();
    trackEvent("home_view", { layout: "dashboard" });
    expect(head.eventsNamed("home_view"), "머리: 대역이 직접 부른 home_view 수").toHaveLength(1);
    head.restore();

    const log = createEventLog();
    const ga4 = installGa4(log);
    const opener = recordingOpener([PAID_RESULT], log);
    const root = await mountElement(
      () => mountFlow({ product: "luck-deep", subjectId: FIXTURE_SUBJECTS["luck-deep"][0], store: newStore(), opener, startCalls: newStartCalls() }),
      "결제 화면",
    );

    const buttons = Array.from(root.querySelectorAll("[data-ux-key]")).filter((element) => element.getAttribute("data-ux-key") === CHECKOUT_PURCHASE_BUTTON_KEY);
    expect(buttons, "스모크 드라이버가 찾는 구매 버튼 요소 수").toHaveLength(1);
    expect(buttons[0]?.hasAttribute("hidden"), "구매 버튼이 숨겨져 있지 않다").toBe(false);

    const checkoutViews = ga4.eventsNamed("checkout_view");
    expect(checkoutViews, "checkout_view 수").toHaveLength(1);
    expect(userParams(checkoutViews[0]), "checkout_view 사용자 정의 매개변수").toEqual({ product: "luck-deep" });

    fireEvent.click(found(byKey(root, OTU_CONSENT_CHECKBOX), "결제 확인 칸"));
    fireEvent.click(found(byKey(root, OTU_PAY_BUTTON), "결제 버튼"));
    await waitFor(() => expect(opener.calls, "결제창 열기 수").toHaveLength(1));

    const clicks = ga4.eventsNamed("purchase_button_click");
    expect(clicks, "purchase_button_click 수").toHaveLength(1);
    expect(userParams(clicks[0]), "purchase_button_click 사용자 정의 매개변수").toEqual({ product: "luck-deep" });
    expect(log.isBefore("gtag.purchase_button_click", "opener.open"), "purchase_button_click 이 결제창 열기보다 앞").toBe(true);
    for (const call of [...checkoutViews, ...clicks]) {
      const text = `${call.name} ${JSON.stringify(userParams(call))}`;
      expect(text, `${call.name} 이름과 매개변수에 배포 기록 글자가 없다`).not.toMatch(/release|migration/);
    }
  });
});
