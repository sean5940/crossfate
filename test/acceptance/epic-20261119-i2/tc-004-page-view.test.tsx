// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 페이지 보기 인수 시험이다. TC-epic-20261119-i2-004 를 다룬다(oracle: widget, observes: EVT-epic-20261119-i2-02, baseline: green).
 * 동의한 세션에서 뽑기 화면 경로를 열면 page_view 가 경로 /omikuji 로 한 번 나가고 쿼리는 빠지는지,
 * 동의 전에는 나가지 않는지 본다. 앞 증분이 만든 동작을 이 증분이 그대로 지키는지 보는 시험이라 쓰는 시점에 통과한다.
 *
 * 앱이 페이지 보기를 `gtag('event', 'page_view', ...)` 로 내는지 `gtag('config', id, { page_path | page_location })` 로 내는지는
 * 이 시험이 정하지 않는다. 두 꼴을 모두 읽어 「경로 값」 목록으로 바꾼다(`viewPaths`).
 * `page_path`·`page_location` 이 없는 `page_view` 이벤트는 GA4 가 주소창 값을 쓰므로 `window.location` 의 경로·쿼리·해시로 읽는다.
 * 값이 주소(`https://…`)면 경로·쿼리·해시만 남긴다. 쿼리가 새면 `/omikuji` 와 달라져 단언이 실패한다.
 * 뽑기 패널은 Key 로 찾지 않고 그리기만 한다. 그래서 Key 이름을 옮기는 일과 상관없이 결과가 같다.
 * (나)(다) 는 경로마다 새 문서에서 같은 동의로 연다. 경로를 바꿔도 분석 스크립트는 한 번만 불러와 새 호출이 없을 수 있어서다.
 * 경우 다섯은 `runSteps` 로 차례로 돌아 앞 경우가 실패해도 뒤 경우가 돈다.
 */

import { cleanup, act } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MEASUREMENT_ID } from "../../../integration_test/acceptance/epic-20261102/support/fixtures";
import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";

import {
  PROD_ORIGIN,
  clearAllCookies,
  flush,
  freshDocument,
  ga4Calls,
  ga4Total,
  installGtagProbe,
  installMotion,
  installNavigation,
  installRequestCounters,
  renderWithConsent,
  resetAnalyticsDoubles,
  resetAnalyticsForTest,
  resetWidgetWorld,
  runSteps,
  viewEventCount,
  type GtagCall,
} from "../epic-20261119/support/kit";

vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261119/support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../epic-20261119/support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../epic-20261119/support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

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
  freshDocument();
  clearAllCookies();
  window.history.replaceState({}, "", "/");
});

const DRAW_PATH = "/omikuji";
const DRAW_URL_WITH_QUERY = "/omikuji?utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i3";
const RESULT_PATH = "/omikuji/result/2026-12-01/1";
const SHARE_PATH = "/omikuji/s/abc";

