// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 결과 화면 이벤트 인수 시험이다. TC-omikuji-draw-i3-010 을 다룬다(oracle: widget).
 * 저장 버튼과 본편 길이 보이면 보기 이벤트가, 저장·복사·시스템 공유와 본편 길 누름 뒤 그 이벤트가 1건씩 나가고
 * 실패·거부·동의 전·정한 셋 밖 값은 나가지 않는지 본다.
 *
 * 머리 단언은 TASK-0a 가 채운 `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 의 뽑기 이벤트 값만 구현과 견준다.
 * 결과 화면은 `resolveOmikujiResultPage` 가 `found` 를 낸 뒤에만 그린다. 아직 채워지지 않은 진입점은 `renderResult` 가 단언 실패로 멈춘다.
 * 이벤트를 안 보내는 쪽(부정 단언)은 같은 `it` 안에서 동의한 문맥이 같은 조작으로 1건을 보내는 것을 먼저 본다.
 * 동의 거부 문맥은 대역 없이 실제 동의 제공자로 돌리고 GA4 요청은 (ㄱ)(ㄴ)(ㄷ) 합으로 센다.
 * 저장소는 `db: 'memory'` 만 쓴다. 클립보드·시스템 공유·내려받기·캔버스는 브라우저 대역으로 바꾼다.
 */

import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { trackEvent } from "@/lib/analytics/client";
import { ANALYTICS_EVENT_PARAMS, ANALYTICS_EVENT_PARAM_VALUES } from "@/lib/analytics/events";
import { verseFor } from "@/server/omikuji/verses";
import { SLIP_GRADES } from "@/test-support/draw-slips";

import { clearAllCookies, freshDocument, ga4Total, installRequestCounters, resetAnalyticsDoubles, viewEventCount } from "../../../integration_test/acceptance/epic-20261102/support/ga4-count";
import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";

import { BIRTH_KO, DAY0, GRADES, TOKEN_A, key } from "./support/constants";
import { resetFakeServers } from "./support/fake-server";
import { installGa4, userParams, type Ga4Double } from "./support/ga4";
import { allByKey, leaks, pathOf } from "./support/helpers";
import { createEventLog, installIntersectionObserver, installNavigation, resetWidgetWorld, reveal, seedPrivateTexts, type EventLog } from "./support/browser";
import { flush, pause, placeResultDoubles, press, renderResult, until } from "./support/ui";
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
});

type ParamTable = Readonly<Record<string, readonly string[] | undefined>>;
type ValueTable = Readonly<Record<string, Readonly<Record<string, readonly string[]>> | undefined>>;
// 인수 경로는 tsconfig 밖이라 표를 느슨한 꼴로 읽는다.
const PARAMS = ANALYTICS_EVENT_PARAMS as unknown as ParamTable;
const VALUES = ANALYTICS_EVENT_PARAM_VALUES as unknown as ValueTable;

const T010 = "TC-omikuji-draw-i3-010";

/** 결과 화면이 내는 이벤트 다섯과 그 가운데 동의 거부 문맥에서 0건이어야 하는 넷이다. */
const FIVE = ["omikuji_share_view", "omikuji_share", "omikuji_saju_cta_view", "omikuji_saju_cta_click", "omikuji_draw"] as const;
const FOUR = ["omikuji_share_view", "omikuji_saju_cta_view", "omikuji_saju_cta_click", "omikuji_share"] as const;
const SIX = [...FIVE, "omikuji_shared_view"] as const;

/** 샘플 공유 ID 다. 정한 셋 밖 값을 보내는 호출에 쓴다. */
const SID = "k7Qm2xPa9cZZ";
const GRADE = { grade: "junghyung" } as const;
const GRADE_OK = { grade: "daeun" } as const;

/** 머리: 이벤트 매개변수 이름과 값 표가 구현의 같은 칸과 글자째 같다. */
function expectHead010(): void {
  expect(PARAMS.omikuji_share_view, "머리: omikuji_share_view").toEqual(["grade"]);
  expect(PARAMS.omikuji_saju_cta_view, "머리: omikuji_saju_cta_view").toEqual(["grade"]);
  expect(PARAMS.omikuji_saju_cta_click, "머리: omikuji_saju_cta_click").toEqual(["grade"]);
  expect(PARAMS.omikuji_share, "머리: omikuji_share").toEqual(["grade", "method"]);
  expect(PARAMS.omikuji_shared_view, "머리: omikuji_shared_view").toEqual(["grade"]);
  expect([...(VALUES.omikuji_share?.method ?? [])].sort(), "머리: omikuji_share.method").toEqual(["image", "link", "native"]);
  expect([...(VALUES.omikuji_draw?.visit ?? [])].sort(), "머리: omikuji_draw.visit").toEqual(["first", "repeat", "return"]);
  // 뽑기는 새 쪽지만 내므로 열 등급이다(ADR-0069 2.7). 결과·공유 화면은 옛 기록도 보여 주므로 옛 일곱 단계까지 받는다.
  for (const name of SIX) {
    const want = name === "omikuji_draw" ? SLIP_GRADES : [...GRADES, ...SLIP_GRADES];
    expect([...(VALUES[name]?.grade ?? [])].sort(), `머리: ${name}.grade`).toEqual([...want].sort());
  }
}

/** 동의 거부 문맥으로 바꾼다. 동의한 대역을 걷고 새 문서처럼 비운 뒤 (ㄷ) 요청 세기 대역을 놓는다. 가짜 서버도 걷어 `fetch` 를 되돌린다. */
function swapToDeniedDocument(ga4: Ga4Double): void {
  cleanup();
  ga4.restore();
  resetFakeServers();
  freshDocument();
  clearAllCookies();
  installRequestCounters();
}

/** `elementKey` 요소 하나를 낸다. 없으면 단언 실패로 멈춘다. */
function one(root: ParentNode, elementKey: string, label: string): Element {
  const list = allByKey(root, elementKey);
  expect(list, `${label} 개수`).toHaveLength(1);
  return list[0] as Element;
}

/** 대운 기록 하나를 둔 세계다. 흉 결과에는 본편 길이 없어(ADR-0050 2.3) 본편 길 이벤트는 길 단계로 잰다. */
async function daeunWorld(): Promise<{ world: OmikujiTestWorld; rec: Awaited<ReturnType<typeof seed>> }> {
  const world = makeWorld("memory");
  const rec = await seed(world, { grade: "daeun", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
  return { world, rec };
}

/** 중흉 기록 하나를 둔 세계다. */
async function junghyungWorld(): Promise<{ world: OmikujiTestWorld; rec: Awaited<ReturnType<typeof seed>> }> {
  const world = makeWorld("memory");
  const rec = await seed(world, { grade: "junghyung", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
  return { world, rec };
}

function renderJunghyung(world: OmikujiTestWorld, consent?: "denied") {
  return renderResult(world, TOKEN_A, { day: DAY0, n: 1 }, consent);
}

function renderDaeun(world: OmikujiTestWorld, consent?: "denied") {
  return renderResult(world, TOKEN_A, { day: DAY0, n: 1 }, consent);
}

/** 모든 이벤트 매개변수 값에 토큰·뽑기 ID·요청 키·생년월일·소원 글·공유 ID·시조 세 줄·풀이가 없다. */
async function expectNoIdentifiers(ga4: Ga4Double, world: OmikujiTestWorld, rec: Awaited<ReturnType<typeof seed>>, grade: "junghyung" | "daeun" = "junghyung"): Promise<void> {
  const shareId = await sid(world, rec);
  const verse = verseFor(grade, rec.verseNo);
  expect(verse, "기록의 단계·문구 번호로 찾은 글").not.toBeNull();
  const needles = [...leaks(rec), shareId, ...(verse === null ? [] : [verse.chojang, verse.jungjang, verse.jongjang, verse.reading])];
  const values = ga4.events().flatMap((call) => Object.values(userParams(call)).map(String));
  for (const value of values) {
    for (const needle of needles) expect(value.includes(needle), `이벤트 매개변수 값 ${value} 에 ${needle.slice(0, 8)} 이 없다`).toBe(false);
  }
}

/** 본편 길 누름 이벤트 기록이 이동 기록(`router.replace`·`router.push`·`location.assign`) 가운데 가장 이른 것보다 앞이다. */
function clickBeforeMove(log: EventLog): boolean {
  const click = log.indexOf("gtag.omikuji_saju_cta_click");
  const moves = ["router.replace", "router.push", "location.assign"].map((kind) => log.indexOf(kind)).filter((index) => index >= 0);
  return click >= 0 && moves.length > 0 && click < Math.min(...moves);
}

describe("TC-omikuji-draw-i3-010 결과 화면 이벤트", () => {
  it(`${T010} (1) 결과 화면을 처음 그린 직후에는 다섯 이벤트가 0건이다`, async () => {
    expectHead010();
    const ga4 = installGa4();
    installIntersectionObserver();
    installNavigation();
    placeResultDoubles();
    const { world } = await junghyungWorld();

    await renderJunghyung(world);
    await flush();

    for (const name of FIVE) expect(ga4.eventsNamed(name), `(1) ${name} 수`).toHaveLength(0);
  });

  it(`${T010} (2) 저장 버튼이 절반 이상 보이면 omikuji_share_view 가 1건 나가고 본편 길이 보이면 omikuji_saju_cta_view 가 1건 나가며 되풀이해도 늘지 않는다`, async () => {
    expectHead010();
    const ga4 = installGa4();
    installIntersectionObserver();
    installNavigation();
    placeResultDoubles();

    // 흉 결과에는 본편 길이 없어 보기 이벤트도 0건이다(ADR-0050 2.3). 확인한 뒤 화면과 기록을 비우고 대운으로 넘어간다.
    const hyung = await junghyungWorld();
    const hyungView = await renderJunghyung(hyung.world);
    expect(allByKey(hyungView.container, key("02.main_path")), "(2) 중흉 02.main_path 개수").toHaveLength(0);
    reveal(one(hyungView.container, key("02.save_image"), "(2) 중흉 02.save_image"), 0.6);
    // 양성 대조: 저장 버튼 보기는 나가므로 이벤트 대역이 살아 있다.
    expect(ga4.eventsNamed("omikuji_share_view"), "(2) 중흉 보임 뒤 omikuji_share_view 수").toHaveLength(1);
    expect(ga4.eventsNamed("omikuji_saju_cta_view"), "(2) 중흉 보임 뒤 omikuji_saju_cta_view 수").toHaveLength(0);
    cleanup();
    ga4.probe.calls.length = 0;

    const { world } = await daeunWorld();
    const view = await renderDaeun(world);
    const save = one(view.container, key("02.save_image"), "(2) 02.save_image");
    const cta = one(view.container, key("02.main_path"), "(2) 02.main_path");

    reveal(save, 0.4);
    expect(ga4.eventsNamed("omikuji_share_view"), "(2) 0.4 뒤 omikuji_share_view 수").toHaveLength(0);
    reveal(save, 0.6);
    expect(ga4.eventsNamed("omikuji_share_view"), "(2) 0.6 첫 번째 뒤 omikuji_share_view 수").toHaveLength(1);
    expect(userParams(ga4.eventsNamed("omikuji_share_view")[0]), "(2) omikuji_share_view 매개변수").toEqual(GRADE_OK);
    reveal(save, 0.6);
    expect(ga4.eventsNamed("omikuji_share_view"), "(2) 0.6 두 번째 뒤 omikuji_share_view 수").toHaveLength(1);
    reveal(cta, 0.6);
    reveal(cta, 0.6);
    expect(ga4.eventsNamed("omikuji_saju_cta_view"), "(2) omikuji_saju_cta_view 수").toHaveLength(1);
    expect(userParams(ga4.eventsNamed("omikuji_saju_cta_view")[0]), "(2) omikuji_saju_cta_view 매개변수").toEqual(GRADE_OK);
  });

  it(`${T010} (3) 이미지 저장을 마치면 omikuji_share 가 method image 로 1건 나간다`, async () => {
    expectHead010();
    const ga4 = installGa4();
    installIntersectionObserver();
    installNavigation();
    placeResultDoubles();
    const { world, rec } = await junghyungWorld();
    const view = await renderJunghyung(world);

    await press(one(view.container, key("02.save_image"), "(3) 02.save_image"));
    await until(() => ga4.eventsNamed("omikuji_share").length >= 1);

    expect(ga4.eventsNamed("omikuji_share").map(userParams), "(3) 저장을 마친 뒤 omikuji_share").toEqual([{ ...GRADE, method: "image" }]);
    await expectNoIdentifiers(ga4, world, rec);
  });

  it(`${T010} (4) 링크 복사가 성공하면 omikuji_share 가 method link 로 1건 나간다`, async () => {
    expectHead010();
    const ga4 = installGa4();
    installIntersectionObserver();
    installNavigation();
    placeResultDoubles();
    const { world, rec } = await junghyungWorld();
    const view = await renderJunghyung(world);

    await press(one(view.container, key("02.copy_link"), "(4) 02.copy_link"));
    await until(() => ga4.eventsNamed("omikuji_share").length >= 1);

    expect(ga4.eventsNamed("omikuji_share").map(userParams), "(4) 복사를 마친 뒤 omikuji_share").toEqual([{ ...GRADE, method: "link" }]);
    await expectNoIdentifiers(ga4, world, rec);
  });

  it(`${T010} (5) 시스템 공유를 마치면 omikuji_share 가 method native 로 1건 나간다`, async () => {
    expectHead010();
    const ga4 = installGa4();
    installIntersectionObserver();
    installNavigation();
    const doubles = placeResultDoubles({ share: "resolve" });
    const { world, rec } = await junghyungWorld();
    const view = await renderJunghyung(world);

    await press(one(view.container, key("02.share_button"), "(5) 02.share_button"));
    await until(() => ga4.eventsNamed("omikuji_share").length >= 1);

    expect(doubles.share.calls, "(5) navigator.share 호출 수").toHaveLength(1);
    expect(ga4.eventsNamed("omikuji_share").map(userParams), "(5) 공유를 마친 뒤 omikuji_share").toEqual([{ ...GRADE, method: "native" }]);
    await expectNoIdentifiers(ga4, world, rec);
  });

  it(`${T010} (6) 본편 길을 단순 클릭하면 이동보다 먼저 omikuji_saju_cta_click 이 1건 나간다`, async () => {
    expectHead010();
    const log = createEventLog();
    const nav = installNavigation(log);
    const ga4 = installGa4(log);
    installIntersectionObserver();
    placeResultDoubles();
    const { world, rec } = await daeunWorld();
    const view = await renderDaeun(world);

    await press(one(view.container, key("02.main_path"), "(6) 02.main_path"));
    await until(() => nav.navigated().length >= 1);

    expect(ga4.eventsNamed("omikuji_saju_cta_click").map(userParams), "(6) omikuji_saju_cta_click").toEqual([GRADE_OK]);
    expect(clickBeforeMove(log), "(6) omikuji_saju_cta_click 이 이동보다 앞이다").toBe(true);
    await expectNoIdentifiers(ga4, world, rec, "daeun");
  });

  it(`${T010} (7)(8) 이미지 만들기 실패와 클립보드 거부와 공유 시트 닫기에는 omikuji_share 가 0건이고 정한 셋 밖 값과 정한 키 밖 키는 보내지 않는다`, async () => {
    expectHead010();
    const ga4 = installGa4();
    installIntersectionObserver();
    installNavigation();
    placeResultDoubles();
    const { world } = await junghyungWorld();

    // 양성 대조: 같은 문맥에서 저장이 성공하면 1건이 잡힌다.
    let view = await renderJunghyung(world);
    await press(one(view.container, key("02.save_image"), "양성 대조 02.save_image"));
    await until(() => ga4.eventsNamed("omikuji_share").length >= 1);
    expect(ga4.eventsNamed("omikuji_share"), "양성 대조: 저장 성공 뒤 omikuji_share 수").toHaveLength(1);
    cleanup();
    ga4.probe.calls.length = 0;

    // 이미지 만들기 실패: toBlob 이 null 을 낸다.
    const failed = placeResultDoubles({ toBlobNull: true });
    view = await renderJunghyung(world);
    await press(one(view.container, key("02.save_image"), "(7) 저장 실패 문맥 02.save_image"));
    await pause(120);
    expect(failed.canvas.blobTypes.length, "(7) 저장에서 toBlob 이 불렸다").toBeGreaterThanOrEqual(1);
    expect(ga4.eventsNamed("omikuji_share"), "(7) 저장 실패 뒤 omikuji_share 수").toHaveLength(0);
    cleanup();

    // 클립보드 거부: 직접 복사 칸이 열려도 이벤트는 없다.
    const denied = placeResultDoubles({ clipboard: "deny" });
    view = await renderJunghyung(world);
    await press(one(view.container, key("02.copy_link"), "(7) 클립보드 거부 문맥 02.copy_link"));
    await pause(120);
    expect(denied.clipboard.writes, "(7) 거부된 클립보드에 쓰려 한 횟수").toHaveLength(1);
    expect(ga4.eventsNamed("omikuji_share"), "(7) 클립보드 거부 뒤 omikuji_share 수").toHaveLength(0);
    cleanup();

    // 공유 시트를 닫으면 AbortError 로 끝난다.
    const aborted = placeResultDoubles({ share: "abort" });
    view = await renderJunghyung(world);
    await press(one(view.container, key("02.share_button"), "(7) 공유 시트 닫기 문맥 02.share_button"));
    await pause(120);
    expect(aborted.share.calls, "(7) 시스템 공유 호출 수").toHaveLength(1);
    expect(ga4.eventsNamed("omikuji_share"), "(7) 공유 시트를 닫은 뒤 omikuji_share 수").toHaveLength(0);
    cleanup();
    ga4.probe.calls.length = 0;

    // (8) 정한 셋 밖 값과 정한 키 밖 키는 보내지 않고 맞는 값 호출은 그대로 나간다.
    // 값 표 걸러내기는 앞 증분부터 있는 동작이라 따로 세우면 쓰자마자 통과한다. 그래서 같은 「보내지 않는다」 갈래인 (7) 뒤에 둔다.
    const base = { grade: "daeun" };

    trackEvent("omikuji_share", { ...base, method: "download" } as never);
    trackEvent("omikuji_share", { ...base, method: "link" });
    // 뽑기 이벤트는 새 쪽지 등급만 받는다. 두 호출 모두 맞는 등급을 써서 앞 호출이 visit 때문에 걸러지게 한다.
    const draw = { grade: "daikichi", draw_index: "1", input: "shake", render: "svg_only" } as const;
    trackEvent("omikuji_draw", { ...draw, visit: TOKEN_A } as never);
    trackEvent("omikuji_draw", { ...draw, visit: "first" });
    trackEvent("omikuji_shared_view", { grade: SID } as never);
    trackEvent("omikuji_shared_view", { grade: "soun" });
    trackEvent("omikuji_share_view", { ...base, shareId: SID } as never);
    trackEvent("omikuji_share_view", base);
    await flush();

    // 키 순서와 상관없이 같은 묶음인지 견주려고 키를 정렬한 글로 바꾼다.
    const canon = (params: Record<string, unknown>): string => JSON.stringify(Object.entries(params).sort(([a], [b]) => a.localeCompare(b)));
    const sent = (name: string): string[] => ga4.eventsNamed(name).map((call) => canon(userParams(call)));
    const once = (name: string, valid: Record<string, unknown>): number => sent(name).filter((text) => text === canon(valid)).length;
    expect(ga4.eventsNamed("omikuji_shared_view").length, "대역이 받은 omikuji_shared_view 수").toBeGreaterThan(0);
    expect(once("omikuji_shared_view", { grade: "soun" }), "맞는 omikuji_shared_view").toBe(1);
    expect(once("omikuji_draw", { ...draw, visit: "first" }), "맞는 omikuji_draw").toBe(1);
    expect(once("omikuji_share", { ...base, method: "link" }), "맞는 omikuji_share").toBe(1);
    // 키 밖 키를 단 호출은 그 키만 빠진 채 나가 맞는 호출과 같은 묶음이 된다. 그래서 1건 이상으로 견준다.
    expect(once("omikuji_share_view", base), "맞는 omikuji_share_view").toBeGreaterThanOrEqual(1);
    const everything = JSON.stringify(ga4.events().map((call) => call.params ?? {}));
    for (const value of [TOKEN_A, SID, "download"]) expect(everything, `GA4 기록에 새면 안 되는 값 ${value.slice(0, 8)}`).not.toContain(value);
    for (const call of ga4.events()) expect(Object.keys(userParams(call)), `${call.name} 의 키`).not.toContain("shareId");
  });

  it(`${T010} (9) 동의를 거부한 문맥에서는 네 이벤트의 GA4 요청이 0건이고 본편 길 이동은 그대로 1번이다`, async () => {
    expectHead010();
    const ga4 = installGa4();
    installIntersectionObserver();
    installNavigation();
    placeResultDoubles();
    const { world } = await daeunWorld();

    // 양성 대조: 동의한 문맥에서는 같은 보임이 omikuji_share_view 를 보낸다.
    const control = await renderDaeun(world);
    reveal(one(control.container, key("02.save_image"), "양성 대조 02.save_image"), 0.6);
    expect(ga4.eventsNamed("omikuji_share_view"), "양성 대조: 동의한 문맥의 omikuji_share_view 수").toHaveLength(1);

    swapToDeniedDocument(ga4);
    const nav = installNavigation();
    const denied = await renderDaeun(world, "denied");
    const save = one(denied.container, key("02.save_image"), "(9) 02.save_image");
    const cta = one(denied.container, key("02.main_path"), "(9) 02.main_path");
    reveal(save, 0.4);
    reveal(save, 0.6);
    reveal(save, 0.6);
    reveal(cta, 0.6);
    reveal(cta, 0.6);
    await press(save);
    await pause(120);
    await press(one(denied.container, key("02.copy_link"), "(9) 02.copy_link"));
    await pause(120);
    await press(cta);
    await until(() => nav.navigated().length >= 1);

    expect(ga4Total(), "(9) GA4 요청 합").toBe(0);
    for (const name of FOUR) expect(viewEventCount(name), `(9) dataLayer 의 ${name} 항목 수`).toBe(0);
    expect(nav.navigated(), "(9) 이동 수").toHaveLength(1);
    expect(pathOf(nav.navigated()[0] ?? ""), "(9) 이동한 경로").toBe(BIRTH_KO);
  });
});
