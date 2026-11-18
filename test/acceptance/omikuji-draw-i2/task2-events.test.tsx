// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 결과 화면 이벤트 인수 시험이다. TC-omikuji-draw-i2-014·015 를 다룬다(oracle: widget).
 * 014 는 흔들기·누르고 있기로 새로 발급된 결과가 처음 그려질 때만 omikuji_draw 가 정한 매개변수로 1건 나가고 동의하지 않으면 0건인지,
 * 015 는 저장·공유 버튼과 본편 길이 보이면 보기 이벤트가, 저장·복사·시스템 공유와 본편 길 누름 뒤 그 이벤트가 1건씩 나가는지 본다.
 *
 * 머리 단언은 TASK-0a 와 앞 증분이 채운 값(`ANALYTICS_EVENT_PARAMS` 의 뽑기 이벤트·`FRESH_DRAW_KEY`)만 구현과 견준다.
 * 이벤트를 안 보내는 쪽(부정 단언)은 같은 `it` 안에서 동의한 문맥이 같은 조작으로 1건을 보내는 것을 먼저 본다.
 * 동의 거부 문맥은 대역 없이 실제 동의 제공자(`renderWithConsent`)로 돌리고 GA4 요청은 (ㄱ)(ㄴ)(ㄷ) 합으로 센다.
 * `installRequestCounters` 가 `fetch` 를 바꾸므로 가짜 서버는 그 뒤에 놓는다(거부 문맥에서는 (ㄷ) 합이 가짜 서버를 거치지 않은 GA4 주소 호출만 센다).
 */

import { cleanup, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FRESH_DRAW_KEY } from "@/components/omikuji/draw-client";
import { SHAKE_NOISE_FLOOR, SHAKE_TARGET } from "@/components/omikuji/gauge";
import { ANALYTICS_EVENT_PARAMS } from "@/lib/analytics/events";
import { createSeededRandom } from "@/server/omikuji/random";
import { verseFor } from "@/server/omikuji/verses";
import { HOLD_ADVANCE_MS } from "@/test-support/omikuji";

import {
  clearAllCookies,
  freshDocument,
  ga4Total,
  installRequestCounters,
  resetAnalyticsDoubles,
  viewEventCount,
} from "../../../integration_test/acceptance/epic-20261102/support/ga4-count";
import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";

import { BIRTH_KO, DAY0, SHARE_ID_RE, TOKEN_A, key, oldKey } from "./support/constants";
import { fakeServer, resetFakeServers } from "./support/fake-server";
import { installGa4, userParams, type Ga4Double } from "./support/ga4";
import { leaks, pathOf } from "./support/helpers";
import {
  createEventLog,
  flushMount,
  installCanvasDouble,
  installIntersectionObserver,
  installMotion,
  installNavigation,
  pressHold,
  replaceSpy,
  resetWidgetWorld,
  reveal,
  sendMotion,
  shakeEvents,
  useFakeClock,
} from "./support/browser";
import {
  allByKey,
  installClipboardDouble,
  installDownloadDouble,
  installPlatform,
  installShareDouble,
  pause,
  press,
  renderPanel,
  renderResultPage,
  resetTask2Doubles,
  resultTargetOf,
  until,
  type ResultTarget,
} from "./support/task2";
import { watchGa4Fetch } from "./support/task3";
import { makeWorld, seed, type OmikujiTestWorld } from "./support/world";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/google/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

beforeEach(() => {
  window.sessionStorage.clear();
  installResizeObserverStub();
});

afterEach(() => {
  resetTask2Doubles();
  resetWidgetWorld();
  resetAnalyticsDoubles();
  resetResizeObserverStub();
  freshDocument();
  clearAllCookies();
});

type ParamTable = Readonly<Record<string, readonly string[] | undefined>>;
// 인수 경로는 tsconfig 밖이라 표를 느슨한 꼴로 읽는다.
const PARAMS = ANALYTICS_EVENT_PARAMS as unknown as ParamTable;

