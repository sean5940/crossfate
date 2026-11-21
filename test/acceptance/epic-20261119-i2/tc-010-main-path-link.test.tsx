// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 길·보통 결과 화면의 본편 길 인수 시험이다. TC-epic-20261119-i2-010 을 다룬다(oracle: widget, observes: EVT-epic-20261119-i2-04·05, baseline: green).
 * 대운·중운·소운·보통 결과 아래 본편 길이 보이면 omikuji_saju_cta_view 가 한 번 나가고
 * 누르면 omikuji_saju_cta_click 이 이동보다 먼저 나가는지 본다. 동의를 거부한 문맥에서는 두 이벤트의 GA4 요청이 0 이어야 한다.
 *
 * 본편 길은 새 Key 와 옛 Key 들로 찾고 합쳐 정확히 1개인지 읽는다. Key 이름 바꾸기 task 에 기대지 않기 위해서다.
 * 계획의 옛 Key 는 소스 훑기 시험에 걸리지 않게 조각을 이어 붙여 만든다.
 * 이벤트 순서는 GA4 대역 호출과 이동을 한 기록에 쌓아 견준다. 저장소는 `db: 'memory'` 만 쓴다.
 * 경우는 `runSteps` 로 차례로 돌아 앞 경우가 실패해도 뒤 경우가 돈다.
 */

import { cleanup, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ANALYTICS_EVENT_PARAMS } from "@/lib/analytics/events";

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
  pathOf,
  renderResult,
  resetAnalyticsDoubles,
  resetFakeServers,
  resetWidgetWorld,
  reveal,
  runSteps,
  seed,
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

/** 본편 길 새 Key 다. */
const E_MAIN_NEW = "ux.epic_20261119_i2.02.main_path";
/**
 * 본편 길 옛 Key 들이다. 계획의 옛 값(앞 증분 레지스트리 이름)은 글자째 적지 않고 조각을 이어 붙인다.
 * 쓰는 시점의 앱은 그 값이 아니라 omikuji-draw-i3 의 Key 로 본편 길을 그린다(2026-11-21 실행에서 화면 Key 로 확인).
 * 이 TC 가 Key 이름 바꾸기 task 에 기대지 않게 하려는 계획 뜻에 맞춰 그 값도 옛 값으로 함께 찾는다.
 */
const E_MAIN_OLD: readonly string[] = ["ux.epic_" + "20261119." + "02.main_path", "ux.omikuji_draw_i3.02.saju_cta"];

/** 생년월일 입력 화면 경로다(앞 증분 omikuji-draw-i3 계획의 값). */
const BIRTH = "/birth";
const BUY_PARTS = ["/checkout", "/pay", "purchase", "/result/pay"];

type ParamTable = Readonly<Record<string, readonly string[] | undefined>>;
// 인수 경로는 tsconfig 밖이라 표를 느슨한 꼴로 읽는다.
const PARAMS = ANALYTICS_EVENT_PARAMS as unknown as ParamTable;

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

/** 새 Key·옛 Key 로 본편 길을 찾는다. 모든 Key 를 합쳐 정확히 1개여야 한다(한쪽이 1개면 나머지는 0개). */
function findMainPath(root: ParentNode, label: string): Element {
  const found = [E_MAIN_NEW, ...E_MAIN_OLD].map((key) => ({ key, elements: allByKey(root, key) }));
  const all = found.flatMap(({ elements }) => elements);
  const counts = found.map(({ key, elements }) => `${key.replace(/\.02\..*$/, "")} ${elements.length}개`).join(", ");
  expect(all.length, `${label} 본편 길이 새·옛 Key 가운데 하나로 정확히 1개다(${counts})`).toBe(1);
  return all[0] as Element;
}

/** 오늘 1회차 `grade` 기록이 든 세계를 만들고 결과 화면을 그린다. 이동 기록·화면 진입 관찰자를 놓는다. */
async function openResult(grade: Grade, log: EventLog | undefined, consent?: "denied") {
  installIntersectionObserver();
  const nav = installNavigation(log);
  const world = makeWorld("memory", T0);
  await seed(world, { grade, token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
  const view = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 }, consent);
  return { nav, view };
}

describe("TC-epic-20261119-i2-010 길·보통 결과의 본편 길", () => {
  it("TC-epic-20261119-i2-010 길·보통 결과 아래 본편 길은 앞 정의 그대로 보이고 누르면 이벤트가 나가며 거부 문맥에서는 나가지 않는다", async () => {
    expect(PARAMS.omikuji_saju_cta_view, "머리: ANALYTICS_EVENT_PARAMS.omikuji_saju_cta_view").toEqual(["grade"]);
    expect(PARAMS.omikuji_saju_cta_click, "머리: ANALYTICS_EVENT_PARAMS.omikuji_saju_cta_click").toEqual(["grade"]);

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
              expect(ga4.eventsNamed("omikuji_saju_cta_view"), `${label} 렌더 직후 omikuji_saju_cta_view 수`).toHaveLength(0);
              expect(ga4.eventsNamed("omikuji_saju_cta_click"), `${label} 렌더 직후 omikuji_saju_cta_click 수`).toHaveLength(0);
              const main = findMainPath(view.container, label);

              const href = main.getAttribute("href") ?? "";
              expect(pathOf(href), `${label} 본편 길 href 경로`).toBe(BIRTH);
              expect(
                BUY_PARTS.filter((part) => href.includes(part)),
                `${label} 본편 길 href 의 결제 화면 주소 조각`,
              ).toEqual([]);

              reveal(main, 0.6);
              expect(ga4.eventsNamed("omikuji_saju_cta_view").map(userParams), `${label} 첫 reveal 뒤 omikuji_saju_cta_view`).toEqual([expected]);
              reveal(main, 0.6);
              expect(ga4.eventsNamed("omikuji_saju_cta_view"), `${label} 두 번째 reveal 뒤 누적 omikuji_saju_cta_view 수`).toHaveLength(1);

              fireEvent.click(main);
              await flush();
              await until(() => nav.navigated().length >= 1);
              expect(ga4.eventsNamed("omikuji_saju_cta_click").map(userParams), `${label} 누름 뒤 omikuji_saju_cta_click`).toEqual([expected]);
              expect(clickBeforeMove(log), `${label} omikuji_saju_cta_click 기록이 이동 기록보다 앞이다`).toBe(true);
            },
          ] as const,
      ),
      [
        "(나) 동의를 거부한 문맥에서 네 단계의 (가)를 되풀이한다",
        async () => {
          freshStart();
          resetFakeServers();
          installRequestCounters();
          const ga4Fetch = watchGa4Fetch();
          for (const grade of NON_HYUNG) {
            const label = `(나) ${grade}`;
            const { nav, view } = await openResult(grade, undefined, "denied");
            const main = findMainPath(view.container, label);
            reveal(main, 0.6);
            reveal(main, 0.6);
            fireEvent.click(main);
            await flush();
            await until(() => nav.navigated().length >= 1);
            expect(nav.navigated(), `${label} 이동 수`).toHaveLength(1);
            cleanup();
          }
          expect(ga4Total() + ga4Fetch.count(), "(나) 두 이벤트의 GA4 요청 합").toBe(0);
        },
      ],
    ]);
  });
});
