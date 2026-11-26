// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 길·보통 결과 화면의 본편 길 인수 시험이다. TC-epic-20261119-i3-004 를 다룬다(oracle: widget, observes: EVT-epic-20261119-i3-02·06, baseline: green).
 * 대운·중운·소운·보통 결과에 본편 길이 정확히 하나 있다.
 * 절반 이상 보이면 보기 이벤트가 한 번 나가고 누르면 누름 이벤트가 한 번 나간 뒤 생년월일 입력 화면으로 이동하는지 본다.
 * 동의를 거부한 문맥에서는 두 이벤트의 GA4 요청이 0 이어야 한다.
 *
 * 앞 증분이 만든 동작이고 이 증분이 바꾸지 않아 쓰는 시점에 green 이다. 새 안내 문단 Key 와 사이트 바닥 붙이기는 쓰지 않는다.
 * 결과 화면 요소만 머리·바닥 없이 그린다. 이벤트 순서는 GA4 대역 호출과 이동을 한 기록에 쌓아 견준다.
 * 저장소는 `db: 'memory'` 만 쓴다. 경우는 `runSteps` 로 차례로 돌아 앞 경우가 실패해도 뒤 경우가 돈다.
 */

import { cleanup, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DAY0, NON_HYUNG, T0, type Grade } from "../epic-20261119/support/constants";
import {
  PROD_ORIGIN,
  TOKEN_A,
  allByKey,
  clearAllCookies,
  flush,
  freshDocument,
  ga4Total,
  installGa4,
  installIntersectionObserver,
  installNavigation,
  installRequestCounters,
  makeWorld,
  norm,
  pathOf,
  renderResult,
  resetAnalyticsDoubles,
  resetFakeServers,
  resetWidgetWorld,
  reveal,
  runSteps,
  seed,
  softChecks,
  until,
  userParams,
  watchGa4Fetch,
} from "../epic-20261119/support/kit";
import { createEventLog, type EventLog } from "../omikuji-draw-i5/support/ga4";

vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261119/support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../epic-20261119/support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../epic-20261119/support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  window.sessionStorage.clear();
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetWidgetWorld();
  resetAnalyticsDoubles();
  freshDocument();
  clearAllCookies();
});

const E_MAIN = "ux.epic_20261119_i2.02.main_path";

const BUY_PARTS = ["/checkout", "/pay", "purchase", "/result/pay"];
const MAIN_PATH_TEXT = "생년월일로 교차운세 보기";

/** 본편 길 누름 이벤트 기록이 이동 기록(`router.replace`·`router.push`·`location.assign`) 가운데 가장 이른 것보다 앞이다. */
function clickBeforeMove(log: EventLog): boolean {
  const click = log.indexOf("gtag.omikuji_saju_cta_click");
  const moves = ["router.replace", "router.push", "location.assign"].map((kind) => log.indexOf(kind)).filter((index) => index >= 0);
  return click >= 0 && moves.length > 0 && click < Math.min(...moves);
}

/** 앞 경우가 남긴 화면·대역·쿠키를 걷는다. */
function freshStart(): void {
  cleanup();
  resetWidgetWorld();
  resetAnalyticsDoubles();
  freshDocument();
  clearAllCookies();
}

/** 오늘 1회차 `grade` 기록이 든 세계를 만들고 결과 화면 요소만 그린다. 이동 기록·화면 진입 관찰자를 놓는다. */
async function openResult(grade: Grade, log: EventLog | undefined, consent?: "denied") {
  installIntersectionObserver();
  const nav = installNavigation(log);
  const world = makeWorld("memory", T0);
  await seed(world, { grade, token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
  const view = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 }, consent);
  return { nav, view };
}

