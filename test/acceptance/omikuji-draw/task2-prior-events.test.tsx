// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 판정 기준이 쓰는 결제 화면 이벤트가 앞 에픽 정의 그대로 나가는지 보는 회귀 인수 테스트(TC-omikuji-draw-015).
 * 이 에픽은 결제 화면을 바꾸지 않으므로 쓰자마자 통과해야 한다(테스트 계획 `baseline: green`).
 *
 * 결제 화면은 epic-20261102 의 TC-epic-20261102-024·025 와 같은 `mountFlow`(luck-deep, 결제창 응답은 paid)로 그린다.
 * 이벤트 대역이 직접 부른 이벤트를 잡는지는 머리에서 먼저 확인한다(대역이 늘 0건을 내 부정 단언이 거짓 통과하는 일을 막는다).
 */

import { cleanup, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { trackEvent } from "@/lib/analytics/client";

import { createEventLog, mountFlow, newStartCalls, newStore, PAID_RESULT, recordingOpener } from "../../../integration_test/acceptance/epic-20261102/support/checkout-flow";
import { byKey, OTU_CONSENT_CHECKBOX, OTU_PAY_BUTTON } from "../../../integration_test/acceptance/epic-20261102/support/keys";
import { restoreEnv, stubGlobalLaunchEnv } from "../../../integration_test/acceptance/global-launch/support/switch";
import { found } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { FIXTURE_SUBJECTS } from "../../../integration_test/acceptance/open-to-unlock/support/fixtures";
import { installBrowserStubs, mountElement, removeBrowserStubs } from "../global-launch/support/b13-15-flow";
import { installGa4, resetOmikujiWorld, userParams } from "./support/render";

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

/** 판정 기준이 읽는 두 이벤트에 이 에픽의 뽑기 이벤트 매개변수가 섞이면 안 된다. */
const OMIKUJI_PARAM_KEYS = ["grade", "draw_index", "visit", "method"] as const;

beforeEach(() => {
  stubGlobalLaunchEnv();
  installBrowserStubs();
});

afterEach(() => {
  resetOmikujiWorld();
  removeBrowserStubs();
  cleanup();
  window.history.replaceState({}, "", "/");
  restoreEnv();
});

describe("앞 에픽 결제 화면 이벤트", () => {
  it("TC-omikuji-draw-015 판정 기준이 쓰는 결제 화면 이벤트가 앞 에픽 정의 그대로 나간다", async () => {
    // 머리: 대역이 직접 부른 이벤트를 잡는지
    const head = installGa4();
    trackEvent("home_view", { layout: "dashboard" });
    expect(head.eventsNamed("home_view"), "머리: 대역이 직접 부른 home_view 수").toHaveLength(1);
    head.restore();

    // 결제 화면을 연다. 열면 checkout_view 가 나가고 동의 칸을 체크한 뒤 결제 버튼을 누르면 결제창보다 앞서 purchase_button_click 이 나간다.
    const log = createEventLog();
    const ga4 = installGa4(log);
    const opener = recordingOpener([PAID_RESULT], log);
    const root = await mountElement(
      () => mountFlow({ product: "luck-deep", subjectId: FIXTURE_SUBJECTS["luck-deep"][0], store: newStore(), opener, startCalls: newStartCalls() }),
      "결제 화면",
    );

    const checkoutViews = ga4.eventsNamed("checkout_view");
    expect(checkoutViews, "결제 화면 checkout_view 수").toHaveLength(1);
    expect(userParams(checkoutViews[0]), "checkout_view 사용자 정의 매개변수").toEqual({ product: "luck-deep" });

    fireEvent.click(found(byKey(root, OTU_CONSENT_CHECKBOX), "결제 확인 칸"));
    fireEvent.click(found(byKey(root, OTU_PAY_BUTTON), "결제 버튼"));
    await waitFor(() => expect(opener.calls, "결제창 열기 수").toHaveLength(1));

    const clicks = ga4.eventsNamed("purchase_button_click");
    expect(clicks, "purchase_button_click 수").toHaveLength(1);
    expect(userParams(clicks[0]), "purchase_button_click 사용자 정의 매개변수").toEqual({ product: "luck-deep" });
    expect(log.isBefore("gtag.purchase_button_click", "opener.open"), "purchase_button_click 이 결제창 열기보다 앞").toBe(true);

    // 두 이벤트 어디에도 뽑기 이벤트 매개변수가 섞이지 않는다.
    for (const call of [...checkoutViews, ...clicks]) {
      const keys = Object.keys(userParams(call));
      for (const key of OMIKUJI_PARAM_KEYS) expect(keys, `${call.name} 의 사용자 정의 매개변수 키`).not.toContain(key);
    }
  });
});