/** 흔들기 표본 수와 진폭이다. 표본 하나가 게이지에 쌓는 값 10.4321 은 테스트 안 독립 상수다. */
const SHAKE_STEP = 10.4321;
const NEED = Math.ceil(SHAKE_TARGET / SHAKE_STEP);
const AMP = SHAKE_NOISE_FLOOR + SHAKE_STEP;

/** 동의 거부 문맥으로 바꾼다. 동의한 대역을 걷고 새 문서처럼 비운 뒤 (ㄷ) 요청 세기 대역을 놓는다. 가짜 서버도 걷어 `fetch` 를 되돌린다. */
function swapToDeniedDocument(ga4: Ga4Double): void {
  cleanup();
  ga4.restore();
  resetFakeServers();
  freshDocument();
  clearAllCookies();
  installRequestCounters();
}

/** `key` 요소 하나를 낸다. 없으면 단언 실패로 멈춘다. */
function one(root: ParentNode, elementKey: string, label: string): Element {
  const list = allByKey(root, elementKey);
  expect(list, `${label} 개수`).toHaveLength(1);
  return list[0] as Element;
}

// ---- TC-omikuji-draw-i2-014 ----

const T014 = "TC-omikuji-draw-i2-014 흔들기·대체 조작으로 새로 발급된 결과가 처음 그려질 때만 omikuji_draw 가 정한 매개변수로 1건 나가고 동의하지 않으면 0건이다";

/** 머리 단언이다. 뽑기 이벤트의 매개변수 이름과 새 발급 표시 키가 구현의 같은 칸과 글자째 같다. */
function expectHead014(): void {
  expect(PARAMS.omikuji_draw, "머리: ANALYTICS_EVENT_PARAMS.omikuji_draw").toEqual(["grade", "draw_index", "input", "visit"]);
  expect(FRESH_DRAW_KEY, "머리: FRESH_DRAW_KEY").toBe("omikuji:fresh");
}

/** 흔들기·누르고 있기를 쓰는 문맥이다: 안드로이드 센서·이동 기록·가짜 타이머·화면 진입 관찰자. */
function openDrawContext(log?: ReturnType<typeof createEventLog>): void {
  installNavigation(log);
  installMotion("available-android");
  installIntersectionObserver();
  useFakeClock();
}

/**
 * 뽑기 패널에서 한 번 뽑아 `router.replace` 로 간 결과 주소를 날짜·회차로 낸다. 패널은 지우고 낸다.
 * `via` 가 `'shake'` 면 흔들기 시작 뒤 표본을 보내 채우고 `'hold'` 면 누르고 있기로 채운다.
 */
async function drawViaPanel(input: { via: "shake" | "hold"; remaining: number; lastResultPath: string | null; consent?: "denied" }): Promise<ResultTarget> {
  const before = replaceSpy.mock.calls.length;
  const panel = await renderPanel({ remaining: input.remaining, lastResultPath: input.lastResultPath, ...(input.consent === undefined ? {} : { consent: input.consent }) });
  await flushMount();
  if (input.via === "shake") {
    fireEvent.click(one(panel.container, oldKey("01.shake_start"), "누를 old01.shake_start"));
    await flushMount();
    sendMotion(shakeEvents(AMP, NEED + 2));
  } else {
    pressHold(one(panel.container, oldKey("01.hold_button"), "누를 old01.hold_button"), HOLD_ADVANCE_MS);
  }
  const moved = await until(() => replaceSpy.mock.calls.length > before);
  expect(moved, "발급 응답을 받은 뒤 router.replace 가 불린다").toBe(true);
  const target = resultTargetOf(String(replaceSpy.mock.calls.at(-1)?.[0]));
  expect(target, "router.replace 로 간 결과 주소 꼴").not.toBeNull();
  cleanup();
  return target as ResultTarget;
}

/** 이 뽑기의 공유 ID 다. 결과 화면이 붙인 값을 저장소에서 읽는다. 없으면 빈 글이다. */
async function shareIdsOf(world: OmikujiTestWorld): Promise<string[]> {
  return (await world.store.listShareRows()).map((row) => row.shareId);
}

