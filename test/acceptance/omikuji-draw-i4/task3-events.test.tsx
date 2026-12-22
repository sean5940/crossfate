// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 결과 화면 이벤트와 결제 화면 이벤트 인수 시험이다. TC-omikuji-draw-i4-008·010 을 다룬다(oracle: widget).
 * 008 은 새로 받은 결과가 처음 그려질 때만 omikuji_draw 가 나가고 지난 날짜에 열어도 나가지 않으며 보기·본편 길 이벤트는 동의 뒤에만 나가는지 본다.
 * 010 은 판정 기준이 쓰는 결제 화면 이벤트가 앞 에픽 정의 그대로 나가는지 본다(baseline: green).
 *
 * 머리 단언은 TASK-0a 가 채운 `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 의 뽑기 이벤트 값만 견준다.
 * 누르고 있기 단추·저장 버튼·본편 길은 이 에픽 Key 로 찾는다. 본편 길은 길한 단계(대운)에만 있고 중흉 결과에는 없다.
 * 두 TC 가 같은 파일에서 같은 모듈 대체 아래 돈다. 결제 화면(010)이 앞 에픽 시험 하네스의 대체를 써서 그 열을 함께 건다.
 * 이벤트를 안 보내는 쪽(동의 거부)은 같은 `it` 안에서 동의한 문맥이 같은 조작으로 1건을 보내는 것을 먼저 본다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { trackEvent } from "@/lib/analytics/client";
import { ANALYTICS_EVENT_PARAMS, ANALYTICS_EVENT_PARAM_VALUES } from "@/lib/analytics/events";
import { createSeededRandom } from "@/test-support/seeded-random";
import { slipContent } from "@/server/omikuji/slip-content";
import { HOLD_ADVANCE_MS } from "@/test-support/omikuji";

import { mountFlow, newStartCalls, newStore, PAID_RESULT, recordingOpener } from "../../../integration_test/acceptance/epic-20261102/support/checkout-flow";
import { byKey, OTU_CONSENT_CHECKBOX, OTU_PAY_BUTTON } from "../../../integration_test/acceptance/epic-20261102/support/keys";
import { restoreEnv, stubGlobalLaunchEnv } from "../../../integration_test/acceptance/global-launch/support/switch";
import { found } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { FIXTURE_SUBJECTS } from "../../../integration_test/acceptance/open-to-unlock/support/fixtures";
import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import { installBrowserStubs, mountElement, removeBrowserStubs } from "../global-launch/support/b13-15-flow";

import { BIRTH_KO, DAY0, DAY1, T0, T1, TOKEN_A, k4 } from "./support/constants";
import { fakeServer, type FakeServer } from "./support/fake-server";
import { clearAllCookies, createEventLog, freshDocument, ga4Total, installGa4, installRequestCounters, resetAnalyticsDoubles, userParams, type EventLog, type Ga4Double } from "./support/ga4";
import { allByKey, leaks, outcomeOf, pathOf, pd } from "./support/helpers";
import { flushMount, installIntersectionObserver, installMotion, installNavigation, pressHold, replaceSpy, resetWidgetWorld, reveal, seedPrivateTexts, useFakeClock } from "./support/browser";
import { flush, placeResultDoubles, press, renderPanel, renderResult, resultTargetOf, until, type ResultTarget } from "./support/ui";
import { makeWorld, seed, sid, type OmikujiTestWorld } from "./support/world";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/navigation")).navigationModule,
}));
// 010 의 결제 화면이 앞 에픽 시험 하네스(page-env)의 대체를 쓴다. 결과 화면은 이 대체에 닿지 않는다.
vi.mock("@/i18n/config", async (importOriginal) => (await import("../../../integration_test/acceptance/global-launch/support/switch")).globalLaunchOnConfig(await importOriginal()));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).libDbModule,
}));
// 010 은 결제 화면을 본다. 무료 열기가 켜져 있으면 결제 화면이 열리지 않으므로 이 파일에서는 끈다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}), unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/global-launch/support/render")).nextServerConnection,
}));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

beforeEach(() => {
  window.sessionStorage.clear();
  seedPrivateTexts();
  installResizeObserverStub();
});

afterEach(() => {
  resetWidgetWorld();
  resetAnalyticsDoubles();
  resetResizeObserverStub();
  freshDocument();
  clearAllCookies();
  window.history.replaceState({}, "", "/");
});

type ParamTable = Readonly<Record<string, readonly string[] | undefined>>;
type ValueTable = Readonly<Record<string, Readonly<Record<string, readonly string[]>> | undefined>>;
// 인수 경로는 tsconfig 밖이라 표를 느슨한 꼴로 읽는다.
const PARAMS = ANALYTICS_EVENT_PARAMS as unknown as ParamTable;
const VALUES = ANALYTICS_EVENT_PARAM_VALUES as unknown as ValueTable;

/** 결과 화면이 내는 이벤트 넷이다. */
const FOUR = ["omikuji_draw", "omikuji_share_view", "omikuji_saju_cta_view", "omikuji_saju_cta_click"] as const;
const GRADE = { grade: "daeun" } as const;

// ---- TC-omikuji-draw-i4-008 ----

const T008 = "TC-omikuji-draw-i4-008 결과 화면 이벤트: 새로 받은 결과가 처음 그려질 때만 omikuji_draw 가 나가고 지난 날짜에 열어도 나가지 않으며 보기·본편 길 이벤트는 동의 뒤에만 나간다";

/** 머리: 뽑기 이벤트 매개변수 이름과 visit 값 표가 계획 값과 같다. */
function expectHead008(): void {
  expect(PARAMS.omikuji_draw, "머리: omikuji_draw").toEqual(["grade", "draw_index", "input", "visit", "render"]);
  expect(PARAMS.omikuji_share_view, "머리: omikuji_share_view").toEqual(["grade"]);
  expect(PARAMS.omikuji_saju_cta_view, "머리: omikuji_saju_cta_view").toEqual(["grade"]);
  expect(PARAMS.omikuji_saju_cta_click, "머리: omikuji_saju_cta_click").toEqual(["grade"]);
  expect([...(VALUES.omikuji_draw?.visit ?? [])].sort(), "머리: omikuji_draw.visit").toEqual(["first", "repeat", "return"]);
}

/** `elementKey` 요소 하나를 낸다. 없으면 단언 실패로 멈춘다. */
function one(root: ParentNode, elementKey: string, label: string): Element {
  const list = allByKey(root, elementKey);
  expect(list, `${label} 개수`).toHaveLength(1);
  return list[0] as Element;
}

/** 누르고 있기를 쓰는 문맥이다: 이동 기록·센서 없음·화면 진입 관찰자·가짜 타이머. */
function openDrawContext(now: string): void {
  installNavigation();
  installMotion("none");
  installIntersectionObserver();
  useFakeClock();
  vi.setSystemTime(new Date(now));
}

/** 패널에서 누르고 있기로 한 번 뽑아 `router.replace` 로 간 결과 주소를 낸다. 패널은 지우고 낸다. */
async function drawViaHold(label: string): Promise<ResultTarget> {
  const before = replaceSpy.mock.calls.length;
  const panel = await renderPanel({ remaining: 3, lastResultPath: null });
  await flushMount();
  pressHold(one(panel.container, k4("01.hold_draw"), `${label} 누를 01.hold_draw`), HOLD_ADVANCE_MS);
  const moved = await until(() => replaceSpy.mock.calls.length > before);
  expect(moved, `${label} 발급 응답 뒤 router.replace 가 불린다`).toBe(true);
  const target = resultTargetOf(String(replaceSpy.mock.calls.at(-1)?.[0]));
  expect(target, `${label} router.replace 로 간 결과 주소 꼴`).not.toBeNull();
  cleanup();
  return target as ResultTarget;
}

/** 그날 첫 뽑기의 쪽지 기록이다. 새 뽑기는 쪽지 표에 쌓인다. */
async function firstSlipOf(world: OmikujiTestWorld, server: FakeServer, day: string, label: string) {
  const slip = await world.store.findSlipByDay(String(server.token()), day, 1);
  expect(slip, `${label} 저장소의 쪽지 기록`).not.toBeNull();
  return slip as NonNullable<typeof slip>;
}

/** `omikuji_draw` 매개변수 값이 단지 토큰·기록의 뽑기 ID·시조 세 줄·풀이 가운데 어느 것과도 같지 않고 담지도 않는다. */
function expectNoDrawIdentifiers(ga4: Ga4Double, slips: readonly Awaited<ReturnType<typeof firstSlipOf>>[], server: FakeServer): void {
  const token = server.token();
  expect(token === null || token === "", "발급 응답으로 단지에 든 토큰이 비어 있다").toBe(false);
  const needles = [token as string];
  for (const slip of slips) {
    const content = slipContent(slip);
    needles.push(slip.drawId, ...content.poem, ...content.items.map((item) => item.line));
  }
  const values = ga4.eventsNamed("omikuji_draw").flatMap((call) => Object.values(userParams(call)).map(String));
  for (const value of values) for (const needle of needles) expect(value === needle || value.includes(needle), `omikuji_draw 매개변수 값 ${value} 이 ${needle.slice(0, 8)} 와 같거나 담지 않는다`).toBe(false);
}

/** 모든 이벤트 매개변수 값에 `leaks(rec)` 과 공유 ID 가 없다. */
function expectNoLeaks(ga4: Ga4Double, rec: Awaited<ReturnType<typeof seed>>, shareId: string, label: string): void {
  const values = ga4.events().flatMap((call) => Object.values(userParams(call)).map(String));
  for (const value of values) for (const needle of [...leaks(rec), shareId]) expect(value.includes(needle), `${label} 매개변수 값 ${value} 에 ${needle.slice(0, 8)} 이 없다`).toBe(false);
}

/** 본편 길 누름 이벤트 기록이 이동 기록 가운데 가장 이른 것보다 앞이다. */
function clickBeforeMove(log: EventLog): boolean {
  const click = log.indexOf("gtag.omikuji_saju_cta_click");
  const moves = ["router.replace", "router.push", "location.assign"].map((kind) => log.indexOf(kind)).filter((index) => index >= 0);
  return click >= 0 && moves.length > 0 && click < Math.min(...moves);
}

/** 대운 기록 하나를 T0 에 시드하고 시계를 T1 로 옮긴 세계다(지난 날짜 문맥). 흉 단계 대조가 필요하면 `grade` 로 넘긴다. */
async function pastWorld(grade: "daeun" | "junghyung" = "daeun"): Promise<{ world: OmikujiTestWorld; rec: Awaited<ReturnType<typeof seed>> }> {
  const world = makeWorld("memory", T0);
  const rec = await seed(world, { grade, token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
  world.clock.set(new Date(T1));
  window.sessionStorage.clear();
  return { world, rec };
}

describe("TC-omikuji-draw-i4-008 결과 화면 이벤트", () => {
  it(`${T008} — (가)(나) 새로 받은 결과가 처음 그려질 때만 omikuji_draw 가 1건 나가고 다음 날 첫 뽑기는 visit return 이다`, async () => {
    expectHead008();
    const ga4 = installGa4();
    openDrawContext(T0);
    const world = makeWorld("memory", T0);
    const server = fakeServer({ world, random: createSeededRandom(5) });

    // (가) 첫 날 첫 뽑기
    const target1 = await drawViaHold("(가)");
    expect(ga4.eventsNamed("omikuji_draw"), "(가) 패널 단계의 omikuji_draw 수").toHaveLength(0);
    await renderResult(world, server.token(), target1);
    await flushMount();
    const slip1 = await firstSlipOf(world, server, DAY0, "(가)");
    expect(ga4.eventsNamed("omikuji_draw"), "(가) 결과 첫 렌더 뒤 omikuji_draw 수").toHaveLength(1);
    expect(userParams(ga4.eventsNamed("omikuji_draw")[0]), "(가) omikuji_draw 매개변수").toEqual({ grade: slip1.grade, draw_index: "1", input: "alt", visit: "first", render: expect.any(String) });
    cleanup();
    await renderResult(world, server.token(), target1);
    await flushMount();
    expect(ga4.eventsNamed("omikuji_draw"), "(가) 새로고침 렌더 뒤 누적 omikuji_draw 수").toHaveLength(1);
    cleanup();

    // (나) 다음 날 첫 뽑기
    world.clock.set(new Date(T1));
    vi.setSystemTime(new Date(T1));
    const target2 = await drawViaHold("(나)");
    expect(target2, "(나) 결과 주소").toEqual({ day: DAY1, n: 1 });
    await renderResult(world, server.token(), target2);
    await flushMount();
    const slip2 = await firstSlipOf(world, server, DAY1, "(나)");
    const events = ga4.eventsNamed("omikuji_draw");
    expect(events, "(나) 다음 날 결과 첫 렌더 뒤 누적 omikuji_draw 수").toHaveLength(2);
    expect(userParams(events[1]), "(나) 둘째 omikuji_draw 매개변수").toEqual({ grade: slip2.grade, draw_index: "1", input: "alt", visit: "return", render: expect.any(String) });
    expectNoDrawIdentifiers(ga4, [slip1, slip2], server);
  });

  it(`${T008} — (다) 지난 날짜 결과는 omikuji_draw 없이 보기 이벤트를 처음 한 번씩 보내고 본편 길 누름은 이동보다 앞이다`, async () => {
    expectHead008();
    installIntersectionObserver();
    placeResultDoubles();

    // 흉 결과 대조: 중흉 결과에는 본편 길이 없어 보기 이벤트도 0건이다. 저장 버튼 보기는 나가는 것으로 이벤트 대역이 살아 있음을 함께 본다.
    const hyungGa4 = installGa4();
    const hyung = await pastWorld("junghyung");
    const hyungView = await renderResult(hyung.world, TOKEN_A, { day: DAY0, n: 1 });
    await flush();
    expect(allByKey(hyungView.container, k4("02.main_path")), "(다) 중흉 결과의 02.main_path 개수").toHaveLength(0);
    reveal(one(hyungView.container, k4("02.save_image"), "(다) 중흉 02.save_image"), 0.6);
    expect(hyungGa4.eventsNamed("omikuji_share_view"), "(다) 중흉 결과 reveal 뒤 omikuji_share_view 수").toHaveLength(1);
    expect(hyungGa4.eventsNamed("omikuji_saju_cta_view"), "(다) 중흉 결과 reveal 뒤 omikuji_saju_cta_view 수").toHaveLength(0);
    cleanup();
    hyungGa4.restore();

    const log = createEventLog();
    const nav = installNavigation(log);
    const ga4 = installGa4(log);
    const { world, rec } = await pastWorld();
    const ss = await sid(world, rec);

    const view = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 });
    await flush();
    for (const name of FOUR) expect(ga4.eventsNamed(name), `(다) 렌더 직후 ${name} 수`).toHaveLength(0);
    const save = one(view.container, k4("02.save_image"), "(다) 02.save_image");
    const cta = one(view.container, k4("02.main_path"), "(다) 02.main_path");

    reveal(save, 0.6);
    expect(ga4.eventsNamed("omikuji_share_view").map(userParams), "(다) 첫 reveal 뒤 omikuji_share_view").toEqual([GRADE]);
    reveal(save, 0.6);
    reveal(cta, 0.6);
    expect(ga4.eventsNamed("omikuji_saju_cta_view").map(userParams), "(다) 첫 reveal 뒤 omikuji_saju_cta_view").toEqual([GRADE]);
    reveal(cta, 0.6);
    expect([ga4.eventsNamed("omikuji_share_view").length, ga4.eventsNamed("omikuji_saju_cta_view").length], "(다) 두 번째 reveal 뒤 누적 수").toEqual([1, 1]);

    await press(cta);
    await until(() => nav.navigated().length >= 1);
    expect(ga4.eventsNamed("omikuji_saju_cta_click").map(userParams), "(다) omikuji_saju_cta_click").toEqual([GRADE]);
    expect(clickBeforeMove(log), "(다) omikuji_saju_cta_click 이 이동보다 앞이다").toBe(true);
    expect(pathOf(nav.navigated()[0] ?? ""), "(다) 이동한 경로").toBe(BIRTH_KO);
    expect(ga4.eventsNamed("omikuji_draw"), "(다) 지난 날짜 결과 렌더 전체의 omikuji_draw 수").toHaveLength(0);
    expectNoLeaks(ga4, rec, ss, "(다)");
  });

  it(`${T008} — (라) 동의를 거부한 문맥에서는 네 이벤트의 GA4 요청이 0 이고 본편 길 이동은 1번이다`, async () => {
    expectHead008();
    const ga4 = installGa4();
    installIntersectionObserver();
    installNavigation();
    placeResultDoubles();

    // 양성 대조: 동의한 문맥에서는 같은 보임이 omikuji_share_view 를 보낸다.
    const control = await pastWorld();
    const controlView = await renderResult(control.world, TOKEN_A, { day: DAY0, n: 1 });
    reveal(one(controlView.container, k4("02.save_image"), "양성 대조 02.save_image"), 0.6);
    expect(ga4.eventsNamed("omikuji_share_view"), "양성 대조: 동의한 문맥의 omikuji_share_view 수").toHaveLength(1);

    cleanup();
    ga4.restore();
    freshDocument();
    clearAllCookies();
    installRequestCounters();
    const nav = installNavigation();
    const { world } = await pastWorld();
    const denied = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 }, "denied");
    const save = one(denied.container, k4("02.save_image"), "(라) 02.save_image");
    const cta = one(denied.container, k4("02.main_path"), "(라) 02.main_path");
    reveal(save, 0.6);
    reveal(save, 0.6);
    reveal(cta, 0.6);
    reveal(cta, 0.6);
    await press(cta);
    await until(() => nav.navigated().length >= 1);

    expect(ga4Total(), "(라) GA4 요청 합").toBe(0);
    expect(nav.navigated(), "(라) 이동 수").toHaveLength(1);
  });

  it(`${T008} — (마) 기록에 없는 뽑기의 찾을 수 없음 화면은 어느 이벤트도 보내지 않는다`, async () => {
    expectHead008();
    const ga4 = installGa4();
    installIntersectionObserver();
    installNavigation();
    const world = makeWorld("memory", T0);
    const rec = await seed(world, { grade: "junghyung", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
    const ss = await sid(world, rec);

    const page = await import("@/app/[locale]/omikuji/result/[day]/[n]/page");
    const out = await outcomeOf(() => page.resolveOmikujiResultPage({ day: "2000-01-01", n: "1" }, pd(world, TOKEN_A)));
    expect(out.kind, "(마) 결과 화면 진입점 호출 결과").toBe("value");
    const resolved = out.kind === "value" ? out.value : null;
    expect(resolved?.kind, "(마) 판정 종류").toBe("not_found");
    const notFound = render((resolved as NonNullable<typeof resolved>).element);
    await flush();

    // 양성 대조: 오류 상태가 TC-epic-20261220-i2-017 의 Key 로 실제로 그려졌다.
    one(notFound.container, "ux.epic_20261220_i2.02.open_fail", "(마) 02.open_fail");
    expect(ga4.events().map((call) => call.name), "(마) 찾을 수 없음 화면의 이벤트").toEqual([]);
    expectNoLeaks(ga4, rec, ss, "(마)");
  });
});

// ---- TC-omikuji-draw-i4-010 ----

describe("TC-omikuji-draw-i4-010 결제 화면 이벤트가 앞 에픽 그대로다 (baseline: green)", () => {
  /** 판정 기준이 읽는 두 이벤트에 뽑기 이벤트 매개변수가 섞이면 안 된다. */
  const OMIKUJI_PARAM_KEYS = ["grade", "draw_index", "visit", "method", "surface"] as const;

  beforeEach(() => {
    stubGlobalLaunchEnv();
    installBrowserStubs();
  });

  afterEach(() => {
    removeBrowserStubs();
    restoreEnv();
  });

  it("TC-omikuji-draw-i4-010 판정 기준이 쓰는 결제 화면 이벤트가 앞 에픽 정의 그대로 나간다", async () => {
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
