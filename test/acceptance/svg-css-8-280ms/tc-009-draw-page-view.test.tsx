// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 뽑기 화면 page_view 인수 시험이다. TC-svg-css-8-280ms-009 를 다룬다(oracle: widget, observes: EVT-svg-css-8-280ms-02).
 * 뽑기 라우트 기본 export(`app/[locale]/omikuji/page.tsx`)를 시험 세계 홀더(앞 증분 「페이지 deps」 의 기본 export 갈래)로 부르고
 * 그 요소를 동의 문맥으로 감싸 jsdom 에 그린다. 이벤트 이름이 `page_view` 인 gtag 호출만 센다.
 *
 * 「실은 값」 해석: 공통 전송(`apps/web/lib/analytics/client.ts:46-60`)은 모든 이벤트에 `page_location`·`page_referrer`·`page_title` 을 덧붙인다.
 * 테스트 계획 글자 그대로 gtag 제어 키 셋만 빼면 (가) 의 키 집합이 어떤 구현에서도 `PV_KEYS` 와 같지 않다.
 * 그래서 이 저장소 인수 시험 관례대로 제어 키 셋과 `page_referrer`·`page_title` 을 뺀 나머지를 실은 값으로 읽는다(`context/TASK-0d.md` 5절).
 * `page_location` 은 이 이벤트가 정한 키라 남긴다. 금지 글 대조는 호출 전체 글로 한다.
 */

import { act, cleanup, type RenderResult } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getConsentMessages } from "@/components/analytics/messages";
import { ConsentProvider } from "@/components/analytics/ConsentProvider";
import { CookieSettingsButton } from "@/components/analytics/CookieSettingsButton";
import type { AnalyticsConsent } from "@/lib/analytics/consent";

import { MEASUREMENT_ID, SITE_ORIGIN } from "../../../integration_test/acceptance/epic-20261102/support/fixtures";
import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import { DAY0, T0 } from "../epic-20261119/support/constants";
import { holder, resetHolder } from "../epic-20261119/support/modules";
import {
  PROD_ORIGIN,
  TOKEN_A,
  clearAllCookies,
  expectOk,
  flush,
  freshDocument,
  ga4Calls,
  ga4Total,
  installGtagProbe,
  installIntersectionObserver,
  installMotion,
  installNavigation,
  installRequestCounters,
  makeWorld,
  renderResult,
  resetAnalyticsDoubles,
  resetAnalyticsForTest,
  resetWidgetWorld,
  runSteps,
  seed,
  viewEventCount,
  type GtagCall,
} from "../epic-20261119/support/kit";

vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261119/support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../epic-20261119/support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../epic-20261119/support/modules")).nextHeadersModule);
vi.mock("@/server/omikuji/draw-store", async (importOriginal) => (await import("../epic-20261119/support/modules")).drawStoreModule(await importOriginal<object>()));
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

/** 실은 값 키 집합(테스트 안 독립 상수). */
const PV_KEYS = ["page_location"];
/** TC-007 의 금지 글(테스트 안 독립 상수). */
const FORBID = ["7.123456", "3.654321", "1.111337", "acceleration", "accelerationIncludingGravity", "rotationRate", "shake_strength", "strength", "tilt", "rotate("];
const CONTROL_KEYS = ["transport_type", "event_callback", "event_timeout"];
const DROPPED_CONTEXT = ["page_referrer", "page_title"];

const SHARED_URL = "/omikuji?utm_source=omikuji_share&utm_medium=share#top";
const KO_URL = "/ko/omikuji?x=1";

type Probe = ReturnType<typeof installGtagProbe>;
const probes: Probe[] = [];

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  installResizeObserverStub();
});

afterEach(() => {
  vi.unstubAllEnvs();
  cleanup();
  for (const probe of probes.splice(0)) probe.restore();
  resetWidgetWorld();
  resetAnalyticsDoubles();
  resetResizeObserverStub();
  resetHolder();
  freshDocument();
  clearAllCookies();
  window.history.replaceState({}, "", "/");
});

function newDocument(): void {
  cleanup();
  for (const probe of probes.splice(0)) probe.restore();
  freshDocument();
  clearAllCookies();
}

