// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 본편 길·결제 화면 이벤트 인수 시험이다. TC-epic-20261119-015 를 다룬다(oracle: widget, observes: EVT-epic-20261119-05~08).
 * 결과 화면 아래 본편 길이 보이면 omikuji_saju_cta_view 가 한 번 나가고 누르면 omikuji_saju_cta_click 이 이동보다 먼저 나가는지 본다.
 * 상세 결제 화면은 앞 증분 정의 그대로 checkout_view 와 purchase_button_click 을 보내는지 본다.
 * 동의를 거부한 문맥에서는 네 이벤트 모두 GA4 요청이 0 이어야 한다.
 *
 * 본편 길은 이 에픽의 새 Key(`e.02.main_path`)로 찾는다. 결제 화면은 앞 증분 `mountFlow` 방식으로 그린다(luck-deep, 결제창 대역).
 * 결제 화면이 쓰는 모듈 대체와 브라우저 대역은 결제 화면 경우에서만 놓고 끝나면 걷는다. 결과 화면은 시험 세계 deps 를 받아 이 대체에 기대지 않는다.
 * 이벤트 순서는 GA4 대역 호출과 이동·결제창 열기를 한 기록에 쌓아 견준다.
 * 경우 셋은 `runSteps` 로 차례로 돌아 앞 경우가 실패해도 뒤 경우가 돈다. 저장소는 `db: 'memory'` 만 쓴다.
 */

