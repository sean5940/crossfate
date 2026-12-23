// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * TC-epic-20261116-i4-006(widget, `baseline: green`): 분석 쿠키에 동의한 문맥에서 이벤트 여섯이 각각 1건 B 와 같은 매개변수 키로 나가고
 * 동의하지 않은 문맥에서는 0건이며 출생 입력 값이 실리지 않는다.
 *
 * 머리 단언은 GA4 대역이 `result_section_view` 1건을 잡는 것, 기준 파일의 여섯 이벤트 허용 키(`calc_start` 는 빈 목록),
 * 나눌 수 있는 대유형 결과 r 와 세부형 문장 반응 항목 i 가 있는 것이다. 이 값들은 바꾸기 전 판에서 이미 맞는 값이다.
 * 한 대역에 유형 페이지 → 입력 화면 → 결과 화면(맞다 저장) → 결제 화면(결제 버튼)을 이어서 돌린다.
 * 결과는 F 의 나눌 수 있는 대유형 결과 하나만 쓰고 쓴 결과 수는 진단 줄로 낸다.
 * 모듈 대체 줄은 앞 증분 `result-checkout-events.test.tsx` 와 같다.
 */

import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import { resetAnalyticsForTest } from "@/lib/analytics/client";

import { loadAxes } from "../../../integration_test/acceptance/epic-20261116-i4/support/heads";
import { customParamsOf, eventsOf, expectProbeCatchesEvent } from "./support/ga4-head";
import { SIX_EVENTS, describeEvents, leakedValues, pickDividedResult, readBaseAnalyticsParams, runFlow, sixEventsOf, closeFlow, type PickedResult } from "./support/events-flow";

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
vi.mock("@/test-support/judgment-regression", async () => (await import("./support/jsdom-support")).judgmentRegressionModuleForJsdom);

vi.setConfig({ testTimeout: 300_000, hookTimeout: 300_000 });

