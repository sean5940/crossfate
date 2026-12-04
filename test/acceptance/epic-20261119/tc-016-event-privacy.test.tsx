// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 이벤트 개인정보 인수 시험이다. TC-epic-20261119-016 을 다룬다(oracle: widget, observes: EVT-epic-20261119-01·03·04).
 * 뽑기 화면·결과 화면·결과별 공유 페이지에서 나가는 네 이벤트에 허용 키·값 밖의 것도 개인 값도 담기지 않는지 본다.
 * 뽑기 화면은 확정부터 연출 끝까지 가짜 타이머로 지난 뒤 결과를 그린다.
 *
 * 허용 키·값 표(analytics-spec 1절)와 금지 값은 이 파일 안 독립 상수다. 앱의 표(`ANALYTICS_EVENT_PARAM_VALUES`)는 읽지 않는다.
 * 센서 값 숫자는 흔들기 표본의 가속도로 실제 보낸다(`feedShake`). 생년월일·소원 글은 저장소·쿠키·현재 주소의 검색어에 심는다.
 * 뽑기 버튼·저장·공유 버튼은 이 에픽의 새 Key 로 찾고 `one()` 이라 Key 가 없으면 TypeError 가 아니라 단언 실패로 멈춘다.
 * 경우 둘(동의한 문맥의 구조·내용, 동의 거부)은 `runSteps` 한 칸씩이다. 저장소는 `db: 'memory'` 만 쓴다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { renderOmikujiSharedPage } from "@/app/[locale]/omikuji/s/[shareId]/page";
import { SHAKE_TARGET_BASE } from "@/components/omikuji/gauge";
import { createSeededRandom } from "@/server/omikuji/random";
import { verseFor } from "@/server/omikuji/verses";

import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";

