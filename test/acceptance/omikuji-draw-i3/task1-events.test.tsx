// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 공유 페이지 보기 이벤트와 결제 화면 이벤트 인수 테스트(TC-omikuji-draw-i3-011·013, oracle: widget).
 * 011 은 공유 페이지가 omikuji_shared_view 를 그 단계로 보내는지 본다.
 * 013 은 판정 기준이 쓰는 결제 화면 이벤트가 앞 에픽 정의 그대로인지 본다.
 * 둘 다 지금 동작이 그대로인지 보는 TC 라 쓰자마자 통과한다(baseline: green).
 * 머리 단언은 TASK-0a 가 채운 `ANALYTICS_EVENT_PARAMS.omikuji_shared_view` 만 견준다.
 * 이벤트 대역이 직접 부른 이벤트를 잡는지는 각 TC 가 먼저 확인해 부정 단언이 늘 0건으로 거짓 통과하는 일을 막는다.
 * widget TC 는 `db: 'memory'` 를 쓰고 `sqliteD1()` 을 jsdom 에 들이지 않는다.
 * 두 TC 가 같은 파일에서 같은 모듈 대체 아래 돈다. 모듈 대체 열은 결제 화면(013)이 앞 에픽 시험 하네스의 대체를 쓰는 데서 온다.
 */

import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import NotFound from "@/app/[locale]/omikuji/s/[shareId]/not-found";
import { renderOmikujiSharedPage } from "@/app/[locale]/omikuji/s/[shareId]/page";
import { trackEvent } from "@/lib/analytics/client";
import { ANALYTICS_EVENT_PARAMS } from "@/lib/analytics/events";

import { createEventLog, mountFlow, newStartCalls, newStore, PAID_RESULT, recordingOpener } from "../../../integration_test/acceptance/epic-20261102/support/checkout-flow";
import { clearAllCookies, freshDocument, ga4Total, installRequestCounters, resetAnalyticsDoubles, viewEventCount } from "../../../integration_test/acceptance/epic-20261102/support/ga4-count";
import { byKey, OTU_CONSENT_CHECKBOX, OTU_PAY_BUTTON } from "../../../integration_test/acceptance/epic-20261102/support/keys";
import { restoreEnv, stubGlobalLaunchEnv } from "../../../integration_test/acceptance/global-launch/support/switch";
import { found } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { FIXTURE_SUBJECTS } from "../../../integration_test/acceptance/open-to-unlock/support/fixtures";
import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import { installBrowserStubs, mountElement, removeBrowserStubs } from "../global-launch/support/b13-15-flow";

import { DAY0, TOKEN_A } from "./support/constants";
import { installGa4, renderWithConsent, resetGa4, userParams } from "./support/ga4";
import { expectOk, pd } from "./support/helpers";
import { disposeWorlds, makeWorld, seed, sid, type OmikujiTestWorld } from "./support/world";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
// 013 의 결제 화면이 앞 에픽 시험 하네스(page-env)의 대체를 쓰므로 이 파일은 `next/headers`·`next/navigation` 을 그쪽으로 맞춘다.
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
});

afterEach(() => {
  cleanup();
  resetGa4();
  freshDocument();
  resetAnalyticsDoubles();
  clearAllCookies();
  resetResizeObserverStub();
  disposeWorlds();
  vi.useRealTimers();
  window.history.replaceState({}, "", "/");
});

/** 효과와 이어진 비동기 갱신이 끝나도록 잠시 기다린다. */
async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 30));
  });
}

/** 공유 페이지 진입점이 낸 요소다. 던지면 단언 실패로 멈춘다. */
async function sharedElement(world: OmikujiTestWorld, shareId: string) {
  return expectOk(() => renderOmikujiSharedPage({ locale: "ko", shareId }, pd(world, null)), "공유 페이지 진입점");
}

