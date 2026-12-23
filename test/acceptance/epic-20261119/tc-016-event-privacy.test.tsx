// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 이벤트 개인정보 인수 시험이다. TC-epic-20261119-016 을 다룬다(oracle: widget, observes: EVT-epic-20261119-01·03·04).
 * 뽑기 화면·결과 화면·결과별 공유 페이지에서 나가는 이벤트에 허용 키·값 밖의 것도 개인 값도 담기지 않는지 본다.
 * 뽑기 화면은 연출이 끼어도 이 성질이 유지되는지 보려고 확정부터 연출 끝까지를 가짜 타이머로 지난다.
 *
 * 허용 키·값 표와 금지 값은 이 파일 안 독립 상수다(`ANALYTICS_EVENT_PARAM_VALUES` 를 읽지 않는다).
 * 센서 값은 흔들기 표본의 가속도로 실제 보낸다(`SENSOR_MARKS`). 생년월일·소원 글은 저장소·쿠키·현재 주소의 검색어에 심어 둔다.
 * 연출 단계 이름은 이벤트 이름·매개변수 키·값 어디에도 없어야 한다. 다만 `input` 의 허용 값 `shake` 는 단계 이름과 글자가 같아
 * 값 표가 허용하므로 `input` 칸만 값 검사에서 뺀다.
 * 연출은 시계를 `advanceMs(5000)` 만큼 앞당겨 끝까지 지난다. 뽑기 버튼과 흔들기 표본은 `drawVia` 가 맡는다.
 * 관측 항목(수집·①·②·거부)은 `runSteps` 로 차례로 돌아 앞 항목이 실패해도 뒤 항목이 돈다. 저장소는 `db: 'memory'` 만 쓴다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { renderOmikujiSharedPage } from "@/app/[locale]/santong/s/[shareId]/page";
import { SHAKE_TARGET_BASE } from "@/components/omikuji/gauge";
import { createSeededRandom } from "@/test-support/seeded-random";
import { verseFor } from "@/server/omikuji/verses";

import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";

import { DAY0, SENSOR_MARKS, T0 } from "./support/constants";
import {
  PROD_ORIGIN,
  TOKEN_A,
  advanceMs,
  clearAllCookies,
  drawVia,
  expectOk,
  fakeServer,
  flush,
  freshDocument,
  ga4Total,
  installGa4,
  installIntersectionObserver,
  installNavigation,
  installRequestCounters,
  makeWorld,
  one,
  pause,
  pd,
  placeResultDoubles,
  press,
  renderResult,
  renderWithConsent,
  resetAnalyticsDoubles,
  resetFakeServers,
  resetWidgetWorld,
  reveal,
  runSteps,
  seed,
  sid,
  until,
  useFakeClock,
  userParams,
  watchGa4Fetch,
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

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

// 이미지 저장은 1초 뒤에 `URL.revokeObjectURL` 을 부른다. jsdom 에는 이 함수가 없어 대역을 걷은 뒤 그 타이머가 돌면 던진다.
// 그래서 파일이 도는 동안 빈 함수를 두고 마지막 타이머가 돈 뒤에 걷는다.
const hadRevoke = Object.getOwnPropertyDescriptor(URL, "revokeObjectURL") !== undefined;

beforeAll(() => {
  if (!hadRevoke) Object.defineProperty(URL, "revokeObjectURL", { configurable: true, writable: true, value: () => undefined });
});

afterAll(async () => {
  await new Promise((resolve) => setTimeout(resolve, 1_100));
  if (!hadRevoke) Reflect.deleteProperty(URL, "revokeObjectURL");
});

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
  window.history.replaceState({}, "", "/");
});

const E_SAVE = "ux.epic_20261119_i2.02.save_image";
const E_SHARE = "ux.epic_20261119_i2.02.share_button";
const E_COPY = "ux.epic_20261119_i2.02.copy_link";