function placeProbe(consent: AnalyticsConsent): Probe {
  resetAnalyticsForTest();
  const probe = installGtagProbe({ consent, measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
  probes.push(probe);
  return probe;
}

/** 루트 레이아웃처럼 동의 제공자와 쿠키 설정 단추로 감싼 트리다(`renderWithConsent` 와 같은 꼴, 다시 그리기용). */
function consentTree(element: ReactElement, consent: AnalyticsConsent): ReactElement {
  return React.createElement(ConsentProvider, {
    initialConsent: consent,
    measurementId: MEASUREMENT_ID,
    siteOrigin: SITE_ORIGIN,
    locale: "ko",
    children: React.createElement(
      React.Fragment,
      null,
      React.createElement("main", { tabIndex: -1 }, element),
      React.createElement(CookieSettingsButton, { label: getConsentMessages("ko").cookieSettings }),
    ),
  });
}

/** 뽑기 라우트 기본 export 요소를 클라이언트 문구 제공자로 감싸 낸다. 던지면 단언 실패로 멈춘다. */
async function drawRouteElement(locale: "ko"): Promise<ReactElement> {
  return expectOk(async () => {
    const page = (await import("@/app/[locale]/omikuji/page")) as { default: (props: { params: Promise<unknown> }) => Promise<ReactElement> };
    const element = await page.default({ params: Promise.resolve({ locale }) });
    const { I18nProvider } = await import("@/i18n/client");
    const { getMessages, pickClientMessages } = await import("@/i18n/messages");
    return React.createElement(I18nProvider, { locale: locale as never, messages: pickClientMessages(getMessages(locale).ui) }, element);
  }, "뽑기 라우트 기본 export");
}

function pageViews(calls: readonly GtagCall[]): GtagCall[] {
  return calls.filter((call) => call.command === "event" && call.name === "page_view");
}

function carried(call: GtagCall | undefined): Record<string, unknown> {
  return Object.fromEntries(Object.entries(call?.params ?? {}).filter(([key]) => !CONTROL_KEYS.includes(key) && !DROPPED_CONTEXT.includes(key)));
}

async function openRoute(url: string, consent: AnalyticsConsent): Promise<RenderResult> {
  window.history.replaceState(null, "", url);
  const element = await drawRouteElement("ko");
  const rendered = (await import("@testing-library/react")).render(consentTree(element, consent));
  await flush();
  return rendered;
}

/** (가)·(마) 의 실은 값 판정이다. */
function expectOnePageView(calls: readonly GtagCall[], suffix: string, label: string): void {
  const views = pageViews(calls);
  expect(views, `${label} page_view 수`).toHaveLength(1);
  const payload = carried(views[0]);
  expect(Object.keys(payload).sort(), `${label} 실은 값 키 집합`).toEqual(PV_KEYS);
  const location = String(payload.page_location ?? "");
  expect(/[?#]|utm_/.test(location), `${label} page_location(${location}) 에 쿼리·조각·utm_`).toBe(false);
  expect(location.endsWith(suffix), `${label} page_location(${location}) 이 ${suffix} 로 끝난다`).toBe(true);
  const text = JSON.stringify(views).toLowerCase();
  expect(FORBID.filter((word) => text.includes(word.toLowerCase())), `${label} page_view 글의 금지 글`).toEqual([]);
}

describe("TC-svg-css-8-280ms-009 뽑기 화면 page_view", () => {
  it("TC-svg-css-8-280ms-009 동의한 세션에서 뽑기 화면을 열면 page_view 가 거른 주소 page_location 하나만 싣고 정확히 한 번 나가며 결과 화면에서는 나지 않고 거부하면 나가지 않고 고르기 전이면 허용한 뒤에 나간다", async () => {
    installMotion("none");
    installNavigation();
    installIntersectionObserver();
    const world = makeWorld("memory", T0);
    holder.world = world;
    holder.token = null;
    await seed(world, { grade: "daeun", token: TOKEN_A });

    await runSteps([
      [
        "(가)(나) 허용한 세션",
        async () => {
          newDocument();
          const probe = placeProbe("granted");
          const rendered = await openRoute(SHARED_URL, "granted");
          rendered.rerender(consentTree(await drawRouteElement("ko"), "granted"));
          await flush();
          expectOnePageView(ga4Calls(probe), "/omikuji", "(가)");
          cleanup();
          // (나)
          const before = pageViews(ga4Calls(probe)).length;
          await renderResult(world, TOKEN_A, { day: DAY0, n: 1 });
          await flush();
          expect(pageViews(ga4Calls(probe)).length - before, "(나) 결과 화면 렌더로 늘어난 page_view 수").toBe(0);
        },
      ],
      [
        "(다) 거부한 세션",
        async () => {
          newDocument();
          installRequestCounters();
          const probe = placeProbe("denied");
          await openRoute(SHARED_URL, "denied");
          expect(pageViews(ga4Calls(probe)), "(다) 거부한 세션의 page_view").toEqual([]);
          expect(ga4Total(), "(다) GA4 요청 합").toBe(0);
          expect(viewEventCount("page_view"), "(다) dataLayer 의 page_view 항목 수").toBe(0);
        },
      ],
      [
        "(라) 고르기 전에서 허용으로",
        async () => {
          newDocument();
          const probe = placeProbe(null);
          await openRoute(SHARED_URL, null);
          expect(pageViews(ga4Calls(probe)), "(라) 고르기 전 page_view").toEqual([]);
          act(() => {
            probe.grantConsent();
          });
          await flush();
          expect(pageViews(ga4Calls(probe)), "(라) 허용한 뒤 page_view 수").toHaveLength(1);
        },
      ],
      [
        "(마) 로캘 ko 경로",
        async () => {
          newDocument();
          const probe = placeProbe("granted");
          await openRoute(KO_URL, "granted");
          expectOnePageView(ga4Calls(probe), "/ko/omikuji", "(마)");
        },
      ],
    ]);
  });
});