import { cleanup, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { trackEvent } from "@/lib/analytics/client";
import { ANALYTICS_EVENT_PARAMS } from "@/lib/analytics/events";

import { mountFlow, newStartCalls, newStore, PAID_RESULT, recordingOpener } from "../../../integration_test/acceptance/epic-20261102/support/checkout-flow";
import { byKey, OTU_CONSENT_CHECKBOX, OTU_PAY_BUTTON } from "../../../integration_test/acceptance/epic-20261102/support/keys";
import { restoreEnv, stubGlobalLaunchEnv } from "../../../integration_test/acceptance/global-launch/support/switch";
import { found } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { FIXTURE_SUBJECTS } from "../../../integration_test/acceptance/open-to-unlock/support/fixtures";
import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import { installBrowserStubs, mountElement, removeBrowserStubs } from "../global-launch/support/b13-15-flow";
import { createEventLog, type EventLog } from "../omikuji-draw-i5/support/ga4";

import { DAY0, T0 } from "./support/constants";
import {
  PROD_ORIGIN,
  TOKEN_A,
  clearAllCookies,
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
  placeResultDoubles,
  renderResult,
  renderWithConsent,
  resetAnalyticsDoubles,
  resetFakeServers,
  resetWidgetWorld,
  reveal,
  runSteps,
  seed,
  until,
  userParams,
  watchGa4Fetch,
  type Ga4Double,
} from "./support/kit";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", async () => (await import("./support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("./support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));
// 결제 화면이 앞 에픽 시험 하네스(page-env)의 대체를 쓴다.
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

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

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

const E_MAIN = "ux.epic_20261119_i2.02.main_path";
const DAEUN = { grade: "daeun" } as const;
const CHECKOUT = { product: "luck-deep" } as const;

/** 결제 화면 두 이벤트에 뽑기 이벤트 매개변수가 섞이면 안 된다. */
const OMIKUJI_PARAM_KEYS = ["grade", "draw_index", "visit", "method"] as const;

type ParamTable = Readonly<Record<string, readonly string[] | undefined>>;
// 인수 경로는 tsconfig 밖이라 표를 느슨한 꼴로 읽는다.
const PARAMS = ANALYTICS_EVENT_PARAMS as unknown as ParamTable;

/** 머리: 본편 길 이벤트의 매개변수 이름이 이 파일의 허용 표와 같다. */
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

/** 오늘 1회차 대운 기록이 든 세계를 만들고 결과 화면을 그린다. 이동 기록·화면 진입 관찰자·결과 화면 대역을 놓는다. */
async function openResult(log: EventLog | undefined, consent?: "denied") {
  installIntersectionObserver();
  const nav = installNavigation(log);
  placeResultDoubles();
  const world = makeWorld("memory", T0);
  await seed(world, { grade: "daeun", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
  const view = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 }, consent);
  return { nav, view };
}

/** 결제 화면을 그려 동의 칸을 체크하고 결제 버튼을 누른다. 결제창 열기 기록을 낸다. */
async function payFlow(log: EventLog | undefined, consent?: "denied") {
  const opener = recordingOpener([PAID_RESULT], log);
  const input = { product: "luck-deep" as const, subjectId: FIXTURE_SUBJECTS["luck-deep"][0], store: newStore(), opener, startCalls: newStartCalls() };
  const root =
    consent === undefined
      ? await mountElement(() => mountFlow(input), "결제 화면")
      : renderWithConsent(await mountFlow(input), { locale: "ko", initialConsent: consent }).container;
  return { root, opener };
}

async function clickPay(root: HTMLElement, opener: { calls: unknown[] }): Promise<void> {
  fireEvent.click(found(byKey(root, OTU_CONSENT_CHECKBOX), "결제 확인 칸"));
  fireEvent.click(found(byKey(root, OTU_PAY_BUTTON), "결제 버튼"));
  await waitFor(() => expect(opener.calls, "결제창 열기 수").toHaveLength(1));
}

/** 결제 화면이 쓰는 환경값과 브라우저 대역을 놓고 `run` 을 돌린 뒤 걷는다. */
async function withCheckoutEnv(run: () => Promise<void>): Promise<void> {
  stubGlobalLaunchEnv();
  installBrowserStubs();
  try {
    await run();
  } finally {
    removeBrowserStubs();
    restoreEnv();
  }
}

/** 동의한 대역을 걷고 새 문서처럼 비운 뒤 동의 거부 문맥의 요청 세기 대역을 놓는다. */
function swapToDeniedDocument(ga4: Ga4Double): void {
  cleanup();
  ga4.restore();
  resetFakeServers();
  freshDocument();
  clearAllCookies();
  installRequestCounters();
}

describe("TC-epic-20261119-015 본편 길·결제 화면 이벤트", () => {
  it("TC-epic-20261119-015 결과 아래 본편 길 보기·누름과 상세 결제 화면 이벤트가 앞 정의 그대로 나가고 거부 문맥에서는 나가지 않는다", async () => {
    expectHead();

    await runSteps([
      [
        "(가) 결과 화면의 본편 길 보기·누름",
        async () => {
          const log = createEventLog();
          const ga4 = installGa4(log);
          const { nav, view } = await openResult(log);
          await flush();
          expect(ga4.eventsNamed("omikuji_saju_cta_view"), "(가) 렌더 직후 omikuji_saju_cta_view 수").toHaveLength(0);
          expect(ga4.eventsNamed("omikuji_saju_cta_click"), "(가) 렌더 직후 omikuji_saju_cta_click 수").toHaveLength(0);
          const main = one(view.container, E_MAIN, "(가) 본편 길");

          reveal(main, 0.6);
          expect(ga4.eventsNamed("omikuji_saju_cta_view").map(userParams), "(가) 첫 reveal 뒤 omikuji_saju_cta_view").toEqual([DAEUN]);
          reveal(main, 0.6);
          expect(ga4.eventsNamed("omikuji_saju_cta_view"), "(가) 두 번째 reveal 뒤 누적 omikuji_saju_cta_view 수").toHaveLength(1);

          fireEvent.click(main);
          await flush();
          await until(() => nav.navigated().length >= 1);
          expect(ga4.eventsNamed("omikuji_saju_cta_click").map(userParams), "(가) 누름 뒤 omikuji_saju_cta_click").toEqual([DAEUN]);
          expect(clickBeforeMove(log), "(가) omikuji_saju_cta_click 기록이 이동 기록보다 앞이다").toBe(true);
        },
      ],
      [
        "(나) 상세 결제 화면의 보기·결제 버튼 누름",
        async () => {
          cleanup();
          resetWidgetWorld();
          resetAnalyticsDoubles();
          freshDocument();
          clearAllCookies();
          await withCheckoutEnv(async () => {
            // 머리: 대역이 직접 부른 이벤트를 잡는다.
            const head = installGa4();
            trackEvent("home_view", { layout: "dashboard" });
            expect(head.eventsNamed("home_view"), "머리: 대역이 직접 부른 home_view 수").toHaveLength(1);
            head.restore();

            const log = createEventLog();
            const ga4 = installGa4(log);
            const { root, opener } = await payFlow(log);
            const views = ga4.eventsNamed("checkout_view");
            expect(views, "(나) 결제 화면 checkout_view 수").toHaveLength(1);
            expect(userParams(views[0]), "(나) checkout_view 사용자 정의 매개변수").toEqual(CHECKOUT);

            await clickPay(root, opener);
            const clicks = ga4.eventsNamed("purchase_button_click");
            expect(clicks, "(나) purchase_button_click 수").toHaveLength(1);
            expect(userParams(clicks[0]), "(나) purchase_button_click 사용자 정의 매개변수").toEqual(CHECKOUT);
            expect(log.isBefore("gtag.purchase_button_click", "opener.open"), "(나) purchase_button_click 기록이 결제창 열기 기록보다 앞이다").toBe(true);
            for (const call of [...views, ...clicks]) {
              const keys = Object.keys(userParams(call));
              for (const name of OMIKUJI_PARAM_KEYS) expect(keys, `(나) ${call.name} 의 사용자 정의 매개변수 키`).not.toContain(name);
            }
          });
        },
      ],
      [
        "(다) 동의를 거부한 문맥에서 (가)와 (나)를 되풀이한다",
        async () => {
          cleanup();
          resetWidgetWorld();
          resetAnalyticsDoubles();
          freshDocument();
          clearAllCookies();
          // 양성 대조: 동의한 문맥에서는 같은 보임이 omikuji_saju_cta_view 를 보낸다.
          const granted = installGa4();
          const control = await openResult(undefined);
          reveal(one(control.view.container, E_MAIN, "양성 대조 본편 길"), 0.6);
          expect(granted.eventsNamed("omikuji_saju_cta_view"), "양성 대조: 동의한 문맥의 omikuji_saju_cta_view 수").toHaveLength(1);

          swapToDeniedDocument(granted);
          const ga4Fetch = watchGa4Fetch();
          const denied = await openResult(undefined, "denied");
          const main = one(denied.view.container, E_MAIN, "(다) 본편 길");
          reveal(main, 0.6);
          reveal(main, 0.6);
          fireEvent.click(main);
          await flush();
          await until(() => denied.nav.navigated().length >= 1);
          expect(denied.nav.navigated(), "(다) 이동 수").toHaveLength(1);
          cleanup();

          await withCheckoutEnv(async () => {
            const { root, opener } = await payFlow(undefined, "denied");
            await clickPay(root, opener);
            await pause(60);
          });
          expect(ga4Total() + ga4Fetch.count(), "(다) 네 이벤트의 GA4 요청 합").toBe(0);
        },
      ],
    ]);
  });
});
