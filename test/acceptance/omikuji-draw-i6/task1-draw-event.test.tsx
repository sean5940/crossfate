// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 뽑기 이벤트 인수 시험이다. TC-omikuji-draw-i6-006 을 다룬다(oracle: widget, baseline: green).
 * 뽑기를 확정해 결과가 처음 그려질 때 omikuji_draw 가 정해진 키와 값으로 한 번 나가는지 본다.
 * 새로고침 지난 날짜 동의 전에는 나가지 않고 소리를 켜는 누름도 이벤트를 만들지 않는지 본다.
 * 이 증분이 바꾸지 않는 동작이라 쓰자마자 통과한다.
 *
 * 머리 단언은 이 TC 가 쓰는 `ANALYTICS_EVENT_PARAMS.omikuji_draw` 와 그 값 표만 견준다.
 * 소리 켜짐이 저장된 방문은 `localStorage` 에 `'on'` 을 둬서 만든다. 소리 토글은 Key 후보 목록에서 정확히 하나를 찾는다.
 * 이벤트를 안 보내는 쪽(동의 거부)은 같은 `it` 안에서 동의한 문맥이 같은 조작으로 1건을 보내는 것을 먼저 본다.
 * 저장소는 `db: 'memory'` 만 쓴다.
 */

import { cleanup, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SOUND_PREF_KEY } from "@/components/omikuji/sound";
import { ANALYTICS_EVENT_PARAMS, ANALYTICS_EVENT_PARAM_VALUES } from "@/lib/analytics/events";
import { createSeededRandom } from "@/test-support/seeded-random";
import { verseFor } from "@/server/omikuji/verses";

import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";

import { DAY0, DAY1, GRADES, SOUND_KEYS, T0, T1, TOKEN_A } from "./support/constants";
import { fakeServer, resetFakeServers, type FakeServer } from "./support/fake-server";
import { clearAllCookies, freshDocument, ga4Total, installGa4, installRequestCounters, resetAnalyticsDoubles, userParams, viewEventCount, type Ga4Double } from "./support/ga4";
import {
  flushMount,
  installIntersectionObserver,
  installMotion,
  installNavigation,
  installSoundDouble,
  resetWidgetWorld,
  seedPrivateTexts,
  useFakeClock,
  watchGa4Fetch,
} from "./support/browser";
import { oneOfKeys } from "./support/keys";
import { drawViaPanel } from "./support/tc-helpers";
import { pause, renderPanel, renderResult } from "./support/ui";
import { makeWorld, seed, type OmikujiTestWorld } from "./support/world";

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
  window.localStorage.clear();
  seedPrivateTexts();
  installResizeObserverStub();
});

afterEach(() => {
  resetWidgetWorld();
  resetAnalyticsDoubles();
  resetResizeObserverStub();
  freshDocument();
  clearAllCookies();
  window.localStorage.clear();
});

type ParamTable = Readonly<Record<string, readonly string[] | undefined>>;
type ValueTable = Readonly<Record<string, Readonly<Record<string, readonly string[]>> | undefined>>;
// 인수 경로는 tsconfig 밖이라 표를 느슨한 꼴로 읽는다.
const PARAMS = ANALYTICS_EVENT_PARAMS as unknown as ParamTable;
const VALUES = ANALYTICS_EVENT_PARAM_VALUES as unknown as ValueTable;

const T006 =
  "TC-omikuji-draw-i6-006 뽑기를 확정해 결과가 처음 그려질 때 omikuji_draw 가 정해진 키·값으로 한 번 나가고 첫 뽑기는 first 이며 다음 날 다시 뽑으면 return 이고 새로고침·지난 날짜·동의 전에는 나가지 않으며 소리를 켜는 누름은 이벤트를 만들지 않는다";
const DRAW_KEYS = ["grade", "draw_index", "input", "visit", "render"];

/** 머리: 뽑기 이벤트의 매개변수 이름과 visit·input 값 표가 계획 값과 같다. */
function expectHead006(): void {
  expect(PARAMS.omikuji_draw, "머리: ANALYTICS_EVENT_PARAMS.omikuji_draw").toEqual(DRAW_KEYS);
  expect([...(VALUES.omikuji_draw?.visit ?? [])].sort(), "머리: omikuji_draw.visit").toEqual(["first", "repeat", "return"]);
  expect([...(VALUES.omikuji_draw?.input ?? [])].sort(), "머리: omikuji_draw.input").toEqual(["alt", "shake"]);
}

/** 흔들기와 누르고 있기를 쓰는 문맥이다: 안드로이드 센서 이동 기록 화면 진입 관찰자 가짜 타이머 소리 대역. 시각은 `now` 다. */
function openDrawContext(now: string): void {
  installNavigation();
  installMotion("available-android");
  installIntersectionObserver();
  installSoundDouble();
  useFakeClock();
  vi.setSystemTime(new Date(now));
}

