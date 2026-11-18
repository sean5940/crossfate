// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 공유 페이지 보기 이벤트·값 표 규칙·결제 화면 이벤트 인수 테스트(TC-omikuji-draw-i2-016·017·019, TASK-1 이 채운다).
 * 016 은 공유 페이지가 omikuji_shared_view 를 그 단계로 보내는지, 017 은 정한 셋 밖 값과 키 밖 키를 안 보내는지,
 * 019 는 판정 기준이 쓰는 결제 화면 이벤트가 앞 에픽 그대로인지 본다. 019 는 baseline: green 이라 지금 통과한다.
 * 머리 단언은 TASK-0a 가 채운 `ANALYTICS_EVENT_PARAMS`·값 표의 뽑기 이벤트만 견준다. `reward_*` 확장은 TASK-1 이 채우므로 017 안에서만 견준다.
 * 이벤트 대역이 직접 부른 이벤트를 잡는지는 각 TC 가 먼저 확인해 부정 단언이 늘 0건으로 거짓 통과하는 일을 막는다.
 * widget TC 는 `db: 'memory'` 를 쓰고 `sqliteD1()` 을 jsdom 에 들이지 않는다.
 */

import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import NotFound from "@/app/[locale]/omikuji/s/[shareId]/not-found";
import { renderOmikujiSharedPage } from "@/app/[locale]/omikuji/s/[shareId]/page";
import { trackEvent } from "@/lib/analytics/client";
import { ANALYTICS_EVENT_PARAMS, ANALYTICS_EVENT_PARAM_VALUES } from "@/lib/analytics/events";
import { newShareId } from "@/server/omikuji/share-id";

import { createEventLog, mountFlow, newStartCalls, newStore, PAID_RESULT, recordingOpener } from "../../../integration_test/acceptance/epic-20261102/support/checkout-flow";
import { clearAllCookies, freshDocument, ga4Total, installRequestCounters, resetAnalyticsDoubles, viewEventCount } from "../../../integration_test/acceptance/epic-20261102/support/ga4-count";
import { byKey, OTU_CONSENT_CHECKBOX, OTU_PAY_BUTTON } from "../../../integration_test/acceptance/epic-20261102/support/keys";
import { restoreEnv, stubGlobalLaunchEnv } from "../../../integration_test/acceptance/global-launch/support/switch";
import { found } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { FIXTURE_SUBJECTS } from "../../../integration_test/acceptance/open-to-unlock/support/fixtures";
import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import { installBrowserStubs, mountElement, removeBrowserStubs } from "../global-launch/support/b13-15-flow";

import { GRADES, T0, TOKEN_A } from "./support/constants";
import { installGa4, renderWithConsent, resetGa4, userParams } from "./support/ga4";
import { pd } from "./support/helpers";
import { disposeWorlds, makeWorld, seed, seedOmikujiBurn, type OmikujiTestWorld } from "./support/world";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/google/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
// 019 의 결제 화면이 앞 에픽 시험 하네스(page-env)의 대체를 쓰므로 이 파일은 `next/headers`·`next/navigation` 을 그쪽으로 맞춘다.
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

async function sharedElement(world: OmikujiTestWorld, shareId: string) {
  return renderOmikujiSharedPage({ locale: "ko", shareId }, pd(world, null, "pay"));
}

/** 소운 기록 하나와 태운 대흉 기록 하나를 시드하고 공유 ID 를 붙인다(테스트 계획 TC-016 전제). */
async function seedSharedTwo(world: OmikujiTestWorld) {
  const rs = await seed(world, { grade: "soun", token: TOKEN_A, drawIndex: 1 });
  const rb = await seed(world, { grade: "daehyung", token: TOKEN_A, drawIndex: 2 });
  await seedOmikujiBurn(world, { drawId: rb.drawId, burnedAt: new Date(T0) });
  const ss = await world.store.ensureShareId(rs.drawId, newShareId);
  const sb = await world.store.ensureShareId(rb.drawId, newShareId);
  return { rs, rb, ss, sb };
}

/** 머리: 공유 보기 이벤트의 허용 매개변수가 grade 하나다(TASK-0a 가 채운 값). */
function expectSharedViewParams(): void {
  expect(ANALYTICS_EVENT_PARAMS.omikuji_shared_view, "omikuji_shared_view 매개변수 이름").toEqual(["grade"]);
}