/** 주소(`https://…`)면 경로·쿼리·해시만 남기고 경로로 시작하는 글이면 그대로 둔다. */
function localPart(raw: string): string {
  if (!/^https?:\/\//.test(raw)) return raw;
  const url = new URL(raw);
  return `${url.pathname}${url.search}${url.hash}`;
}

/** 페이지 보기로 읽히는 호출마다 그 호출이 알린 경로 값이다. 호출 꼴을 가리지 않는다. */
function viewPaths(calls: readonly GtagCall[]): string[] {
  const paths: string[] = [];
  for (const call of calls) {
    const isView = call.command === "event" && call.name === "page_view";
    if (!isView && call.command !== "config") continue;
    const own = call.params?.page_path ?? call.params?.page_location;
    if (typeof own === "string") paths.push(localPart(own));
    else if (isView) paths.push(`${window.location.pathname}${window.location.search}${window.location.hash}`);
  }
  return paths;
}

/** 지금 문서를 걷고 새 문서처럼 비운다. 쿠키도 비운다. */
function newDocument(): void {
  cleanup();
  for (const probe of probes.splice(0)) probe.restore();
  freshDocument();
  clearAllCookies();
}

/** 동의 상태가 `consent` 인 GA4 대역을 놓는다. `null` 이면 고르기 전이다. */
function placeProbe(consent: "granted" | "denied" | null): Probe {
  resetAnalyticsForTest();
  const probe = installGtagProbe({ consent, measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
  probes.push(probe);
  return probe;
}

/** 뽑기 패널 요소다. 앱 틀 안에 놓일 뽑기 화면이다. */
async function drawPanelElement(): Promise<ReactElement> {
  const { OmikujiDrawPanel } = await import("@/components/omikuji/OmikujiDrawPanel");
  const { OMIKUJI_DRAW_COPY_KO } = await import("@/components/omikuji/copy");
  const { OMIKUJI_DRAWS_ENDPOINT } = await import("@/server/omikuji/handle-draw");
  return React.createElement(OmikujiDrawPanel, { remaining: 3, lastResultPath: null, copy: OMIKUJI_DRAW_COPY_KO, endpoint: OMIKUJI_DRAWS_ENDPOINT });
}

/** 경로를 `path` 로 두고 앱 틀 안에 `element` 를 그린다. 분석 호출이 효과로 나가도록 기다린다. */
async function openAt(path: string, consent: "granted" | "denied" | null, element: ReactElement): Promise<void> {
  window.history.replaceState(null, "", path);
  expect(`${window.location.pathname}${window.location.search}`, `머리: 주소창 경로 ${path}`).toBe(path);
  renderWithConsent(element, { locale: "ko", initialConsent: consent });
  await flush();
}

/** 새 문서에서 허용한 세션으로 `path` 를 열었을 때 나간 경로 값 목록이다. */
async function grantedViewsAt(path: string, element: ReactElement): Promise<string[]> {
  newDocument();
  const probe = placeProbe("granted");
  await openAt(path, "granted", element);
  return viewPaths(ga4Calls(probe));
}

describe("TC-epic-20261119-i2-004 페이지 보기", () => {
  it("TC-epic-20261119-i2-004 동의한 세션에서 뽑기 화면 경로를 열면 page_view 가 경로 /omikuji 로 한 번 나가고 쿼리는 빠지며 동의 전에는 나가지 않는다", async () => {
    // 머리: 경로 값을 읽는 함수가 두 호출 꼴을 모두 읽고 쿼리를 그대로 낸다
    const head = placeProbe("granted");
    const host = window as unknown as { gtag: (...args: unknown[]) => void };
    host.gtag("event", "page_view", { page_path: "/head-event?x=1" });
    host.gtag("config", MEASUREMENT_ID, { page_location: "https://crossfate.app/head-config?y=2" });
    expect(viewPaths(head.calls), "머리: 두 호출 꼴에서 읽은 경로 값").toEqual(["/head-event?x=1", "/head-config?y=2"]);
    newDocument();

    installMotion("none");
    installNavigation();

    await runSteps([
      [
        "(가) 허용한 세션에서 뽑기 화면 경로",
        async () => {
          const paths = await grantedViewsAt(DRAW_URL_WITH_QUERY, await drawPanelElement());
          expect(paths, "(가) 페이지 보기 호출이 알린 경로 값").toEqual([DRAW_PATH]);
        },
      ],
      [
        "(나) 결과 화면 경로",
        async () => {
          const paths = await grantedViewsAt(RESULT_PATH, React.createElement("p", null, "결과 화면 대신 놓은 문단"));
          expect(paths.length, "(나) 결과 화면 경로의 페이지 보기 호출 수").toBeGreaterThan(0);
          for (const path of paths) {
            expect(path.startsWith("/omikuji/result/"), `(나) 경로 값 ${path} 이 결과 화면 경로로 시작한다`).toBe(true);
            expect(path, "(나) 경로 값이 뽑기 화면 경로와 같지 않다").not.toBe(DRAW_PATH);
          }
        },
      ],
      [
        "(다) 공유 페이지 경로",
        async () => {
          const paths = await grantedViewsAt(SHARE_PATH, React.createElement("p", null, "공유 페이지 대신 놓은 문단"));
          expect(paths.length, "(다) 공유 페이지 경로의 페이지 보기 호출 수").toBeGreaterThan(0);
          for (const path of paths) {
            expect(path.startsWith("/omikuji/s/"), `(다) 경로 값 ${path} 이 공유 페이지 경로로 시작한다`).toBe(true);
            expect(path, "(다) 경로 값이 뽑기 화면 경로와 같지 않다").not.toBe(DRAW_PATH);
          }
        },
      ],
      [
        "(라) 동의 거부",
        async () => {
          // 양성 대조: 허용한 세션에서는 같은 경로가 호출을 낸다.
          const control = await grantedViewsAt(DRAW_URL_WITH_QUERY, await drawPanelElement());
          expect(control.length, "(라) 양성 대조: 허용한 세션의 페이지 보기 호출 수").toBeGreaterThan(0);

          newDocument();
          installRequestCounters();
          const denied = placeProbe("denied");
          await openAt(DRAW_URL_WITH_QUERY, "denied", await drawPanelElement());
          expect(ga4Calls(denied), "(라) 거부한 세션의 gtag 호출").toEqual([]);
          expect(ga4Total(), "(라) GA4 요청 합").toBe(0);
          expect(viewEventCount("page_view"), "(라) dataLayer 의 page_view 항목 수").toBe(0);
        },
      ],
      [
        "(마) 고르기 전에는 없고 허용한 뒤 한 번",
        async () => {
          newDocument();
          const pending = placeProbe(null);
          await openAt(DRAW_URL_WITH_QUERY, null, await drawPanelElement());
          expect(viewPaths(ga4Calls(pending)), "(마) 고르기 전 페이지 보기 호출").toEqual([]);
          expect(ga4Total(), "(마) 고르기 전 GA4 요청 합").toBe(0);

          act(() => {
            pending.grantConsent();
          });
          await flush();
          expect(viewPaths(ga4Calls(pending)), "(마) 허용한 뒤 페이지 보기 호출이 알린 경로 값").toEqual([DRAW_PATH]);
        },
      ],
    ]);
  });
});