/** 동의 거부 문맥으로 바꾼다. 동의한 대역을 걷고 새 문서처럼 비운 뒤 요청 세기 대역을 놓는다. 가짜 서버도 걷어 `fetch` 를 되돌린다. */
function swapToDeniedDocument(ga4: Ga4Double): void {
  cleanup();
  ga4.restore();
  resetFakeServers();
  freshDocument();
  clearAllCookies();
  installRequestCounters();
}

/** 저장소에서 `kstDay`·`drawIndex` 행의 단계다. */
async function gradeOf(world: OmikujiTestWorld, kstDay: string, drawIndex: number): Promise<string | undefined> {
  return (await world.store.listDrawRows()).find((row) => row.kstDay === kstDay && row.drawIndex === drawIndex)?.grade;
}

/** `omikuji_draw` 매개변수 값이 `TOKEN_A`·단지 토큰·행의 뽑기 ID·시조 세 줄·풀이 어느 것과도 같지 않고 담지도 않는다. */
async function expectNoDrawIdentifiers(ga4: Ga4Double, world: OmikujiTestWorld, server: FakeServer): Promise<void> {
  const token = server.token();
  expect(token === null || token === "", "발급 응답으로 단지에 든 토큰이 비어 있다").toBe(false);
  const needles = [TOKEN_A, token as string];
  const rows = await world.store.listDrawRows();
  expect(rows.length, "견줄 뽑기 행 수").toBeGreaterThan(0);
  for (const row of rows) {
    needles.push(row.drawId);
    const verse = verseFor(row.grade, row.verseNo);
    if (verse !== null) needles.push(verse.chojang, verse.jungjang, verse.jongjang, verse.reading);
  }
  const values = ga4.eventsNamed("omikuji_draw").flatMap((call) => Object.values(userParams(call)).map(String));
  expect(values.length, "견줄 매개변수 값 수").toBeGreaterThan(0);
  for (const value of values) for (const needle of needles) expect(value === needle || value.includes(needle), `omikuji_draw 매개변수 값 ${value} 이 ${needle.slice(0, 8)} 와 같거나 담지 않는다`).toBe(false);
}