describe("TC-epic-20261119-i3-004 길·보통 결과의 본편 길", () => {
  it("TC-epic-20261119-i3-004 대운·중운·소운·보통 결과에는 본편 길이 정확히 하나 있고 절반 이상 보이면 보기 이벤트가 누르면 누름 이벤트가 grade 하나만 싣고 한 번씩 나간 뒤 생년월일 입력 화면으로 간다", async () => {
    expect([...NON_HYUNG], "머리: 길·보통 단계 넷").toEqual(["daeun", "jungun", "soun", "botong"]);

    await runSteps([
      ...NON_HYUNG.map(
        (grade) =>
          [
            `(가) ${grade} 결과 화면의 본편 길 보기·누름`,
            async () => {
              freshStart();
              const label = `(가) ${grade}`;
              const expected = { grade };
              const log = createEventLog();
              const ga4 = installGa4(log);
              const { nav, view } = await openResult(grade, log);
              await flush();
              const checks = softChecks();

              const mains = allByKey(view.container, E_MAIN);
              const main = mains[0];
              checks.check(`${label} E_MAIN 개수`, () => expect(mains, `${label} E_MAIN 개수`).toHaveLength(1));
              checks.check(`${label} E_MAIN 글`, () => expect(norm(main?.textContent ?? ""), `${label} E_MAIN 글`).toBe(MAIN_PATH_TEXT));
              checks.check(`${label} 본편 길 글 횟수`, () =>
                expect((view.container.textContent ?? "").split(MAIN_PATH_TEXT).length - 1, `${label} 렌더한 글 전체의 「${MAIN_PATH_TEXT}」 횟수`).toBe(1),
              );
              checks.check(`${label} 렌더 직후`, () => {
                expect(ga4.eventsNamed("omikuji_saju_cta_view"), `${label} 렌더 직후 omikuji_saju_cta_view 수`).toHaveLength(0);
                expect(ga4.eventsNamed("omikuji_saju_cta_click"), `${label} 렌더 직후 omikuji_saju_cta_click 수`).toHaveLength(0);
              });
              // 본편 길이 없으면 아래 조작을 이을 대상이 없다. 위 단언 실패는 이미 모았으니 여기서 낸다.
              if (main === undefined) {
                checks.done();
                return;
              }

              const href = main.getAttribute("href") ?? "";
              reveal(main, 0.6);
              checks.check(`${label} 첫 reveal`, () => {
                const views = ga4.eventsNamed("omikuji_saju_cta_view");
                expect(views, `${label} 첫 reveal 뒤 omikuji_saju_cta_view 수`).toHaveLength(1);
                expect(Object.keys(userParams(views[0])).sort(), `${label} omikuji_saju_cta_view 매개변수 키`).toEqual(["grade"]);
                expect(userParams(views[0]), `${label} omikuji_saju_cta_view 매개변수`).toEqual(expected);
              });
              reveal(main, 0.6);
              checks.check(`${label} 두 번째 reveal`, () =>
                expect(ga4.eventsNamed("omikuji_saju_cta_view"), `${label} 두 번째 reveal 뒤 누적 omikuji_saju_cta_view 수`).toHaveLength(1),
              );

              fireEvent.click(main);
              await flush();
              await until(() => nav.navigated().length >= 1);
              checks.check(`${label} 누름`, () => {
                const clicks = ga4.eventsNamed("omikuji_saju_cta_click");
                expect(clicks, `${label} 누름 뒤 omikuji_saju_cta_click 수`).toHaveLength(1);
                expect(Object.keys(userParams(clicks[0])).sort(), `${label} omikuji_saju_cta_click 매개변수 키`).toEqual(["grade"]);
                expect(userParams(clicks[0]), `${label} omikuji_saju_cta_click 매개변수`).toEqual(expected);
              });
              checks.check(`${label} 이벤트 순서`, () => expect(clickBeforeMove(log), `${label} omikuji_saju_cta_click 기록이 이동 기록보다 앞이다`).toBe(true));
              checks.check(`${label} 이동`, () => {
                const moves = nav.navigated();
                expect(moves, `${label} 이동 기록 수`).toHaveLength(1);
                expect(pathOf(moves[0] ?? ""), `${label} 이동 주소가 E_MAIN 의 href 와 같다`).toBe(pathOf(href));
                expect(
                  BUY_PARTS.filter((part) => (moves[0] ?? "").includes(part)),
                  `${label} 이동 주소의 결제 화면 주소 조각`,
                ).toEqual([]);
              });
              checks.done();
            },
          ] as const,
      ),
      [
        "(나) 동의를 거부한 문맥에서 daeun 의 (가)를 되풀이한다",
        async () => {
          freshStart();
          resetFakeServers();
          installRequestCounters();
          const ga4Fetch = watchGa4Fetch();
          const { nav, view } = await openResult("daeun", undefined, "denied");
          const mains = allByKey(view.container, E_MAIN);
          expect(mains, "(나) daeun E_MAIN 개수").toHaveLength(1);
          const main = mains[0] as Element;
          reveal(main, 0.6);
          reveal(main, 0.6);
          fireEvent.click(main);
          await flush();
          await until(() => nav.navigated().length >= 1);
          expect(nav.navigated(), "(나) daeun 이동 수").toHaveLength(1);
          expect(ga4Total() + ga4Fetch.count(), "(나) 두 이벤트의 GA4 요청 합").toBe(0);
        },
      ],
    ]);
  });
});