describe("TC-omikuji-draw-i2-016 공유 페이지 보기 이벤트", () => {
  it("TC-omikuji-draw-i2-016 동의한 방문이 공유 페이지를 열면 omikuji_shared_view 가 그 단계만 담아 1건 나가고 식별 값은 실리지 않는다", async () => {
    expectSharedViewParams();
    const world = makeWorld("memory");
    const { rs, ss } = await seedSharedTwo(world);
    const ga4 = installGa4();

    render(await sharedElement(world, ss));
    await flush();

    const views = ga4.eventsNamed("omikuji_shared_view");
    expect(views, "omikuji_shared_view 수").toHaveLength(1);
    expect(userParams(views[0]), "사용자 정의 매개변수").toEqual({ grade: "soun" });
    for (const value of [ss, TOKEN_A, rs.drawId]) expect(JSON.stringify(userParams(views[0])), `매개변수에 새면 안 되는 값 ${value.slice(0, 8)}`).not.toContain(value);
  });

  it("TC-omikuji-draw-i2-016 공유 페이지를 지우고 다시 열면 omikuji_shared_view 가 1건 더 나가 모두 2건이다", async () => {
    expectSharedViewParams();
    const world = makeWorld("memory");
    const { ss } = await seedSharedTwo(world);
    const ga4 = installGa4();

    render(await sharedElement(world, ss));
    await flush();
    expect(ga4.eventsNamed("omikuji_shared_view"), "첫 렌더 뒤 수").toHaveLength(1);
    cleanup();
    render(await sharedElement(world, ss));
    await flush();

    expect(ga4.eventsNamed("omikuji_shared_view"), "다시 연 뒤 수").toHaveLength(2);
  });

  it("TC-omikuji-draw-i2-016 태운 뽑기의 공유 페이지를 열면 그 기록의 단계 daehyung 으로 1건 나간다", async () => {
    expectSharedViewParams();
    const world = makeWorld("memory");
    const { sb } = await seedSharedTwo(world);
    const ga4 = installGa4();

    render(await sharedElement(world, sb));
    await flush();

    const views = ga4.eventsNamed("omikuji_shared_view");
    expect(views, "재 상태 omikuji_shared_view 수").toHaveLength(1);
    expect(userParams(views[0]), "재 상태 사용자 정의 매개변수").toEqual({ grade: "daehyung" });
  });

  it("TC-omikuji-draw-i2-016 찾을 수 없음 화면을 그려도 omikuji_shared_view 가 늘지 않는다", async () => {
    expectSharedViewParams();
    const world = makeWorld("memory");
    const { ss } = await seedSharedTwo(world);
    const ga4 = installGa4();
    render(await sharedElement(world, ss));
    await flush();
    expect(ga4.eventsNamed("omikuji_shared_view"), "살아 있는 공유 페이지 뒤 수").toHaveLength(1);
    cleanup();

    render(React.createElement(NotFound));
    await flush();

    expect(ga4.eventsNamed("omikuji_shared_view"), "찾을 수 없음 화면 뒤 수").toHaveLength(1);
  });

  it("TC-omikuji-draw-i2-016 동의를 거부한 방문이 공유 페이지를 열면 GA4 요청이 0 이고 dataLayer 에도 omikuji_shared_view 가 없다", async () => {
    expectSharedViewParams();
    const world = makeWorld("memory");
    const { ss } = await seedSharedTwo(world);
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

describe("TC-omikuji-draw-i2-017 이벤트 매개변수 값 규칙", () => {
  const SID = "k7Qm2xPa9cZZ";
  const REQUEST_ID = `burn-${"c".repeat(32)}`;
  type ValueTable = Record<string, Record<string, readonly string[]>>;

  /** 정렬한 키·값 글이다. 같은 매개변수 묶음인지 키 순서와 상관없이 견준다. */
  function canon(params: Record<string, unknown>): string {
    return JSON.stringify(Object.entries(params).sort(([a], [b]) => a.localeCompare(b)));
  }

  it("TC-omikuji-draw-i2-017 값 표는 뽑기 이벤트의 정한 셋과 불태우기 이벤트의 omikuji_burn·omikuji_result 를 담는다", () => {
    const values = ANALYTICS_EVENT_PARAM_VALUES as unknown as ValueTable;
    expect([...(values.omikuji_shared_view?.grade ?? [])].sort(), "omikuji_shared_view.grade").toEqual([...GRADES].sort());
    expect([...(values.omikuji_burn_done?.grade ?? [])].sort(), "omikuji_burn_done.grade").toEqual([...GRADES].sort());
    expect([...(values.omikuji_draw?.visit ?? [])].sort(), "omikuji_draw.visit").toEqual(["first", "repeat", "return"]);
    expect([...(values.omikuji_share?.method ?? [])].sort(), "omikuji_share.method").toEqual(["image", "link", "native"]);
    for (const name of ["reward_offer_view", "reward_ad_start", "reward_ad_granted"]) {
      expect(values[name]?.product ?? [], `${name}.product`).toContain("omikuji_burn");
      expect(values[name]?.surface ?? [], `${name}.surface`).toContain("omikuji_result");
    }
    expect([...(values.reward_ad_granted?.surface ?? [])], "reward_ad_granted.surface").toEqual(["omikuji_result"]);
  });

  it("TC-omikuji-draw-i2-017 정한 셋 밖 값과 정한 키 밖 키는 보내지 않고 맞는 호출은 그대로 나간다", async () => {
    const ga4 = installGa4();
    const base = { grade: "daeun" };

    trackEvent("omikuji_shared_view", { grade: SID } as never);
    trackEvent("omikuji_shared_view", { grade: "soun" });
    trackEvent("omikuji_burn_done", { grade: TOKEN_A } as never);
    trackEvent("omikuji_burn_done", { grade: "daehyung" });
    trackEvent("reward_ad_granted", { product: "omikuji_burn", surface: "x", locale: "ko" } as never);
    trackEvent("reward_ad_granted", { product: "omikuji_burn", surface: "omikuji_result", locale: "ko" } as never);
    trackEvent("reward_offer_view", { product: "omikuji_burn", surface: "omikuji_result", locale: "ko", requestId: REQUEST_ID } as never);
    trackEvent("reward_offer_view", { product: "omikuji_burn", surface: "omikuji_result", locale: "ko" } as never);
    trackEvent("omikuji_draw", { ...base, draw_index: "1", input: "shake", visit: TOKEN_A } as never);
    trackEvent("omikuji_draw", { ...base, draw_index: "1", input: "shake", visit: "first" } as never);
    trackEvent("omikuji_share", { ...base, method: "download" } as never);
    trackEvent("omikuji_share", { ...base, method: "link" } as never);
    trackEvent("omikuji_share_view", { ...base, shareId: SID } as never);
    trackEvent("omikuji_share_view", base as never);
    await flush();

    const sent = (name: string) => ga4.eventsNamed(name).map((call) => canon(userParams(call)));
    const once = (name: string, valid: Record<string, unknown>) => sent(name).filter((text) => text === canon(valid)).length;
    expect(ga4.eventsNamed("omikuji_shared_view").length, "대역이 받은 omikuji_shared_view 수").toBeGreaterThan(0);
    expect(once("omikuji_shared_view", { grade: "soun" }), "맞는 omikuji_shared_view").toBe(1);
    expect(once("omikuji_burn_done", { grade: "daehyung" }), "맞는 omikuji_burn_done").toBe(1);
    expect(once("omikuji_draw", { ...base, draw_index: "1", input: "shake", visit: "first" }), "맞는 omikuji_draw").toBe(1);
    expect(once("omikuji_share", { ...base, method: "link" }), "맞는 omikuji_share").toBe(1);
    // 키 밖 키를 단 호출은 그 키만 빠진 채 나가 맞는 호출과 같은 묶음이 된다. 그래서 1건 이상으로 견준다.
    expect(once("omikuji_share_view", base), "맞는 omikuji_share_view").toBeGreaterThanOrEqual(1);
    expect(once("reward_ad_granted", { product: "omikuji_burn", surface: "omikuji_result", locale: "ko" }), "맞는 reward_ad_granted").toBe(1);
    expect(once("reward_offer_view", { product: "omikuji_burn", surface: "omikuji_result", locale: "ko" }), "맞는 reward_offer_view").toBeGreaterThanOrEqual(1);
    const everything = JSON.stringify(ga4.events().map((call) => call.params ?? {}));
    for (const value of [TOKEN_A, SID, "c".repeat(32), "download"]) expect(everything, `GA4 기록에 새면 안 되는 값 ${value.slice(0, 8)}`).not.toContain(value);
    for (const call of ga4.events()) {
      const keys = Object.keys(userParams(call));
      expect(keys, `${call.name} 의 키`).not.toContain("requestId");
      expect(keys, `${call.name} 의 키`).not.toContain("shareId");
    }
    for (const call of ga4.eventsNamed("reward_ad_granted")) {
      const surface = userParams(call).surface;
      expect(surface === undefined || surface === "omikuji_result", "reward_ad_granted.surface 값").toBe(true);
    }
  });
});

describe("TC-omikuji-draw-i2-019 결제 화면 이벤트가 앞 에픽 그대로다 (baseline: green)", () => {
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

  it("TC-omikuji-draw-i2-019 결제 화면을 열면 checkout_view 가, 결제 버튼을 누르면 결제창보다 먼저 purchase_button_click 이 luck-deep 하나만 달고 나간다", async () => {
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