/** 시험이 심는 개인 값이다. 서로 겹치지 않는 구별되는 글자다. */
const BIRTH = "1991-03-27";
const BIRTH_COMPACT = "19910327";
const WISH = "새 직장에서 인정받고 싶어요";
/** 흔들기 표본의 가속도로 실제 보내는 숫자다. */
const SENSOR_VALUES = [SENSOR_MARKS[0], SENSOR_MARKS[1]];

/** 네 이벤트의 허용 키와 값 표다. analytics-spec 1절을 옮긴 독립 상수다. */
const FOUR_EVENTS = ["omikuji_draw", "omikuji_share_view", "omikuji_share", "omikuji_shared_view"] as const;
const ALLOWED_KEYS: Readonly<Record<(typeof FOUR_EVENTS)[number], readonly string[]>> = {
  omikuji_draw: ["grade", "draw_index", "input", "visit", "render"],
  omikuji_share_view: ["grade"],
  omikuji_share: ["grade", "method"],
  omikuji_shared_view: ["grade"],
};
const ALLOWED_VALUES: Readonly<Record<string, readonly string[]>> = {
  // 옛 일곱 단계는 옛 기록 결과·공유 화면 몫이고 새 뽑기는 열 단계를 쓴다(ADR-0069 2.7).
  grade: [
    "daeun", "jungun", "soun", "botong", "sohyung", "junghyung", "daehyung",
    "daikichi", "kichi", "chukichi", "shokichi", "hankichi", "suekichi", "sueshokichi", "shokyo", "kyo", "daikyo",
  ],
  draw_index: ["1", "2", "3"],
  input: ["shake", "alt"],
  visit: ["first", "return", "repeat"],
  method: ["image", "link", "native"],
  // 판 배정이 걷혀 비교 판 값은 더 나오지 않는다(ADR-0069 2.9).
  render: ["webgl", "fallback", "svg_only"],
};

/** 연출 단계 이름이다. 이벤트 이름·매개변수 키·값에 나오면 안 된다. */
const STAGE_NAMES = ["idle", "shake", "pull", "done"];

type Rec = Awaited<ReturnType<typeof seed>>;

/** 생년월일·소원 글을 `localStorage`·`sessionStorage`·쿠키·현재 주소의 검색어에 심는다. 걷기는 `afterEach` 가 한다. */
function plantPrivateValues(): void {
  for (const storage of [window.localStorage, window.sessionStorage]) {
    storage.setItem("test:epic-birth", BIRTH);
    storage.setItem("test:epic-birth-compact", BIRTH_COMPACT);
    storage.setItem("test:epic-wish", WISH);
  }
  document.cookie = `epic_birth=${BIRTH}; path=/`;
  document.cookie = `epic_wish=${encodeURIComponent(WISH)}; path=/`;
  window.history.replaceState({}, "", `/santong?birth=${BIRTH}&b=${BIRTH_COMPACT}&wish=${encodeURIComponent(WISH)}`);
}

/** 금지 값 목록이다. 시드 기록과 시험 세계의 모든 뽑기 행(뽑기 ID·시조 세 줄·풀이·오늘 해 볼 일)을 담는다. */
async function forbiddenValues(world: OmikujiTestWorld, rec: Rec, shareId: string): Promise<string[]> {
  const values = [BIRTH, BIRTH_COMPACT, WISH, TOKEN_A, rec.drawId, shareId, ...SENSOR_VALUES];
  const rows = await world.store.listDrawRows();
  expect(rows.some((row) => row.drawId === rec.drawId), "시드 기록이 저장소 행에 있다").toBe(true);
  for (const row of rows) {
    if (!values.includes(row.drawId)) values.push(row.drawId);
    const verse = verseFor(row.grade, row.verseNo);
    expect(verse, `${row.grade} ${row.verseNo} 번 글`).not.toBeNull();
    if (verse !== null) values.push(verse.chojang, verse.jungjang, verse.jongjang, verse.reading, verse.todo);
  }
  return values;
}

