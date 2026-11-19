// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 흉 단계 결과별 공유 페이지의 보기 이벤트 인수 시험이다. TC-omikuji-draw-i4-009 를 다룬다(oracle: widget, baseline: green).
 * 공유 페이지와 이 이벤트는 앞 증분에서 머지됐고 이 증분은 이벤트를 바꾸지 않는다. 새 Key 를 쓰지 않아 쓰자마자 통과한다.
 * 머리 단언은 `ANALYTICS_EVENT_PARAMS.omikuji_shared_view` 만 견준다.
 * 이벤트를 안 보내는 쪽(찾을 수 없음·동의 거부)은 같은 `it` 안에서 동의한 문맥이 같은 페이지로 1건을 보내는 것을 먼저 본다.
 * 저장소는 `db: 'memory'` 만 쓴다.
 */

import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import NotFound from "@/app/[locale]/omikuji/s/[shareId]/not-found";
import { renderOmikujiSharedPage } from "@/app/[locale]/omikuji/s/[shareId]/page";
import { ANALYTICS_EVENT_PARAMS } from "@/lib/analytics/events";

import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";

import { DAY0, PROD_ORIGIN, TOKEN_A } from "./support/constants";
import { clearAllCookies, freshDocument, ga4Total, installGa4, installRequestCounters, renderWithConsent, resetAnalyticsDoubles, resetGa4, userParams, viewEventCount } from "./support/ga4";
import { expectOk, pd } from "./support/helpers";
import { disposeWorlds, makeWorld, seed, sid, type OmikujiTestWorld } from "./support/world";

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
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  installResizeObserverStub();
});

afterEach(() => {
  cleanup();
  resetGa4();
  freshDocument();
  resetAnalyticsDoubles();
  clearAllCookies();
  resetResizeObserverStub();
  disposeWorlds();
  vi.unstubAllEnvs();
});

const T009 = "TC-omikuji-draw-i4-009 흉 단계의 결과별 공유 페이지를 열면 omikuji_shared_view 가 그 단계로 1건 나가고 찾을 수 없음과 동의 전에는 나가지 않는다";

/** 효과와 이어진 비동기 갱신이 끝나도록 잠시 기다린다. */
async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 30));
  });
}

/** 공유 페이지 진입점이 낸 요소다. 던지면 단언 실패로 멈춘다. */
async function sharedElement(world: OmikujiTestWorld, shareId: string) {
  return expectOk(() => renderOmikujiSharedPage({ locale: "ko", shareId }, pd(world, null)), "공유 페이지 진입점");
}

describe("TC-omikuji-draw-i4-009 흉 공유 페이지 보기 이벤트", () => {
  it(T009, async () => {
    expect(ANALYTICS_EVENT_PARAMS.omikuji_shared_view, "머리: ANALYTICS_EVENT_PARAMS.omikuji_shared_view").toEqual(["grade"]);
    const world = makeWorld("memory");
    const rs = await seed(world, { grade: "junghyung", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
    const ss = await sid(world, rs);
    const ga4 = installGa4();

    // (1) 동의한 문맥에서 렌더하고 지운 뒤 다시 렌더한다
    render(await sharedElement(world, ss));
    await flush();
    const views = ga4.eventsNamed("omikuji_shared_view");
    expect(views, "(1) 첫 렌더 뒤 omikuji_shared_view 수").toHaveLength(1);
    expect(userParams(views[0]), "(1) 사용자 정의 매개변수").toEqual({ grade: "junghyung" });
    for (const value of [ss, TOKEN_A, rs.drawId]) expect(JSON.stringify(userParams(views[0])), `(1) 매개변수에 새면 안 되는 값 ${value.slice(0, 8)}`).not.toContain(value);
    cleanup();
    render(await sharedElement(world, ss));
    await flush();
    expect(ga4.eventsNamed("omikuji_shared_view"), "(1) 다시 연 뒤 누적 omikuji_shared_view 수").toHaveLength(2);
    cleanup();

    // (2) 공유 페이지 not-found.tsx 를 렌더한다
    render(React.createElement(NotFound));
    await flush();
    expect(ga4.eventsNamed("omikuji_shared_view"), "(2) 찾을 수 없음 화면 뒤 누적 omikuji_shared_view 수").toHaveLength(2);
    cleanup();

    // (3) 동의 거부 문맥에서 같은 공유 ID 로 렌더한다
    ga4.restore();
    freshDocument();
    clearAllCookies();
    installRequestCounters();
    renderWithConsent(await sharedElement(world, ss), { locale: "ko", initialConsent: "denied" });
    await flush();
    expect(ga4Total(), "(3) 거부 문맥 GA4 요청 합").toBe(0);
    expect(viewEventCount("omikuji_shared_view"), "(3) dataLayer 의 omikuji_shared_view 항목 수").toBe(0);
  });
});
