// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 결과 화면을 열고 접힌 구획을 펼칠 때 나가는 GA4 이벤트가 앞 에픽 규격 그대로인지 jsdom 에서 본다. TC-010 이다.
 * 이 에픽은 이벤트 코드를 바꾸지 않아서 쓰자마자 통과해야 한다(`baseline: green`). 기존 심볼만 쓴다.
 *
 * 흐름은 TC-epic-20261104-040 과 같다. 결과를 만든 브라우저 문맥에서 결과 화면을 그리고 처음 접혀 있던 구획 제목 하나를 눌러 펼치고 접고 다시 펼친다.
 * 이벤트 두 개의 사용자 정의 매개변수 키와 값 범위를 보고 그림 주소·생년월일·결과 아이디가 실리지 않았는지 글로 훑는다.
 * 공통 머리(`beforeEach`·`afterEach`)는 픽스처 초기화와 대역 정리만 한다. GA4 대역과 매개변수 정의 확인은 시험 본문이 한다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ANALYTICS_EVENT_PARAMS } from "@/lib/analytics/events";
import { resetAnalyticsForTest } from "@/lib/analytics/client";

import { describeError, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { assertCreatorBrowserHead, resetEpicContext, useCreatorBrowser } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { loadAxes } from "../../../integration_test/acceptance/e2-e3-54-23/support/axes-access";

import {
  P1,
  SECTION_TOGGLE_KEY,
  allByKey,
  assertGa4HeadAlive,
  createResult,
  customParams,
  eventCalls,
  installGa4,
  installIntersectionObserverStub,
  press,
  resetFixtureWorld,
  resetIntersectionObserverStub,
  type Ga4Probe,
} from "../epic-20261104/support/shared";
import { SVG_EXT } from "./support/screen-reading";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261104/support/jsdom-sqlite")).sqliteD1ModuleForJsdom);
vi.setConfig({ testTimeout: 120_000, hookTimeout: 60_000 });

const probes: Ga4Probe[] = [];

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(cleanup);
afterEach(() => {
  for (const probe of probes.splice(0).reverse()) probe.restore();
  resetAnalyticsForTest();
  resetIntersectionObserverStub();
  resetEpicContext();
  document.body.innerHTML = "";
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

/** 이 에픽이 건드리지 않는 앞 에픽 이벤트의 사용자 정의 매개변수 정의다(analytics-spec 1절). */
const EXPECT_PARAMS = { result_view: ["type_key", "type_changed"], result_section_open: ["section"] } as const;

/** 이벤트 매개변수에 실리면 안 되는 글이다. 그림 주소 조각·P1 입력·결과 아이디(아이디는 시험 안에서 더한다). */
const FORBIDDEN = ["/types/", ".webp", ".jpg", SVG_EXT, "data:image", P1.birthDate, "19900517", P1.birthTime ?? "", P1.nickname ?? ""];

function sorted(values: readonly string[]): string[] {
  return [...values].sort();
}

describe("결과 화면 이벤트", () => {
  it("TC-epic-20261122-010 동의한 문맥에서 결과 화면을 열고 접힌 구획을 펼치면 result_view 와 result_section_open 이 앞 에픽 매개변수로만 한 번씩 나가고 그림 주소가 실리지 않는다", async () => {
    assertGa4HeadAlive();
    expect(sorted(ANALYTICS_EVENT_PARAMS.result_view), "result_view 정의").toEqual(sorted(EXPECT_PARAMS.result_view));
    expect(sorted(ANALYTICS_EVENT_PARAMS.result_section_open), "result_section_open 정의").toEqual(sorted(EXPECT_PARAMS.result_section_open));

    const { resultId } = await createResult(P1);
    useCreatorBrowser(resultId);
    await assertCreatorBrowserHead(resultId);
    const probe = installGa4();
    probes.push(probe);
    installIntersectionObserverStub();
    const { resultPageElement } = await import("@/components/result-layout/result-page-element");
    const mounted = await settle(async () => {
      const view = render(await resultPageElement("ko", resultId));
      await new Promise((resolve) => setTimeout(resolve, 50));
      return view.container;
    });
    expect(mounted.ok, `결과 화면을 그리다 던지지 않아야 한다 ${mounted.ok ? "" : describeError(mounted.error)}`).toBe(true);
    if (!mounted.ok) throw mounted.error;

    const folded = allByKey(mounted.value, SECTION_TOGGLE_KEY).find((toggle) => toggle.getAttribute("aria-expanded") === "false");
    expect(folded ?? null, "처음 접혀 있는 구획 제목").not.toBeNull();
    if (folded === undefined) throw new Error("접힌 구획 제목이 없다");
    press(folded);
    press(folded);
    press(folded);
    await new Promise((resolve) => setTimeout(resolve, 50));

    const views = eventCalls(probe).filter((call) => call.name === "result_view");
    const opens = eventCalls(probe).filter((call) => call.name === "result_section_open");
    const { TYPE_KEYS } = await loadAxes();
    const { RESULT_SECTION_KEYS } = await import("@/server/result-view/section-groups");

    expect(views, "result_view 이벤트 수").toHaveLength(1);
    const viewParams = customParams(views[0] as NonNullable<(typeof views)[number]>);
    expect(sorted(Object.keys(viewParams)), "result_view 사용자 정의 매개변수 키").toEqual(sorted(EXPECT_PARAMS.result_view));
    expect(TYPE_KEYS as readonly string[], "result_view 의 type_key 값").toContain(viewParams.type_key);

    expect(opens, "result_section_open 이벤트 수(다시 펼쳐도 늘지 않는다)").toHaveLength(1);
    const openParams = customParams(opens[0] as NonNullable<(typeof opens)[number]>);
    expect(Object.keys(openParams), "result_section_open 사용자 정의 매개변수 키").toEqual(["section"]);
    expect(RESULT_SECTION_KEYS as readonly string[], "result_section_open 의 section 값").toContain(openParams.section);

    const text = [viewParams, openParams].flatMap((params) => Object.values(params).map(String)).join(" ");
    const hits = [...FORBIDDEN, resultId].filter((piece) => piece !== "" && text.includes(piece));
    expect(hits, "이벤트 매개변수 값에 실린 금지 글").toEqual([]);
  });
});