/** 흔들기·꾹 누르기를 쓰는 뽑기 문맥이다: 이동 기록·화면 진입 관찰자·가짜 타이머. 시각은 `T0` 다. */
function openDrawContext(): void {
  installNavigation();
  installIntersectionObserver();
  useFakeClock();
  vi.setSystemTime(new Date(T0));
}

/** 결과 화면에서 저장·링크 복사·기기 공유를 한 번씩 한다. `ga4` 가 null 이면 이벤트를 기다리지 않는다(거부 문맥). */
async function useResultButtons(world: OmikujiTestWorld, ga4: Ga4Double | null, consent?: "denied"): Promise<void> {
  const doubles = placeResultDoubles({ share: "resolve" });
  const view = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 }, consent);
  await flush();
  const save = one(view.container, E_SAVE, "결과 화면 이미지 저장 버튼");
  reveal(save, 0.6);
  await press(save);
  await until(() => doubles.download.clicks.length >= 1 && (ga4 === null || ga4.eventsNamed("omikuji_share").length >= 1));
  await press(one(view.container, E_COPY, "결과 화면 링크 복사 버튼"));
  await until(() => ga4 === null || ga4.eventsNamed("omikuji_share").length >= 2);
  await press(one(view.container, E_SHARE, "결과 화면 기기 공유 버튼"));
  await until(() => ga4 === null || ga4.eventsNamed("omikuji_share").length >= 3);
  if (ga4 === null) await pause(60);
  cleanup();
}