describe("TC-omikuji-draw-i6-006 omikuji_draw", () => {
  it(`${T006} (가)(나)(다)`, async () => {
    expectHead006();
    const ga4 = installGa4();
    openDrawContext(T0);
    // 소리 켜짐이 저장된 방문이다.
    window.localStorage.setItem(SOUND_PREF_KEY, "on");
    const world = makeWorld("memory", T0);
    const server = fakeServer({ world, random: createSeededRandom(5) });

    // (가) 흔들기로 첫 뽑기
    const target1 = await drawViaPanel({ via: "shake", remaining: 3, lastResultPath: null });
    expect(ga4.eventsNamed("omikuji_draw"), "(가) 패널 단계의 omikuji_draw 수").toHaveLength(0);
    await renderResult(world, server.token(), target1);
    await flushMount();
    const g1 = await gradeOf(world, DAY0, 1);
    expect(g1, "(가) 저장소 행의 단계").toBeDefined();
    expect(GRADES as readonly string[], "(가) 단계 값").toContain(g1);
    const first = ga4.eventsNamed("omikuji_draw");
    expect(first, "(가) 결과 첫 렌더 뒤 omikuji_draw 수").toHaveLength(1);
    expect(Object.keys(userParams(first[0])).sort(), "(가) omikuji_draw 사용자 정의 매개변수 키").toEqual([...DRAW_KEYS].sort());
    expect(userParams(first[0]), "(가) omikuji_draw 매개변수").toEqual({ grade: g1, draw_index: "1", input: "shake", visit: "first", render: expect.any(String) });
    cleanup();
    await renderResult(world, server.token(), target1);
    await flushMount();
    expect(ga4.eventsNamed("omikuji_draw"), "(가) 새로고침 렌더 뒤 누적 omikuji_draw 수").toHaveLength(1);
    cleanup();

    // (나) 같은 날 꾹 눌러서 둘째 뽑기
    const target2 = await drawViaPanel({ via: "hold", remaining: 2, lastResultPath: `/omikuji/result/${DAY0}/1` });
    await renderResult(world, server.token(), target2);
    await flushMount();
    const g2 = await gradeOf(world, DAY0, 2);
    const second = ga4.eventsNamed("omikuji_draw");
    expect(second, "(나) 둘째 결과 첫 렌더 뒤 누적 omikuji_draw 수").toHaveLength(2);
    expect(userParams(second[1]), "(나) 둘째 omikuji_draw 매개변수").toEqual({ grade: g2, draw_index: "2", input: "alt", visit: "repeat", render: expect.any(String) });
    cleanup();

    // (다) 다음 날 첫 뽑기
    world.clock.set(new Date(T1));
    vi.setSystemTime(new Date(T1));
    const target3 = await drawViaPanel({ via: "hold", remaining: 3, lastResultPath: null });
    expect(target3, "(다) 결과 주소").toEqual({ day: DAY1, n: 1 });
    await renderResult(world, server.token(), target3);
    await flushMount();
    const g3 = await gradeOf(world, DAY1, 1);
    const third = ga4.eventsNamed("omikuji_draw");
    expect(third, "(다) 다음 날 결과 첫 렌더 뒤 누적 omikuji_draw 수").toHaveLength(3);
    const params3 = userParams(third[2]);
    expect({ grade: params3.grade, draw_index: params3.draw_index, visit: params3.visit }, "(다) 셋째 omikuji_draw 매개변수").toEqual({ grade: g3, draw_index: "1", visit: "return" });
    expect(["shake", "alt"], "(다) input 값").toContain(params3.input);

    for (const call of third) {
      const keys = Object.keys(userParams(call)).sort();
      expect(keys, `${call.name} 사용자 정의 매개변수 키`).toEqual([...DRAW_KEYS].sort());
      expect(GRADES as readonly string[], `${call.name} grade 값`).toContain(userParams(call).grade);
    }
    await expectNoDrawIdentifiers(ga4, world, server);
  });

  it(`${T006} (라)`, async () => {
    expectHead006();
    const ga4 = installGa4();
    installNavigation();
    installIntersectionObserver();
    const world = makeWorld("memory", T0);
    await seed(world, { grade: "junghyung", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
    world.clock.set(new Date(T1));
    window.sessionStorage.clear();

    await renderResult(world, TOKEN_A, { day: DAY0, n: 1 });
    await flushMount();
    await pause(30);

    expect(ga4.eventsNamed("omikuji_draw"), "(라) 지난 날짜 결과 렌더 전체의 omikuji_draw 수").toHaveLength(0);
  });

  it(`${T006} (마)`, async () => {
    expectHead006();
    const ga4 = installGa4();
    openDrawContext(T0);
    window.localStorage.setItem(SOUND_PREF_KEY, "on");

    // 양성 대조: 동의한 문맥에서는 같은 조작이 1건을 보낸다.
    const controlWorld = makeWorld("memory", T0);
    const controlServer = fakeServer({ world: controlWorld, random: createSeededRandom(5) });
    const controlTarget = await drawViaPanel({ via: "shake", remaining: 3, lastResultPath: null });
    await renderResult(controlWorld, controlServer.token(), controlTarget);
    await flushMount();
    expect(ga4.eventsNamed("omikuji_draw"), "양성 대조: 동의한 문맥의 omikuji_draw 수").toHaveLength(1);

    swapToDeniedDocument(ga4);
    const world = makeWorld("memory", T0);
    const server = fakeServer({ world, random: createSeededRandom(5) });
    // 가짜 서버가 요청 세기 대역의 fetch 를 덮으므로 GA4 주소로 가는 fetch 는 그 위에서 따로 센다.
    const ga4Fetch = watchGa4Fetch();
    const target = await drawViaPanel({ via: "shake", remaining: 3, lastResultPath: null, consent: "denied" });
    await renderResult(world, server.token(), target, "denied");
    await flushMount();
    await pause(60);

    expect(await world.store.listDrawRows(), "(마) 거부 문맥에서 발급된 행").toHaveLength(1);
    expect(ga4Total() + ga4Fetch.count(), "(마) GA4 요청 합").toBe(0);
    expect(viewEventCount("omikuji_draw"), "(마) dataLayer 의 omikuji_draw 항목 수").toBe(0);
  });

  it(`${T006} (바)`, async () => {
    expectHead006();
    const ga4 = installGa4();
    openDrawContext(T0);
    window.localStorage.clear();
    const world = makeWorld("memory", T0);
    fakeServer({ world, random: createSeededRandom(5) });

    // 소리가 꺼진 새 패널에서 토글만 누른다.
    const panel = await renderPanel({ remaining: 3, lastResultPath: null });
    await flushMount();
    const before = ga4.events().length;
    fireEvent.click(oneOfKeys(panel.container, SOUND_KEYS, "(바) 소리 토글"));
    await flushMount();

    expect(window.localStorage.getItem(SOUND_PREF_KEY), "(바) 토글을 누른 뒤 저장된 값").toBe("on");
    expect(ga4.events().length - before, "(바) 토글을 누른 뒤 늘어난 이벤트 수").toBe(0);
    expect(ga4.eventsNamed("omikuji_draw"), "(바) omikuji_draw 수").toHaveLength(0);
  });
});
