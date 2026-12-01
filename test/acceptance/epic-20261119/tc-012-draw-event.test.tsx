// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 뽑기 이벤트 인수 시험이다. TC-epic-20261119-012 를 다룬다(oracle: widget, observes: EVT-epic-20261119-01).
 * 서버가 발급한 뽑기의 결과 화면이 연출을 마치고 처음 그려질 때 omikuji_draw 가 정해진 키·값으로 한 번 나가는지 본다.
 * 연출 중·새로고침·지난 날짜 렌더·동의 거부에서는 나가지 않아야 한다.
 *
 * 허용 매개변수 이름과 값은 analytics-spec 1절을 이 파일 안 상수로 옮겼다. 앱의 표(`ANALYTICS_EVENT_PARAMS`)는 머리에서 그 상수와 견준다.
 * 뽑기 버튼은 이 에픽의 새 Key 로 찾는다(`drawVia`). 연출이 끝나는 시각은 따로 알지 않고 시계를 250ms 씩 앞당기며 이동을 기다린다.
 * 연출 중 관측은 「패널을 그리기 전과 비교해 이벤트 수가 그대로」 로 읽었다. 이전 결과 화면이 낸 이벤트와 섞이지 않게 하려는 것이다.
 * 경우 다섯은 `runSteps` 로 차례로 돌아 앞 경우가 실패해도 뒤 경우가 돈다. (가)(나)(다) 는 한 세계에서 이어진다.
 * 저장소는 `db: 'memory'` 만 쓴다.
 */

import { cleanup, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ANALYTICS_EVENT_PARAMS, ANALYTICS_EVENT_PARAM_VALUES } from "@/lib/analytics/events";
import { SHAKE_TARGET_BASE } from "@/components/omikuji/gauge";
import { createSeededRandom } from "@/server/omikuji/random";
import { verseFor } from "@/server/omikuji/verses";

import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";

import { DAY0, DAY1, GRADES, T0, T1 } from "./support/constants";
import {
  PROD_ORIGIN,
  TOKEN_A,
  clearAllCookies,
  drawVia,
  fakeServer,
  flushMount,
  freshDocument,
  ga4Total,
  installGa4,
  installIntersectionObserver,
  installNavigation,
  installRequestCounters,
  makeWorld,
  one,
  pause,
  renderResult,
  resetAnalyticsDoubles,
  resetFakeServers,
  resetWidgetWorld,
  runSteps,
  seed,
  useFakeClock,
  userParams,
  viewEventCount,
  watchGa4Fetch,
  type FakeServer,
  type Ga4Double,
  type OmikujiTestWorld,
} from "./support/kit";