describe("TC-epic-20261119-016 이벤트 개인정보", () => {
  it("TC-epic-20261119-016 뽑기 화면·결과 화면·결과별 공유 페이지에서 나가는 이벤트에는 허용 키·값 밖의 것도 개인 값도 담기지 않는다", async () => {
    // 머리: 시험이 쓰는 센서 표식이 서로 다른 두 숫자 글이다.
    expect(new Set(SENSOR_VALUES).size, "머리: 센서 표식 값 수").toBe(2);

    let ga4!: Ga4Double;
    let world!: OmikujiTestWorld;
    let rec!: Rec;
    let ss = "";

    await runSteps([
      [
        "(1)(2)(3) 세 화면에서 이벤트를 모은다",
        async () => {
          plantPrivateValues();
          ga4 = installGa4();
          openDrawContext();
          world = makeWorld("memory", T0);
          rec = await seed(world, { grade: "junghyung", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
          ss = await sid(world, rec);
          fakeServer({ world, random: createSeededRandom(5), token: TOKEN_A });

          // (1) 뽑기 화면: 센서 값을 실은 흔들기로 한 번 뽑고 연출을 끝까지 지나 결과를 그린다.
          const target = await drawVia({ via: "shake", remaining: 2, lastResultPath: `/santong/result/${DAY0}/1`, shakeTotal: 2 * SHAKE_TARGET_BASE });
          await advanceMs(5000);
          await renderResult(world, TOKEN_A, target);
          await flush();
          cleanup();

          // (2) 결과 화면: 저장 버튼이 보이고 저장·링크 복사·기기 공유를 한 번씩 한다.
          await useResultButtons(world, ga4);

          // (3) 결과별 공유 페이지
          render(await expectOk(() => renderOmikujiSharedPage({ locale: "ko", shareId: ss }, pd(world, null)), "(3) 공유 페이지 진입점"));
          await flush();
        },
      ],
      [
        "① 구조",
        () => {
          const counts = FOUR_EVENTS.map((name) => ga4.eventsNamed(name).length);
          expect(counts.map((count) => count >= 1), `① 네 이벤트가 1건 이상(${counts.join(",")})`).toEqual([true, true, true, true]);
          expect(ga4.eventsNamed("omikuji_share"), "① omikuji_share 수").toHaveLength(3);
          expect(ga4.eventsNamed("omikuji_shared_view").map(userParams), "① omikuji_shared_view").toEqual([{ grade: "junghyung" }]);
          for (const name of FOUR_EVENTS) {
            for (const call of ga4.eventsNamed(name)) {
              for (const [paramKey, value] of Object.entries(userParams(call))) {
                expect(ALLOWED_KEYS[name], `① ${name} 의 키`).toContain(paramKey);
                expect(ALLOWED_VALUES[paramKey] ?? [], `① ${name}.${paramKey} 값`).toContain(value);
              }
            }
          }
          for (const call of ga4.events()) {
            expect(STAGE_NAMES, `① 이벤트 이름 ${String(call.name)}`).not.toContain(call.name);
            for (const [paramKey, value] of Object.entries(userParams(call))) {
              expect(STAGE_NAMES, `① ${String(call.name)} 의 매개변수 키 ${paramKey}`).not.toContain(paramKey);
              if (paramKey !== "input") expect(STAGE_NAMES, `① ${String(call.name)}.${paramKey} 값`).not.toContain(value);
            }
          }
        },
      ],
      [
        "② 내용",
        async () => {
          const forbid = await forbiddenValues(world, rec, ss);
          let compared = 0;
          for (const name of FOUR_EVENTS) {
            for (const call of ga4.eventsNamed(name)) {
              const text = JSON.stringify(userParams(call));
              compared += 1;
              for (const value of forbid) expect(text.includes(value), `② ${name} 매개변수 ${text} 에 금지 값 ${value.slice(0, 10)} 이 없다`).toBe(false);
            }
          }
          expect(compared, "② 견준 이벤트 수").toBeGreaterThanOrEqual(6);
        },
      ],
      [
        "(거부) 동의를 거부한 문맥에서는 GA4 요청 합이 0 이다",
        async () => {
          cleanup();
          resetWidgetWorld();
          resetAnalyticsDoubles();
          freshDocument();
          clearAllCookies();
          window.sessionStorage.clear();
          plantPrivateValues();
          const granted = installGa4();
          installIntersectionObserver();
          installNavigation();
          placeResultDoubles();
          const deniedWorld = makeWorld("memory", T0);
          const deniedRec = await seed(deniedWorld, { grade: "junghyung", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
          const deniedSs = await sid(deniedWorld, deniedRec);

          // 양성 대조: 동의한 문맥에서는 같은 보임이 omikuji_share_view 를 보낸다.
          const control = await renderResult(deniedWorld, TOKEN_A, { day: DAY0, n: 1 });
          reveal(one(control.container, E_SAVE, "양성 대조 이미지 저장 버튼"), 0.6);
          expect(granted.eventsNamed("omikuji_share_view"), "양성 대조: 동의한 문맥의 omikuji_share_view 수").toHaveLength(1);

          cleanup();
          granted.restore();
          resetFakeServers();
          freshDocument();
          clearAllCookies();
          installRequestCounters();
          plantPrivateValues();
          openDrawContext();
          fakeServer({ world: deniedWorld, random: createSeededRandom(5), token: TOKEN_A });
          const ga4Fetch = watchGa4Fetch();

          // (1) 뽑기 화면
          const target = await drawVia({ via: "shake", remaining: 2, lastResultPath: `/santong/result/${DAY0}/1`, shakeTotal: 2 * SHAKE_TARGET_BASE, consent: "denied" });
          await advanceMs(5000);
          await renderResult(deniedWorld, TOKEN_A, target, "denied");
          await flush();
          cleanup();

          // (2) 결과 화면
          await useResultButtons(deniedWorld, null, "denied");

          // (3) 결과별 공유 페이지
          renderWithConsent(await expectOk(() => renderOmikujiSharedPage({ locale: "ko", shareId: deniedSs }, pd(deniedWorld, null)), "거부 (3) 공유 페이지 진입점"), {
            locale: "ko",
            initialConsent: "denied",
          });
          await flush();
          await pause(60);

          expect(ga4Total() + ga4Fetch.count(), "거부 문맥 GA4 요청 합").toBe(0);
        },
      ],
    ]);
  });
});