/** `omikuji_draw` 매개변수 값이 토큰·뽑기 ID·공유 ID·시조·풀이·진폭 어느 것과도 같지 않고 담지도 않는다. */
async function expectNoIdentifiers(ga4: Ga4Double, world: OmikujiTestWorld, token: string): Promise<void> {
  const rows = await world.store.listDrawRows();
  const shareIds = await shareIdsOf(world);
  expect(shareIds.length, "공유 ID 가 붙어 있다").toBeGreaterThanOrEqual(1);
  for (const id of shareIds) expect(id, "공유 ID 꼴").toMatch(SHARE_ID_RE);
  const needles = [token, String(AMP), ...shareIds];
  for (const row of rows) {
    needles.push(row.drawId);
    const verse = verseFor(row.grade, row.verseNo);
    if (verse !== null) needles.push(verse.chojang, verse.jungjang, verse.jongjang, verse.reading);
  }
  const values = ga4.eventsNamed("omikuji_draw").flatMap((call) => Object.values(userParams(call)).map(String));
  for (const value of values) {
    for (const needle of needles) {
      expect(value === needle || value.includes(needle), `omikuji_draw 매개변수 값 ${value} 이 ${needle} 와 같거나 담지 않는다`).toBe(false);
    }
  }
}

describe("TC-omikuji-draw-i2-014 omikuji_draw", () => {
  it(`${T014} (가) 흔들기로 첫 뽑기를 하면 결과가 처음 그려질 때 1건이고 새로고침에는 늘지 않는다`, async () => {
    expectHead014();
    const ga4 = installGa4();
    openDrawContext();
    const world = makeWorld("memory");
    const server = fakeServer({ world, random: createSeededRandom(5) });

    const target = await drawViaPanel({ via: "shake", remaining: 3, lastResultPath: null });
    expect(ga4.eventsNamed("omikuji_draw"), "(가) 패널 단계의 omikuji_draw 수").toHaveLength(0);

    await renderResultPage(world, server.token(), "pay", target);
    await flushMount();
    const row = (await world.store.listDrawRows())[0];
    expect(row, "(가) 저장소 행").toBeDefined();
    const first = ga4.eventsNamed("omikuji_draw");
    expect(first, "(가) 결과 첫 렌더 뒤 omikuji_draw 수").toHaveLength(1);
    expect(userParams(first[0]), "(가) omikuji_draw 매개변수").toEqual({ grade: row?.grade, draw_index: "1", input: "shake", visit: "first" });

    cleanup();
    await renderResultPage(world, server.token(), "pay", target);
    await flushMount();
    expect(ga4.eventsNamed("omikuji_draw"), "(가) 새로고침 렌더 뒤 누적 omikuji_draw 수").toHaveLength(1);
    await expectNoIdentifiers(ga4, world, TOKEN_A);
  });

  it(`${T014} (나) 같은 날 누르고 있기로 둘째 뽑기를 하면 결과가 처음 그려질 때 input alt·visit repeat 로 1건 나간다`, async () => {
    expectHead014();
    const ga4 = installGa4();
    openDrawContext();
    const world = makeWorld("memory");
    await seed(world, { grade: "botong", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
    const server = fakeServer({ world, random: createSeededRandom(5), token: TOKEN_A });

    const target = await drawViaPanel({ via: "hold", remaining: 2, lastResultPath: `/omikuji/result/${DAY0}/1` });
    await renderResultPage(world, server.token(), "pay", target);
    await flushMount();

    const rows = await world.store.listDrawRows();
    const second = rows.find((row) => row.drawIndex === 2);
    expect(second, "(나) 둘째 뽑기 행").toBeDefined();
    const events = ga4.eventsNamed("omikuji_draw");
    expect(events, "(나) 결과 첫 렌더 뒤 omikuji_draw 수").toHaveLength(1);
    expect(userParams(events[0]), "(나) omikuji_draw 매개변수").toEqual({ grade: second?.grade, draw_index: "2", input: "alt", visit: "repeat" });
    await expectNoIdentifiers(ga4, world, TOKEN_A);
  });

  it(`${T014} (다) 동의를 거부한 문맥에서는 같은 뽑기에도 GA4 요청이 0건이고 동의한 문맥에서는 1건이다`, async () => {
    expectHead014();
    const ga4 = installGa4();
    openDrawContext();

    // 양성 대조: 동의한 문맥에서는 같은 조작이 1건을 보낸다.
    const controlWorld = makeWorld("memory");
    const controlServer = fakeServer({ world: controlWorld, random: createSeededRandom(5) });
    const controlTarget = await drawViaPanel({ via: "shake", remaining: 3, lastResultPath: null });
    await renderResultPage(controlWorld, controlServer.token(), "pay", controlTarget);
    await flushMount();
    expect(ga4.eventsNamed("omikuji_draw"), "양성 대조: 동의한 문맥의 omikuji_draw 수").toHaveLength(1);

    swapToDeniedDocument(ga4);
    const world = makeWorld("memory");
    const server = fakeServer({ world, random: createSeededRandom(5) });
    // 가짜 서버가 요청 세기 대역의 fetch 를 덮으므로 GA4 주소로 가는 fetch 는 그 위에서 따로 센다.
    const ga4Fetch = watchGa4Fetch();
    const target = await drawViaPanel({ via: "shake", remaining: 3, lastResultPath: null, consent: "denied" });
    await renderResultPage(world, server.token(), "pay", target, "denied");
    await flushMount();
    await pause(60);

    expect(await world.store.listDrawRows(), "(다) 거부 문맥에서 발급된 행").toHaveLength(1);
    expect(ga4Total() + ga4Fetch.count(), "(다) GA4 요청 합").toBe(0);
    expect(viewEventCount("omikuji_draw"), "(다) dataLayer 의 omikuji_draw 항목 수").toBe(0);
  });
});

// ---- TC-omikuji-draw-i2-015 ----

const T015 = "TC-omikuji-draw-i2-015 결과 화면의 저장·공유 버튼과 본편 길이 보이면 보기 이벤트가, 저장·복사·시스템 공유와 본편 길 누름 뒤 그 이벤트가 1건씩 나간다";
const FOUR = ["omikuji_share_view", "omikuji_saju_cta_view", "omikuji_saju_cta_click", "omikuji_share"] as const;

/** 머리 단언이다. 결과 화면 이벤트의 매개변수 이름이 구현의 같은 칸과 글자째 같다. */
function expectHead015(): void {
  expect(PARAMS.omikuji_share_view, "머리: omikuji_share_view").toEqual(["grade"]);
  expect(PARAMS.omikuji_saju_cta_view, "머리: omikuji_saju_cta_view").toEqual(["grade"]);
  expect(PARAMS.omikuji_saju_cta_click, "머리: omikuji_saju_cta_click").toEqual(["grade"]);
  expect(PARAMS.omikuji_share, "머리: omikuji_share").toEqual(["grade", "method"]);
}

/** 결과 화면이 쓰는 브라우저 대역(안드로이드·내려받기·클립보드·캔버스)을 놓는다. 공유 대역은 시험이 따로 놓는다. */
function placeResultDoubles(options: { rejectClipboard?: boolean } = {}): void {
  installPlatform("android");
  installDownloadDouble();
  installClipboardDouble(options.rejectClipboard === true ? { reject: true } : {});
  installCanvasDouble();
}

/** `junghyung` 단계 기록 하나를 둔 세계다. */
async function junghyungWorld(): Promise<{ world: OmikujiTestWorld; rec: Awaited<ReturnType<typeof seed>> }> {
  const world = makeWorld("memory");
  const rec = await seed(world, { grade: "junghyung", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
  return { world, rec };
}

function renderJunghyung(world: OmikujiTestWorld, consent?: "denied") {
  return renderResultPage(world, TOKEN_A, "pay", { day: DAY0, n: 1 }, consent);
}

const GRADE = { grade: "junghyung" } as const;

describe("TC-omikuji-draw-i2-015 결과 화면 이벤트", () => {
  it(`${T015} (1)~(6) 보이면 보기 이벤트가 1건씩, 저장·복사·시스템 공유와 본편 길 누름 뒤 이벤트가 1건씩 나간다`, async () => {
    expectHead015();
    const log = createEventLog();
    const nav = installNavigation(log);
    const ga4 = installGa4(log);
    installIntersectionObserver();
    placeResultDoubles();
    const { world, rec } = await junghyungWorld();
    let view = await renderJunghyung(world);

    // (1) 아무것도 보이지 않은 채
    for (const name of FOUR) expect(ga4.eventsNamed(name), `(1) ${name} 수`).toHaveLength(0);

    // (2) 저장 버튼이 절반 이상 보이면 1번, 본편 길이 보이면 1번
    const save = one(view.container, key("02.save_image"), "(2) 02.save_image");
    const cta = one(view.container, key("02.saju_cta"), "(2) 02.saju_cta");
    reveal(save, 0.4);
    expect(ga4.eventsNamed("omikuji_share_view"), "(2) 0.4 뒤 omikuji_share_view 수").toHaveLength(0);
    reveal(save, 0.6);
    expect(ga4.eventsNamed("omikuji_share_view"), "(2) 0.6 첫 번째 뒤 omikuji_share_view 수").toHaveLength(1);
    expect(userParams(ga4.eventsNamed("omikuji_share_view")[0]), "(2) omikuji_share_view 매개변수").toEqual(GRADE);
    reveal(save, 0.6);
    expect(ga4.eventsNamed("omikuji_share_view"), "(2) 0.6 두 번째 뒤 omikuji_share_view 수").toHaveLength(1);
    reveal(cta, 0.6);
    reveal(cta, 0.6);
    expect(ga4.eventsNamed("omikuji_saju_cta_view"), "(2) omikuji_saju_cta_view 수").toHaveLength(1);
    expect(userParams(ga4.eventsNamed("omikuji_saju_cta_view")[0]), "(2) omikuji_saju_cta_view 매개변수").toEqual(GRADE);

    // (3) 이미지 저장을 마치면 image
    await press(save);
    await until(() => ga4.eventsNamed("omikuji_share").length >= 1);
    expect(ga4.eventsNamed("omikuji_share").map(userParams), "(3) 저장을 마친 뒤 omikuji_share").toEqual([{ ...GRADE, method: "image" }]);

    // (4) 링크 복사가 성공하면 link
    await press(one(view.container, key("02.copy_link"), "(4) 02.copy_link"));
    await until(() => ga4.eventsNamed("omikuji_share").length >= 2);
    expect(ga4.eventsNamed("omikuji_share").map(userParams), "(4) 복사를 마친 뒤 omikuji_share").toEqual([
      { ...GRADE, method: "image" },
      { ...GRADE, method: "link" },
    ]);

    // (5) 시스템 공유를 마치면 native
    cleanup();
    const share = installShareDouble({ outcome: "resolve", canShare: true });
    view = await renderJunghyung(world);
    await press(one(view.container, key("02.native_share"), "(5) 02.native_share"));
    await until(() => ga4.eventsNamed("omikuji_share").length >= 3);
    expect(share.calls, "(5) navigator.share 호출 수").toHaveLength(1);
    expect(ga4.eventsNamed("omikuji_share").map(userParams).at(-1), "(5) 공유를 마친 뒤 마지막 omikuji_share").toEqual({ ...GRADE, method: "native" });
    expect(ga4.eventsNamed("omikuji_share"), "(5) omikuji_share 누적 수").toHaveLength(3);

    // (6) 본편 길을 단순 클릭하면 이동보다 먼저 1건
    await press(one(view.container, key("02.saju_cta"), "(6) 02.saju_cta"));
    await until(() => nav.assigned().length >= 1);
    expect(ga4.eventsNamed("omikuji_saju_cta_click").map(userParams), "(6) omikuji_saju_cta_click").toEqual([GRADE]);
    expect(log.isBefore("gtag.omikuji_saju_cta_click", "location.assign"), "(6) omikuji_saju_cta_click 이 location.assign 보다 앞이다").toBe(true);
    expect(nav.assigned(), "(6) location.assign 호출 수").toHaveLength(1);

    // 식별자 대조: 모든 이벤트 매개변수 값
    const shareId = (await world.store.listShareRows()).find((row) => row.drawId === rec.drawId)?.shareId ?? "";
    expect(shareId, "공유 ID 가 붙어 있다").toMatch(SHARE_ID_RE);
    const values = ga4.events().flatMap((call) => Object.values(userParams(call)).map(String));
    for (const value of values) for (const needle of [...leaks(rec), shareId]) expect(value.includes(needle), `이벤트 매개변수 값 ${value} 에 ${needle} 이 없다`).toBe(false);
  });

  it(`${T015} (7) 이미지 만들기 실패·클립보드 거부·공유 시트 닫기에는 omikuji_share 가 0건이다`, async () => {
    expectHead015();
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
    const canvas = installCanvasDouble({ toBlobNull: true });
    view = await renderJunghyung(world);
    await press(one(view.container, key("02.save_image"), "(7) 저장 실패 문맥 02.save_image"));
    await pause(120);
    expect(canvas.blobTypes.length, "(7) 저장에서 toBlob 이 불렸다").toBeGreaterThanOrEqual(1);
    expect(ga4.eventsNamed("omikuji_share"), "(7) 저장 실패 뒤 omikuji_share 수").toHaveLength(0);
    cleanup();

    // 클립보드 거부.
    const clipboard = installClipboardDouble({ reject: true });
    view = await renderJunghyung(world);
    await press(one(view.container, key("02.copy_link"), "(7) 클립보드 거부 문맥 02.copy_link"));
    await pause(120);
    expect(clipboard.writes, "(7) 거부된 클립보드에 쓰려 한 횟수").toHaveLength(1);
    expect(ga4.eventsNamed("omikuji_share"), "(7) 클립보드 거부 뒤 omikuji_share 수").toHaveLength(0);
    cleanup();

    // 공유 시트를 닫으면 AbortError 로 끝난다.
    const share = installShareDouble({ outcome: "abort", canShare: true });
    view = await renderJunghyung(world);
    await press(one(view.container, key("02.native_share"), "(7) 공유 시트 닫기 문맥 02.native_share"));
    await pause(120);
    expect(share.calls, "(7) 시스템 공유 호출 수").toHaveLength(1);
    expect(ga4.eventsNamed("omikuji_share"), "(7) 공유 시트를 닫은 뒤 omikuji_share 수").toHaveLength(0);
  });

  it(`${T015} (8) 동의를 거부한 문맥에서는 네 이벤트의 GA4 요청이 0건이고 본편 길 이동은 그대로다`, async () => {
    expectHead015();
    const ga4 = installGa4();
    installIntersectionObserver();
    installNavigation();
    placeResultDoubles();
    const { world } = await junghyungWorld();

    // 양성 대조: 동의한 문맥에서는 같은 보임이 omikuji_share_view 를 보낸다.
    const control = await renderJunghyung(world);
    reveal(one(control.container, key("02.save_image"), "양성 대조 02.save_image"), 0.6);
    expect(ga4.eventsNamed("omikuji_share_view"), "양성 대조: 동의한 문맥의 omikuji_share_view 수").toHaveLength(1);

    swapToDeniedDocument(ga4);
    const nav = installNavigation();
    const denied = await renderJunghyung(world, "denied");
    const save = one(denied.container, key("02.save_image"), "(8) 02.save_image");
    const cta = one(denied.container, key("02.saju_cta"), "(8) 02.saju_cta");
    reveal(save, 0.4);
    reveal(save, 0.6);
    reveal(save, 0.6);
    reveal(cta, 0.6);
    reveal(cta, 0.6);
    await press(save);
    await pause(120);
    await press(one(denied.container, key("02.copy_link"), "(8) 02.copy_link"));
    await pause(120);
    await press(cta);
    await until(() => nav.assigned().length >= 1);

    expect(ga4Total(), "(8) GA4 요청 합").toBe(0);
    for (const name of FOUR) expect(viewEventCount(name), `(8) dataLayer 의 ${name} 항목 수`).toBe(0);
    expect(nav.assigned(), "(8) location.assign 호출 수").toHaveLength(1);
    expect(pathOf(nav.assigned()[0] ?? ""), "(8) location.assign 인자의 경로").toBe(BIRTH_KO);
  });
});