vi.mock("server-only", async () => (await import("./support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("./support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  window.sessionStorage.clear();
  installResizeObserverStub();
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetWidgetWorld();
  resetAnalyticsDoubles();
  resetResizeObserverStub();
  freshDocument();
  clearAllCookies();
});

const E_SOUND = "ux.epic_20261119_i2.01.sound_toggle";

/** 이벤트 매개변수 이름과 값의 허용 표다(analytics-spec 1절). */
const DRAW_KEYS = ["grade", "draw_index", "input", "visit", "render"];
const INPUT_VALUES = ["alt", "shake"];
const VISIT_VALUES = ["first", "repeat", "return"];

type ParamTable = Readonly<Record<string, readonly string[] | undefined>>;
type ValueTable = Readonly<Record<string, Readonly<Record<string, readonly string[]>> | undefined>>;
// 인수 경로는 tsconfig 밖이라 표를 느슨한 꼴로 읽는다.
const PARAMS = ANALYTICS_EVENT_PARAMS as unknown as ParamTable;
const VALUES = ANALYTICS_EVENT_PARAM_VALUES as unknown as ValueTable;

/** 머리: 뽑기 이벤트의 매개변수 이름과 input·visit 값 표가 이 파일의 허용 표와 같다. */
function expectHead(): void {
  expect(PARAMS.omikuji_draw, "머리: ANALYTICS_EVENT_PARAMS.omikuji_draw").toEqual(DRAW_KEYS);
  expect([...(VALUES.omikuji_draw?.input ?? [])].sort(), "머리: omikuji_draw.input").toEqual(INPUT_VALUES);
  expect([...(VALUES.omikuji_draw?.visit ?? [])].sort(), "머리: omikuji_draw.visit").toEqual(VISIT_VALUES);
}

/** 흔들기·꾹 누르기를 쓰는 문맥이다: 이동 기록·화면 진입 관찰자·가짜 타이머. 시각은 `now` 다. */
function openDrawContext(now: string): void {
  installNavigation();
  installIntersectionObserver();
  useFakeClock();
  vi.setSystemTime(new Date(now));
}

/** 저장소에서 `kstDay`·`drawIndex` 행의 단계다. */
async function gradeOf(world: OmikujiTestWorld, kstDay: string, drawIndex: number): Promise<string | undefined> {
  return (await world.store.listDrawRows()).find((row) => row.kstDay === kstDay && row.drawIndex === drawIndex)?.grade;
}

/**
 * 한 번 뽑는 동안 이벤트가 늘지 않았는지 보며 뽑는다. 뽑기 전 수와 확정 직후·연출 중 관측 때마다의 수를 견준다.
 * 이동 직후(패널을 지운 뒤)의 수도 견준다.
 */
async function drawWatched(ga4: Ga4Double, label: string, input: Parameters<typeof drawVia>[0]): Promise<Awaited<ReturnType<typeof drawVia>>> {
  // three-js-bucket: omikuji_render 는 뽑기 화면 열 때마다 나간다(ADR-0057 2.3). 테스트 계획 N절 권고 (a)
  const baseAll = ga4.events().filter((e) => e.name !== "omikuji_render").length;
  const baseDraw = ga4.eventsNamed("omikuji_draw").length;
  const seenAll: number[] = [];
  const seenDraw: number[] = [];
  const target = await drawVia({
    ...input,
    onStep: () => {
      // three-js-bucket: omikuji_render 는 뽑기 화면 열 때마다 나간다(ADR-0057 2.3). 테스트 계획 N절 권고 (a)
      seenAll.push(ga4.events().filter((e) => e.name !== "omikuji_render").length - baseAll);
      seenDraw.push(ga4.eventsNamed("omikuji_draw").length - baseDraw);
    },
  });
  expect(seenAll.length, `${label} 연출 중 관측 횟수`).toBeGreaterThan(0);
  expect(Math.max(...seenDraw), `${label} 연출 중 omikuji_draw 늘어난 수`).toBe(0);
  expect(Math.max(...seenAll), `${label} 연출 중 모든 이벤트 늘어난 수`).toBe(0);
  expect(ga4.eventsNamed("omikuji_draw").length - baseDraw, `${label} 이동 직후 omikuji_draw 늘어난 수`).toBe(0);
  return target;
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
  for (const value of values) {
    for (const needle of needles) {
      expect(value === needle || value.includes(needle), `omikuji_draw 매개변수 값 ${value} 이 ${needle.slice(0, 8)} 와 같거나 담지 않는다`).toBe(false);
    }
  }
}

/** 사용자 정의 매개변수에 `grade`·`draw_index`·`input` 이 모두 있고 키 집합이 허용 표 안이다. */
function expectDrawKeys(params: Record<string, unknown>, label: string): void {
  const keys = Object.keys(params);
  for (const required of ["grade", "draw_index", "input"]) expect(keys, `${label} 필수 키 ${required}`).toContain(required);
  expect(keys.filter((key) => !DRAW_KEYS.includes(key)), `${label} 허용 표 밖의 키`).toEqual([]);
}

describe("TC-epic-20261119-012 뽑기 이벤트", () => {
  it("TC-epic-20261119-012 서버가 발급한 뽑기의 결과 화면이 연출을 마치고 처음 그려질 때 omikuji_draw 가 정해진 키·값으로 한 번 나가고 연출 중·새로고침·지난 날짜·동의 전에는 나가지 않는다", async () => {
    expectHead();

    const ga4 = installGa4();
    openDrawContext(T0);
    const world = makeWorld("memory", T0);
    const server = fakeServer({ world, random: createSeededRandom(5) });

    await runSteps([
      [
        "(가) 꾹 눌러서 첫 뽑기",
        async () => {
          const target = await drawWatched(ga4, "(가)", {
            via: "hold",
            remaining: 3,
            lastResultPath: null,
            beforeDraw: (root) => {
              const before = ga4.events().length;
              fireEvent.click(one(root, E_SOUND, "소리 토글"));
              expect(ga4.events().length - before, "(가) 소리 토글 누름 뒤 늘어난 이벤트 수").toBe(0);
            },
          });
          await renderResult(world, server.token(), target);
          await flushMount();
          const g1 = await gradeOf(world, DAY0, 1);
          expect(g1, "(가) 저장소 행의 단계").toBeDefined();
          expect(GRADES as readonly string[], "(가) 단계 값").toContain(g1);
          const first = ga4.eventsNamed("omikuji_draw");
          expect(first, "(가) 결과 첫 렌더 뒤 omikuji_draw 수").toHaveLength(1);
          const params = userParams(first[0]);
          expectDrawKeys(params, "(가)");
          expect(GRADES as readonly string[], "(가) grade 값").toContain(params.grade);
          expect(params.grade, "(가) grade 가 저장소 행과 같다").toBe(g1);
          expect(params.draw_index, "(가) draw_index").toBe("1");
          expect(params.input, "(가) input").toBe("alt");
          expect(params.visit, "(가) visit").toBe("first");
          cleanup();
          await renderResult(world, server.token(), target);
          await flushMount();
          expect(ga4.eventsNamed("omikuji_draw"), "(가) 새로고침 렌더 뒤 누적 omikuji_draw 수").toHaveLength(1);
          cleanup();
        },
      ],
      [
        "(나) 같은 날 흔들어 둘째 뽑기",
        async () => {
          const target = await drawWatched(ga4, "(나)", {
            via: "shake",
            remaining: 2,
            lastResultPath: `/omikuji/result/${DAY0}/1`,
            shakeTotal: 2 * SHAKE_TARGET_BASE,
          });
          await renderResult(world, server.token(), target);
          await flushMount();
          const g2 = await gradeOf(world, DAY0, 2);
          const all = ga4.eventsNamed("omikuji_draw");
          expect(all, "(나) 둘째 결과 첫 렌더 뒤 누적 omikuji_draw 수").toHaveLength(2);
          expect(userParams(all[1]), "(나) 둘째 omikuji_draw 매개변수").toEqual({ grade: g2, draw_index: "2", input: "shake", visit: "repeat", render: expect.any(String) });
          cleanup();
        },
      ],
      [
        "(다) 다음 날 첫 뽑기",
        async () => {
          world.clock.set(new Date(T1));
          vi.setSystemTime(new Date(T1));
          const target = await drawWatched(ga4, "(다)", { via: "hold", remaining: 3, lastResultPath: null });
          expect(target, "(다) 결과 주소").toEqual({ day: DAY1, n: 1 });
          await renderResult(world, server.token(), target);
          await flushMount();
          const g3 = await gradeOf(world, DAY1, 1);
          const all = ga4.eventsNamed("omikuji_draw");
          expect(all, "(다) 다음 날 결과 첫 렌더 뒤 누적 omikuji_draw 수").toHaveLength(3);
          const params = userParams(all[2]);
          expect({ grade: params.grade, draw_index: params.draw_index, visit: params.visit }, "(다) 셋째 omikuji_draw 매개변수").toEqual({
            grade: g3,
            draw_index: "1",
            visit: "return",
          });
          expect(INPUT_VALUES, "(다) input 값").toContain(params.input);
          expect(GRADES as readonly string[], "(다) grade 값").toContain(params.grade);
          for (const [index, call] of all.entries()) expectDrawKeys(userParams(call), `(다) ${index + 1}번째`);
          await expectNoDrawIdentifiers(ga4, world, server);
        },
      ],
      [
        "(라) 지난 날짜 결과 화면",
        async () => {
          resetWidgetWorld();
          window.sessionStorage.clear();
          const past = installGa4();
          installNavigation();
          installIntersectionObserver();
          const pastWorld = makeWorld("memory", T0);
          await seed(pastWorld, { grade: "junghyung", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
          pastWorld.clock.set(new Date(T1));
          window.sessionStorage.clear();

          await renderResult(pastWorld, TOKEN_A, { day: DAY0, n: 1 });
          await flushMount();
          await pause(30);

          expect(past.eventsNamed("omikuji_draw"), "(라) 지난 날짜 결과 렌더 전체의 omikuji_draw 수").toHaveLength(0);
        },
      ],
      [
        "(마) 동의 거부",
        async () => {
          resetWidgetWorld();
          window.sessionStorage.clear();
          const granted = installGa4();
          openDrawContext(T0);
          const controlWorld = makeWorld("memory", T0);
          const controlServer = fakeServer({ world: controlWorld, random: createSeededRandom(5) });
          const controlTarget = await drawVia({ via: "hold", remaining: 3, lastResultPath: null });
          await renderResult(controlWorld, controlServer.token(), controlTarget);
          await flushMount();
          // 양성 대조: 동의한 문맥에서는 같은 조작이 1건을 보낸다.
          expect(granted.eventsNamed("omikuji_draw"), "(마) 양성 대조: 동의한 문맥의 omikuji_draw 수").toHaveLength(1);

          cleanup();
          granted.restore();
          resetFakeServers();
          freshDocument();
          clearAllCookies();
          installRequestCounters();
          const deniedWorld = makeWorld("memory", T0);
          const deniedServer = fakeServer({ world: deniedWorld, random: createSeededRandom(5) });
          // 가짜 서버가 요청 세기 대역의 fetch 를 다시 바꿔 놓으므로 GA4 주소로 가는 fetch 는 그 위에서 따로 센다.
          const ga4Fetch = watchGa4Fetch();
          const target = await drawVia({ via: "hold", remaining: 3, lastResultPath: null, consent: "denied" });
          await renderResult(deniedWorld, deniedServer.token(), target, "denied");
          await flushMount();
          await pause(60);

          expect(await deniedWorld.store.listDrawRows(), "(마) 거부 문맥에서 발급된 행").toHaveLength(1);
          expect(ga4Total() + ga4Fetch.count(), "(마) GA4 요청 합").toBe(0);
          expect(viewEventCount("omikuji_draw"), "(마) dataLayer 의 omikuji_draw 항목 수").toBe(0);
        },
      ],
    ]);
  });
});