/** 소운 기록 하나를 시드하고 공유 ID 를 붙인다(테스트 계획 TC-011 전제). */
async function seedShared(world: OmikujiTestWorld) {
  const rs = await seed(world, { grade: "soun", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
  const ss = await sid(world, rs);
  return { rs, ss };
}

/** 머리: 공유 보기 이벤트의 허용 매개변수가 grade 하나다(TASK-0a 가 채운 값). */
function expectSharedViewParams(): void {
  expect(ANALYTICS_EVENT_PARAMS.omikuji_shared_view, "omikuji_shared_view 매개변수 이름").toEqual(["grade"]);
}

describe("TC-omikuji-draw-i3-011 공유 페이지 보기 이벤트", () => {
  it("TC-omikuji-draw-i3-011 동의한 방문이 공유 페이지를 열면 omikuji_shared_view 가 그 단계만 담아 1건 나가고 식별 값은 실리지 않는다", async () => {
    expectSharedViewParams();
    const world = makeWorld("memory");
    const { rs, ss } = await seedShared(world);
    const ga4 = installGa4();

    render(await sharedElement(world, ss));
    await flush();

    const views = ga4.eventsNamed("omikuji_shared_view");
    expect(views, "omikuji_shared_view 수").toHaveLength(1);
    expect(userParams(views[0]), "사용자 정의 매개변수").toEqual({ grade: "soun" });
    for (const value of [ss, TOKEN_A, rs.drawId]) expect(JSON.stringify(userParams(views[0])), `매개변수에 새면 안 되는 값 ${value.slice(0, 8)}`).not.toContain(value);
  });

  it("TC-omikuji-draw-i3-011 공유 페이지를 지우고 다시 열면 omikuji_shared_view 가 1건 더 나가 모두 2건이다", async () => {
    expectSharedViewParams();
    const world = makeWorld("memory");
    const { ss } = await seedShared(world);
    const ga4 = installGa4();

    render(await sharedElement(world, ss));
    await flush();
    expect(ga4.eventsNamed("omikuji_shared_view"), "첫 렌더 뒤 수").toHaveLength(1);
    cleanup();
    render(await sharedElement(world, ss));
    await flush();

    expect(ga4.eventsNamed("omikuji_shared_view"), "다시 연 뒤 수").toHaveLength(2);
  });

  it("TC-omikuji-draw-i3-011 찾을 수 없음 화면을 그려도 omikuji_shared_view 가 늘지 않는다", async () => {
    expectSharedViewParams();
    const world = makeWorld("memory");
    const { ss } = await seedShared(world);
    const ga4 = installGa4();
    render(await sharedElement(world, ss));
    await flush();
    expect(ga4.eventsNamed("omikuji_shared_view"), "살아 있는 공유 페이지 뒤 수").toHaveLength(1);
    cleanup();

    render(React.createElement(NotFound));
    await flush();

    expect(ga4.eventsNamed("omikuji_shared_view"), "찾을 수 없음 화면 뒤 수").toHaveLength(1);
  });

  it("TC-omikuji-draw-i3-011 동의를 거부한 방문이 공유 페이지를 열면 GA4 요청이 0 이고 dataLayer 에도 omikuji_shared_view 가 없다", async () => {
    expectSharedViewParams();
    const world = makeWorld("memory");
    const { ss } = await seedShared(world);
    const granted = installGa4();
    render(await sharedElement(world, ss));
    await flush();
    expect(granted.eventsNamed("omikuji_shared_view"), "동의한 문맥의 양성 대조 수").toHaveLength(1);
    granted.restore();
    freshDocument();
    clearAllCookies();
    installRequestCounters();

    renderWithConsent(await sharedElement(world, ss), { locale: "ko", initialConsent: "denied" });
    await flush();

    expect(ga4Total(), "거부 문맥 GA4 요청 합").toBe(0);
    expect(viewEventCount("omikuji_shared_view"), "dataLayer 의 omikuji_shared_view 항목 수").toBe(0);
  });
});

describe("TC-omikuji-draw-i3-013 결제 화면 이벤트가 앞 에픽 그대로다 (baseline: green)", () => {
  /** 판정 기준이 읽는 두 이벤트에 이 에픽의 뽑기 이벤트 매개변수가 섞이면 안 된다. */
  const OMIKUJI_PARAM_KEYS = ["grade", "draw_index", "visit", "method", "surface"] as const;

  beforeEach(() => {
    stubGlobalLaunchEnv();
    installBrowserStubs();
  });

  afterEach(() => {
    removeBrowserStubs();
    restoreEnv();
  });

  it("TC-omikuji-draw-i3-013 결제 화면을 열면 checkout_view 가 나가고 결제 버튼을 누르면 결제창보다 먼저 purchase_button_click 이 luck-deep 하나만 달고 나간다", async () => {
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
    for (const call of [...checkoutViews, ...clicks]) {
      const keys = Object.keys(userParams(call));
      for (const name of OMIKUJI_PARAM_KEYS) expect(keys, `${call.name} 의 사용자 정의 매개변수 키`).not.toContain(name);
    }
  });
});