afterEach(() => {
  cleanup();
  closeFlow();
  resetAnalyticsForTest();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

/** 머리 단언을 돌리고 흐름에 쓸 결과를 낸다. 하나라도 어긋나면 이 TC 를 세울 수 없다. */
async function head(): Promise<PickedResult> {
  // 머리: GA4 대역이 이벤트 한 건을 잡는다.
  expectProbeCatchesEvent();

  // 머리: 기준 파일이 여섯 이벤트 키를 모두 담고 calc_start 는 빈 목록이다.
  const params = readBaseAnalyticsParams();
  expect(Object.keys(params).sort(), "머리: 기준 파일의 이벤트 키").toEqual([...SIX_EVENTS].sort());
  expect(params.calc_start, "머리: calc_start 허용 키").toEqual([]);

  // 머리: F 의 나눌 수 있는 대유형 결과 r 와 세부형 문장 항목 i 가 있다. 없으면 건너뛰지 않고 실패한다.
  const picked = await pickDividedResult();
  expect(picked, "머리: 나눌 수 있는 대유형 결과 가운데 variant 가 null 이 아닌 반응 항목이 있는 결과").not.toBeNull();
  const found = picked as PickedResult;
  expect(found.i.variant, "머리: 세부형 문장 항목 i 의 variant").not.toBeNull();
  expect(found.dividedCount, "머리: F 의 나눌 수 있는 대유형 결과 수").toBeGreaterThanOrEqual(1);
  // 나눌 수 없는 유형이 표에 있을 때만 그 결과를 1개 이상 요구한다. 표에 없으면 결과도 0개여야 한다.
  const { SUBTYPE_SPEC } = await loadAxes();
  if (Object.values(SUBTYPE_SPEC).some((spec) => spec === null)) expect(found.undividedCount, "머리: F 의 나눌 수 없는 대유형 결과 수").toBeGreaterThanOrEqual(1);
  else expect(found.undividedCount, "머리: 표에 나눌 수 없는 유형이 없을 때 F 의 나눌 수 없는 대유형 결과 수").toBe(0);
  console.info(
    `[TC-epic-20261116-i4-006 진단] 쓴 결과 수: 흐름에 쓴 나눌 수 있는 대유형 결과 1건(${found.r.resultId}, 유형 ${found.typeKey}, 항목 variant ${String(found.i.variant)}). ` +
      `F ${found.fixtureCount}건 중 나눌 수 있는 대유형 ${found.dividedCount}건·나눌 수 없는 대유형 ${found.undividedCount}건, 항목을 찾느라 읽은 나눌 수 있는 대유형 결과 ${found.triedCount}건`,
  );
  return found;
}

describe("분석 이벤트 여섯", () => {
  it("TC-epic-20261116-i4-006 동의한 문맥에서 이벤트 여섯이 각각 1건 B 와 같은 매개변수 키로 이 순서대로 나가고 출생 입력 값이 실리지 않는다", async () => {
    const picked = await head();
    const base = readBaseAnalyticsParams();

    const { probe, ctaTopPath, openerCalls } = await runFlow("granted", picked);
    const detail = `문맥 granted ${describeEvents(probe)}`;

    // 관측: 여섯 이벤트가 각각 1건이고 이 순서다.
    const six = sixEventsOf(probe);
    expect(
      six.map((call) => call.name),
      `여섯 이벤트의 이름과 순서. ${detail}`,
    ).toEqual([...SIX_EVENTS]);

    // 관측: 맨 위 결과 만들기 버튼이 입력 화면 경로를 가리킨다.
    expect(ctaTopPath, `(나) cta_top 의 href 경로. ${detail}`).toBe("/birth");

    // 관측: 이벤트마다 사용자 정의 매개변수 키 집합이 기준 파일의 허용 키 집합과 같다.
    for (const call of six) {
      const name = call.name as (typeof SIX_EVENTS)[number];
      expect(Object.keys(customParamsOf(call)).sort(), `${name} 사용자 정의 매개변수 키. ${detail}`).toEqual([...base[name]].sort());
    }

    // 관측: 값은 그 흐름의 결과·반응·상품과 맞는다.
    const byName = Object.fromEntries(six.map((call) => [call.name as string, customParamsOf(call)]));
    expect(byName.type_page_view, `type_page_view 값. ${detail}`).toEqual({ type_key: picked.typeKey });
    expect(byName.calc_start, `calc_start 값. ${detail}`).toEqual({});
    expect(byName.result_view?.type_key, `result_view type_key. ${detail}`).toBe(picked.typeKey);
    expect(["true", "false", true, false], `result_view type_changed 값 ${JSON.stringify(byName.result_view?.type_changed)}. ${detail}`).toContain(byName.result_view?.type_changed);
    expect(byName.trait_feedback, `trait_feedback 값. ${detail}`).toEqual({ axis: picked.i.axis, value: "yes", variant: picked.i.variant });
    expect(byName.checkout_view, `checkout_view 값. ${detail}`).toEqual({ product: "luck-deep" });
    expect(byName.purchase_button_click, `purchase_button_click 값. ${detail}`).toEqual({ product: "luck-deep" });
    expect(openerCalls, `결제창 대역 호출 수. ${detail}`).toBe(1);

    // 관측: 모든 이벤트 매개변수 값에 출생 입력 값과 결과 아이디가 없다.
    expect(leakedValues(picked.r, probe), `이벤트 매개변수 값 가운데 출생 입력 값·결과 아이디와 같은 것. ${detail}`).toEqual([]);
  });

  it("TC-epic-20261116-i4-006 동의를 거부한 문맥에서 여섯 이벤트가 모두 0건이고 맞다 저장은 성공하며 출생 입력 값이 실리지 않는다", async () => {
    const picked = await head();

    const { probe, openerCalls } = await runFlow("denied", picked);
    const detail = `문맥 denied ${describeEvents(probe)}`;

    expect(sixEventsOf(probe).map((call) => call.name), `여섯 이벤트. ${detail}`).toEqual([]);
    expect(eventsOf(probe).map((call) => call.name), `reaction_view 를 포함한 모든 이벤트. ${detail}`).toEqual([]);

    // 반응 저장 요청은 동의와 무관하게 성공해 그 항목의 행이 저장된다.
    const { getReactionStore } = await import("@/server/reactions/reaction-store");
    const rows = (await getReactionStore().listReactionRows()).filter((row) => row.resultId === picked.r.resultId && row.itemKey === picked.i.itemKey);
    expect(
      rows.map((row) => row.value),
      `맞다 저장 요청은 성공해 그 항목의 행이 저장된다. ${detail}`,
    ).toEqual(["yes"]);
    expect(openerCalls, `결제창 대역 호출 수. ${detail}`).toBe(1);
    expect(leakedValues(picked.r, probe), `이벤트 매개변수 값 가운데 출생 입력 값·결과 아이디와 같은 것. ${detail}`).toEqual([]);
  });
});