import { DAY0, SENSOR_MARKS, T0 } from "./support/constants";
import {
  PROD_ORIGIN,
  TOKEN_A,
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
  seedPrivateTexts,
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

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

// 이미지 저장은 1초 뒤에 `URL.revokeObjectURL` 을 부른다. jsdom 에는 이 함수가 없어서 내려받기 대역을 걷은 뒤 그 타이머가 돌면 던진다.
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
  seedPrivateTexts();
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

const E_SAVE = "ux.epic_20261119.02.save_image";
const E_SHARE = "ux.epic_20261119.02.share_button";
const E_COPY = "ux.epic_20261119.02.copy_link";

/** 시험이 심는 개인 값이다. 테스트 안 독립 상수다. */
const BIRTH = "1991-03-27";
const BIRTH_COMPACT = "19910327";
const WISH = "새 직장에서 인정받고 싶어요";
/** 흔들기 표본의 가속도로 실제 보내는 숫자다(`feedShake` 가 `SENSOR_MARKS` 를 싣는다). */
const SENSOR_X = SENSOR_MARKS[0];
const SENSOR_Y = SENSOR_MARKS[1];

/** 네 이벤트의 허용 키와 값 표다. analytics-spec 1절을 옮긴 독립 상수다. */
const FOUR_EVENTS = ["omikuji_draw", "omikuji_share_view", "omikuji_share", "omikuji_shared_view"] as const;
const ALLOWED_KEYS: Readonly<Record<(typeof FOUR_EVENTS)[number], readonly string[]>> = {
  omikuji_draw: ["grade", "draw_index", "input", "visit"],
  omikuji_share_view: ["grade"],
  omikuji_share: ["grade", "method"],
  omikuji_shared_view: ["grade"],
};
const ALLOWED_VALUES: Readonly<Record<string, readonly string[]>> = {
  grade: ["daeun", "jungun", "soun", "botong", "sohyung", "junghyung", "daehyung"],
  draw_index: ["1", "2", "3"],
  input: ["shake", "alt"],
  visit: ["first", "return", "repeat"],
  method: ["image", "link", "native"],
};
/** 연출 단계 이름이다. 어느 이벤트의 이름·매개변수에도 나오면 안 된다. */
const STAGE_NAMES = ["idle", "shake", "pull", "done"];

type Rec = Awaited<ReturnType<typeof seed>>;

/** 생년월일·소원 글을 `localStorage`·`sessionStorage`·쿠키·현재 주소의 검색어에 심는다. 걷기는 `afterEach` 가 한다. */
function plantPrivateValues(): void {
  for (const storage of [window.localStorage, window.sessionStorage]) {
    storage.setItem("test:e20261119-birth", BIRTH);
    storage.setItem("test:e20261119-birth-compact", BIRTH_COMPACT);
    storage.setItem("test:e20261119-wish", WISH);
  }
  document.cookie = `e20261119_birth=${BIRTH}; path=/`;
  document.cookie = `e20261119_wish=${encodeURIComponent(WISH)}; path=/`;
  window.history.replaceState({}, "", `/omikuji?birth=${BIRTH}&b=${BIRTH_COMPACT}&wish=${encodeURIComponent(WISH)}`);
}

/** 금지 값 목록이다. 시드 기록과 시험 세계의 모든 뽑기 행(뽑기 ID·시조 세 줄·풀이·오늘 해 볼 일)을 담는다. */
async function forbiddenValues(world: OmikujiTestWorld, rec: Rec, shareId: string): Promise<string[]> {
  const values = [BIRTH, BIRTH_COMPACT, WISH, TOKEN_A, rec.drawId, shareId, SENSOR_X, SENSOR_Y];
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

/** 동의 거부 문맥으로 바꾼다. 동의한 대역을 걷고 새 문서처럼 비운 뒤 요청 세기 대역을 놓는다. 가짜 서버도 걷어 `fetch` 를 되돌린다. */
function swapToDeniedDocument(ga4: Ga4Double): void {
  cleanup();
  ga4.restore();
  resetFakeServers();
  freshDocument();
  clearAllCookies();
  installRequestCounters();
}

describe("TC-epic-20261119-016 이벤트 개인정보", () => {
  it("TC-epic-20261119-016 뽑기 화면·결과 화면·결과별 공유 페이지에서 나가는 이벤트에는 허용 키·값 밖의 것도 개인 값도 담기지 않는다", async () => {
    let granted: Ga4Double | null = null;

    await runSteps([
      [
        "(동의) 네 이벤트의 구조와 내용",
        async () => {
          plantPrivateValues();
          const ga4 = installGa4();
          granted = ga4;
          openDrawContext();
          const world = makeWorld("memory", T0);
          const rec = await seed(world, { grade: "junghyung", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
          const ss = await sid(world, rec);
          fakeServer({ world, random: createSeededRandom(5), token: TOKEN_A });

          // (1) 뽑기 화면: 센서 값을 실은 흔들기로 연출 끝까지 지난 뒤 결과를 그린다
          const target = await drawVia({ via: "shake", remaining: 2, lastResultPath: `/omikuji/result/${DAY0}/1`, shakeTotal: 2 * SHAKE_TARGET_BASE });
          await renderResult(world, TOKEN_A, target);
          await flush();
          cleanup();

          // (2) 결과 화면: 저장 버튼이 보이고 저장·링크 복사·시스템 공유를 한 번씩 한다
          const doubles = placeResultDoubles({ share: "resolve" });
          const view = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 });
          const save = one(view.container, E_SAVE, "(2) 저장 버튼");
          reveal(save, 0.6);
          await press(save);
          await until(() => doubles.download.clicks.length >= 1 && ga4.eventsNamed("omikuji_share").length >= 1);
          await press(one(view.container, E_COPY, "(2) 링크 복사 버튼"));
          await until(() => ga4.eventsNamed("omikuji_share").length >= 2);
          await press(one(view.container, E_SHARE, "(2) 공유 버튼"));
          await until(() => ga4.eventsNamed("omikuji_share").length >= 3);
          cleanup();

          // (3) 결과별 공유 페이지
          render(await expectOk(() => renderOmikujiSharedPage({ locale: "ko", shareId: ss }, pd(world, null)), "(3) 공유 페이지 진입점"));
          await flush();

          // ① 구조
          const counts = FOUR_EVENTS.map((name) => ga4.eventsNamed(name).length);
          expect(counts.map((count) => count >= 1), `① 네 이벤트가 1건 이상(${counts.join(",")})`).toEqual([true, true, true, true]);
          expect(ga4.eventsNamed("omikuji_share"), "① omikuji_share 수").toHaveLength(3);
          expect(ga4.eventsNamed("omikuji_shared_view").map(userParams), "① omikuji_shared_view").toEqual([{ grade: "junghyung" }]);
          for (const name of FOUR_EVENTS) {
            for (const call of ga4.eventsNamed(name)) {
              const params = userParams(call);
              expect(Object.keys(params), `① ${name} 의 키에 grade 가 있다`).toContain("grade");
              for (const [paramKey, value] of Object.entries(params)) {
                expect(ALLOWED_KEYS[name], `① ${name} 의 키`).toContain(paramKey);
                expect(ALLOWED_VALUES[paramKey] ?? [], `① ${name}.${paramKey} 값`).toContain(value);
              }
            }
          }
          for (const call of ga4.events()) {
            expect(STAGE_NAMES, `① 이벤트 이름 ${String(call.name)} 이 연출 단계 이름이 아니다`).not.toContain(call.name);
            for (const [paramKey, value] of Object.entries(userParams(call))) {
              expect(STAGE_NAMES, `① ${String(call.name)} 의 키 ${paramKey} 가 연출 단계 이름이 아니다`).not.toContain(paramKey);
              expect(paramKey, `① ${String(call.name)} 의 키가 data-stage 가 아니다`).not.toBe("data-stage");
              // `input` 의 허용 값 `shake` 는 뽑는 방법의 이름이라 단계 이름과 글자만 같다. 값 표 단언이 `input` 의 값을 `shake`·`alt` 로 묶는다.
              if (paramKey !== "input") expect(STAGE_NAMES, `① ${String(call.name)}.${paramKey} 값이 연출 단계 이름이 아니다`).not.toContain(value);
            }
          }

          // ② 내용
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
          expect(granted, "(거부) 동의한 문맥의 대역").not.toBeNull();
          swapToDeniedDocument(granted as unknown as Ga4Double);
          plantPrivateValues();
          openDrawContext();
          const world = makeWorld("memory", T0);
          const rec = await seed(world, { grade: "junghyung", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
          const ss = await sid(world, rec);
          fakeServer({ world, random: createSeededRandom(5), token: TOKEN_A });
          const ga4Fetch = watchGa4Fetch();

          // (1) 뽑기 화면
          const target = await drawVia({ via: "shake", remaining: 2, lastResultPath: `/omikuji/result/${DAY0}/1`, shakeTotal: 2 * SHAKE_TARGET_BASE, consent: "denied" });
          await renderResult(world, TOKEN_A, target, "denied");
          await flush();
          cleanup();

          // (2) 결과 화면
          const doubles = placeResultDoubles({ share: "resolve" });
          const view = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 }, "denied");
          const save = one(view.container, E_SAVE, "(거부) 저장 버튼");
          reveal(save, 0.6);
          await press(save);
          await until(() => doubles.download.clicks.length >= 1);
          await press(one(view.container, E_COPY, "(거부) 링크 복사 버튼"));
          await press(one(view.container, E_SHARE, "(거부) 공유 버튼"));
          await pause(60);
          cleanup();

          // (3) 결과별 공유 페이지
          renderWithConsent(await expectOk(() => renderOmikujiSharedPage({ locale: "ko", shareId: ss }, pd(world, null)), "(거부) 공유 페이지 진입점"), {
            locale: "ko",
            initialConsent: "denied",
          });
          await flush();
          await pause(60);

          expect(doubles.download.clicks, "(거부) 문맥에서도 저장은 끝난다").toHaveLength(1);
          expect(ga4Total() + ga4Fetch.count(), "(거부) 문맥 GA4 요청 합").toBe(0);
        },
      ],
    ]);
  });
});
