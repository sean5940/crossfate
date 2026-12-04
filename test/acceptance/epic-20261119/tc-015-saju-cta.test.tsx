// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 본편 길·결제 화면 이벤트 인수 시험이다. TC-epic-20261119-015 를 다룬다(oracle: widget, observes: EVT-epic-20261119-05~08).
 * 결과 아래 본편 길 보기·누름(omikuji_saju_cta_view·omikuji_saju_cta_click)과 상세 결제 화면 이벤트(checkout_view·purchase_button_click)가
 * 앞 정의 그대로 나가고 거부 문맥에서는 나가지 않는지 본다.
 *
 * 본편 길은 이 에픽의 새 Key(`e.02.main_path`)로 찾는다. 결제 화면의 두 Key 는 원문이 지정한 앞 에픽 값이라 글자째 둔다.
 * 결제 화면은 앞 증분(i5) 결제 화면 시험과 같은 진입점·모듈 대체를 쓴다(`mountFlow`, luck-deep, `opener` 는 `{ kind: 'paid', paymentId }`).
 * 이벤트 순서는 `EventLog` 로 이동 기록·결제창 열기 기록과 견준다. 경우 셋은 `runSteps` 한 칸씩이다. 저장소는 `db: 'memory'` 만 쓴다.
 */

import { cleanup, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { trackEvent } from "@/lib/analytics/client";
import { ANALYTICS_EVENT_PARAMS } from "@/lib/analytics/events";

import { mountFlow, newStartCalls, newStore, PAID_RESULT, recordingOpener } from "../../../integration_test/acceptance/epic-20261102/support/checkout-flow";
import { restoreEnv, stubGlobalLaunchEnv } from "../../../integration_test/acceptance/global-launch/support/switch";
import { FIXTURE_SUBJECTS } from "../../../integration_test/acceptance/open-to-unlock/support/fixtures";
import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import { installBrowserStubs, mountElement, removeBrowserStubs } from "../global-launch/support/b13-15-flow";
import { createEventLog, type EventLog } from "../omikuji-draw-i5/support/ga4";

import { DAY0, T0 } from "./support/constants";
import {
  PROD_ORIGIN,
  TOKEN_A,
  clearAllCookies,
  freshDocument,
  ga4Total,
  installGa4,
  installIntersectionObserver,
  installNavigation,
  installRequestCounters,
  makeWorld,
  one,
  placeResultDoubles,
  press,
  renderResult,
  resetAnalyticsDoubles,
  resetFakeServers,
  resetWidgetWorld,
  reveal,
  runSteps,
  seed,
  seedPrivateTexts,
  until,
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
// 결제 화면이 앞 에픽 시험 하네스(page-env)의 대체를 쓴다. 결과 화면은 시험 세계 deps 를 받아 이 대체에 기대지 않는다.
vi.mock("@/i18n/config", async (importOriginal) => (await import("../../../integration_test/acceptance/global-launch/support/switch")).globalLaunchOnConfig(await importOriginal()));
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

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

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

const E_MAIN = "ux.epic_20261119.02.main_path";
/** 결제 화면 Key 다. 레지스트리 밖 앞 에픽 값으로 원문이 지정했다. */
const E_CONSENT = "ux.open_to_unlock.04.consent_checkbox";
const E_PAY = "ux.open_to_unlock.04.pay_button";

const DAEUN = { grade: "daeun" } as const;
/** 판정 기준이 읽는 두 이벤트에 뽑기 이벤트 매개변수가 섞이면 안 된다. */
const OMIKUJI_PARAM_KEYS = ["grade", "draw_index", "visit", "method"] as const;

type ParamTable = Readonly<Record<string, readonly string[] | undefined>>;
// 인수 경로는 tsconfig 밖이라 표를 느슨한 꼴로 읽는다.
const PARAMS = ANALYTICS_EVENT_PARAMS as unknown as ParamTable;

/** 머리: 본편 길 이벤트 매개변수 이름이 계획 값과 같다. */
function expectHead(): void {
  expect(PARAMS.omikuji_saju_cta_view, "머리: ANALYTICS_EVENT_PARAMS.omikuji_saju_cta_view").toEqual(["grade"]);
  expect(PARAMS.omikuji_saju_cta_click, "머리: ANALYTICS_EVENT_PARAMS.omikuji_saju_cta_click").toEqual(["grade"]);
}

/** 본편 길 누름 이벤트 기록이 이동 기록(`router.replace`·`router.push`·`location.assign`) 가운데 가장 이른 것보다 앞이다. */
function clickBeforeMove(log: EventLog): boolean {
  const click = log.indexOf("gtag.omikuji_saju_cta_click");
  const moves = ["router.replace", "router.push", "location.assign"].map((kind) => log.indexOf(kind)).filter((index) => index >= 0);
  return click >= 0 && moves.length > 0 && click < Math.min(...moves);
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

/** 대운 기록 하나를 오늘 1회차로 둔 세계다. */
async function daeunWorld(): Promise<OmikujiTestWorld> {
  const world = makeWorld("memory", T0);
  await seed(world, { grade: "daeun", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
  return world;
}

describe("TC-epic-20261119-015 본편 길·결제 화면 이벤트", () => {
  it("TC-epic-20261119-015 결과 아래 본편 길 보기·누름과 상세 결제 화면 이벤트가 앞 정의 그대로 나가고 거부 문맥에서는 나가지 않는다", async () => {
    expectHead();

    await runSteps([
      [
        "(가) 본편 길 보기·누름",
        async () => {
          const log = createEventLog();
          installIntersectionObserver();
          const nav = installNavigation(log);
          const ga4 = installGa4(log);
          placeResultDoubles();
          const world = await daeunWorld();

          const view = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 });
          expect(ga4.eventsNamed("omikuji_saju_cta_view"), "(가) 렌더 직후 omikuji_saju_cta_view 수").toHaveLength(0);
          expect(ga4.eventsNamed("omikuji_saju_cta_click"), "(가) 렌더 직후 omikuji_saju_cta_click 수").toHaveLength(0);
          const main = one(view.container, E_MAIN, "(가) 본편 길");

          reveal(main, 0.6);
          expect(ga4.eventsNamed("omikuji_saju_cta_view").map(userParams), "(가) 첫 reveal 뒤 omikuji_saju_cta_view").toEqual([DAEUN]);
          reveal(main, 0.6);
          expect(ga4.eventsNamed("omikuji_saju_cta_view"), "(가) 두 번째 reveal 뒤 누적 omikuji_saju_cta_view 수").toHaveLength(1);

          fireEvent.click(main);
          await until(() => nav.navigated().length >= 1);
          expect(ga4.eventsNamed("omikuji_saju_cta_click").map(userParams), "(가) 누름 뒤 omikuji_saju_cta_click").toEqual([DAEUN]);
          expect(clickBeforeMove(log), "(가) omikuji_saju_cta_click 이 이동 기록보다 앞이다").toBe(true);
          cleanup();
          ga4.restore();
        },
      ],
      [
        "(나) 결제 화면",
        async () => {
          stubGlobalLaunchEnv();
          installBrowserStubs();
          try {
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
            expect(checkoutViews, "(나) 결제 화면 checkout_view 수").toHaveLength(1);
            expect(userParams(checkoutViews[0]), "(나) checkout_view 사용자 정의 매개변수").toEqual({ product: "luck-deep" });

            fireEvent.click(one(root, E_CONSENT, "결제 확인 칸"));
            fireEvent.click(one(root, E_PAY, "결제 버튼"));
            await waitFor(() => expect(opener.calls, "(나) 결제창 열기 수").toHaveLength(1));

            const clicks = ga4.eventsNamed("purchase_button_click");
            expect(clicks, "(나) purchase_button_click 수").toHaveLength(1);
            expect(userParams(clicks[0]), "(나) purchase_button_click 사용자 정의 매개변수").toEqual({ product: "luck-deep" });
            expect(log.isBefore("gtag.purchase_button_click", "opener.open"), "(나) purchase_button_click 이 결제창 열기보다 앞").toBe(true);
            for (const call of [...checkoutViews, ...clicks]) {
              const keys = Object.keys(userParams(call));
              for (const name of OMIKUJI_PARAM_KEYS) expect(keys, `(나) ${call.name} 의 사용자 정의 매개변수 키`).not.toContain(name);
            }
            cleanup();
            ga4.restore();
          } finally {
            removeBrowserStubs();
            restoreEnv();
          }
        },
      ],
      [
        "(다) 동의 거부 문맥",
        async () => {
          const ga4 = installGa4();
          installIntersectionObserver();
          installNavigation();
          placeResultDoubles();
          const world = await daeunWorld();

          // 양성 대조: 동의한 문맥에서는 같은 보임이 omikuji_saju_cta_view 를 보낸다.
          const control = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 });
          reveal(one(control.container, E_MAIN, "양성 대조 본편 길"), 0.6);
          expect(ga4.eventsNamed("omikuji_saju_cta_view"), "양성 대조: 동의한 문맥의 omikuji_saju_cta_view 수").toHaveLength(1);

          swapToDeniedDocument(ga4);
          installIntersectionObserver();
          const nav = installNavigation();
          placeResultDoubles();
          const ga4Fetch = watchGa4Fetch();
          const denied = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 }, "denied");
          const main = one(denied.container, E_MAIN, "(다) 본편 길");
          reveal(main, 0.6);
          reveal(main, 0.6);
          await press(main);
          await until(() => nav.navigated().length >= 1);

          expect(nav.navigated(), "(다) 이동 수").toHaveLength(1);
          expect(ga4Total() + ga4Fetch.count(), "(다) GA4 요청 합").toBe(0);
        },
      ],
    ]);
  });
});
