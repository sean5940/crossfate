// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * TC-epic-20261116-i3-008(widget): 동의한 상태에서 입력 화면을 열면 calc_start 가 열 때마다 1건 나가고 동의하지 않았거나 고르기 전이면
 * 0건이며 나중에 한 동의로 거꾸로 나가지 않고 출생 입력은 실리지 않는다.
 *
 * 머리 단언(묶음의 `beforeAll`)은 TASK-0a 가 채운 값만 견준다: GA4 대역이 `result_section_view` 를 1건 잡는 것, `sanitizeEventParams('calc_start', …)` 와
 * `ANALYTICS_EVENT_PARAMS.calc_start`. 입력 화면의 표지 요소(`calc_start_mark`)와 `calc_start` 이벤트는 TASK-1 이 채우는 값이라 본문에서 견준다.
 * 원문 (가)~(바) 여섯 경우는 독립 `it` 로 나눠 같은 첫 단언에서만 멈추지 않게 한다. 한 경우 안의 어긋난 곳은 모아 한 번에 견준다.
 * 「0건」 단언은 같은 조작에서 허용 조건이면 1건이 나가는 양성 대조를 짝으로 둔다(화면이 열리지 않아 0건인 경우와 구분한다).
 * 화면 렌더에 쓰는 모듈 대체는 환경 확인(`env.test.tsx`)과 같다.
 */

import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { ANALYTICS_EVENT_PARAMS, sanitizeEventParams } from "@/lib/analytics/events";
import { setConsent } from "@/lib/analytics/consent-client";

import { allByKey } from "../epic-20261115-i2/support/widget-context";
import { customParamsOf, eventsOf, expectProbeCatchesEvent } from "./support/ga4-head";
import { CALC_START_MARK_KEY, calcStartCalls, closeProbes, closeScreen, flowNames, flush, leakedValues, marksIn, openBirth, openTypePage, pathOf, placeProbe, submitInvalidDate } from "./support/tc008-birth";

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

vi.setConfig({ testTimeout: 180_000, hookTimeout: 120_000 });

afterEach(() => {
  cleanup();
  closeProbes();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

/** 어긋난 곳 목록을 개수와 내용으로 한 메시지에 싣는다. */
const summarize = (title: string, problems: readonly string[]): string => `${title}: 어긋난 곳 ${problems.length}개. ${problems.join(" | ")}`;

/** 허용 조건 대조: 같은 화면을 동의 허용 대역에서 새로 열면 `calc_start` 가 정확히 1건이다. 1건이 아니면 어긋난 곳 설명을 낸다. */
async function positiveControl(label: string): Promise<string[]> {
  const probe = placeProbe("granted");
  await openBirth();
  const count = calcStartCalls(probe).length;
  closeScreen();
  return count === 1 ? [] : [`${label}: 동의 허용에서 화면을 새로 열면 calc_start 가 1건이어야 하는데 ${count}건이다`];
}

describe("입력 화면 열기 이벤트", () => {
  // 머리 단언: GA4 대역이 result_section_view 1건을 잡고 calc_start 는 빈 허용 목록이라 출생 입력 칸이 실리지 않는다.
  // TC-ID 를 단 별도 시험으로 두면 스텁 위에서 green 이라 red-first 판정이 이 TC 를 막아 `beforeAll` 에 둔다.
  beforeAll(() => {
    expectProbeCatchesEvent();

    expect(ANALYTICS_EVENT_PARAMS.calc_start, "머리: calc_start 허용 매개변수 목록").toEqual([]);
    expect(sanitizeEventParams("calc_start", {}), "머리: 빈 매개변수는 null 이 아니라 빈 객체").not.toBeNull();
    expect(sanitizeEventParams("calc_start", {}), "머리: 빈 매개변수의 결과").toEqual({});
    const birth = { birth: "1990-01-01", gender: "F", time: "10:30", place: "서울", nickname: "n" } as never;
    expect(sanitizeEventParams("calc_start", birth), "머리: 출생 입력 칸을 넣어도 버려 빈 객체").toEqual({});
  });

  it("TC-epic-20261116-i3-008 입력 화면을 렌더하면 calc_start_mark 요소가 정확히 1개이고 글자가 비어 있으며 hidden 이다", async () => {
    placeProbe("granted");
    await openBirth();

    const marks = marksIn();
    expect(marks, `요소 ${CALC_START_MARK_KEY} 개수`).toHaveLength(1);
    expect(marks[0]?.textContent, "표지 요소의 글자").toBe("");
    expect(marks[0]?.hasAttribute("hidden"), "표지 요소의 hidden 속성").toBe(true);
  });

  it("TC-epic-20261116-i3-008 (가) 유형 페이지를 렌더만 하면 calc_start 가 0건이고 세 버튼이 입력 화면을 가리키며 입력 화면을 열면 type_page_view 뒤에 calc_start 가 1건이다", async () => {
    const { typePageUxKey } = await import("@/server/type-pages/ux-key");
    const probe = placeProbe("granted");
    const problems: string[] = [];

    await openTypePage();
    for (const element of ["cta_top", "cta_systems", "cta_bottom"] as const) {
      const key = typePageUxKey(element);
      const found = allByKey(document, key);
      const href = found[0]?.getAttribute("href") ?? "";
      if (found.length !== 1 || pathOf(href) !== "/birth") problems.push(`${element}: Key ${JSON.stringify(key)} 요소 ${found.length}개 href 경로 ${JSON.stringify(pathOf(href))}`);
    }
    if (calcStartCalls(probe).length !== 0) problems.push(`유형 페이지만 렌더한 뒤 calc_start ${calcStartCalls(probe).length}건`);
    closeScreen();

    await openBirth();
    const names = flowNames(probe);
    const calc = calcStartCalls(probe);
    const firstCalc = names.indexOf("calc_start");
    const lastBefore = Math.max(names.lastIndexOf("type_page_view"), names.lastIndexOf("page_view"));
    if (calc.length !== 1) problems.push(`입력 화면을 열면 calc_start 가 1건이어야 하는데 ${calc.length}건이다. 이벤트 순서 ${JSON.stringify(names)}`);
    else if (lastBefore < 0 || firstCalc < lastBefore) problems.push(`calc_start 가 type_page_view·page_view 뒤여야 한다. 이벤트 순서 ${JSON.stringify(names)}`);
    const keys = calc[0] === undefined ? [] : Object.keys(customParamsOf(calc[0]));
    if (keys.length !== 0) problems.push(`calc_start 사용자 정의 매개변수 키 ${JSON.stringify(keys)}`);
    problems.push(...leakedValues(probe).map((value) => `출생 입력 값이 실렸다: ${value}`));

    expect(problems.length, summarize("(가) 유형 페이지 뒤 입력 화면 열기", problems)).toBe(0);
  });

  it("TC-epic-20261116-i3-008 (나) 입력 화면을 닫고 다시 열 때마다 calc_start 가 정확히 1건이고 StrictMode 렌더 한 번에서도 1건이다", async () => {
    const probe = placeProbe("granted");
    const problems: string[] = [];

    const opens = [{ label: "첫 렌더", strict: false }, { label: "둘째 렌더", strict: false }, { label: "StrictMode 렌더", strict: true }];
    for (const { label, strict } of opens) {
      const before = calcStartCalls(probe).length;
      await openBirth(strict);
      const delta = calcStartCalls(probe).length - before;
      if (delta !== 1) problems.push(`${label}: calc_start ${delta}건`);
      closeScreen();
    }
    if (calcStartCalls(probe).length !== opens.length) problems.push(`열 번 모두 합쳐 ${opens.length}건이어야 하는데 ${calcStartCalls(probe).length}건이다`);
    problems.push(...leakedValues(probe).map((value) => `출생 입력 값이 실렸다: ${value}`));

    expect(problems.length, summarize("(나) 열 때마다 1건", problems)).toBe(0);
  });

  it("TC-epic-20261116-i3-008 (다) 생년월일 칸에 글을 쓰고 잘못된 날짜로 제출해 오류가 표시돼도 calc_start 가 늘지 않고 1건 그대로다", async () => {
    const probe = placeProbe("granted");
    const problems: string[] = [];

    const view = await openBirth();
    const opened = calcStartCalls(probe).length;
    if (opened !== 1) problems.push(`열었을 때 calc_start ${opened}건`);
    const errorsShown = await submitInvalidDate(view);
    if (errorsShown < 1) problems.push(`잘못된 날짜를 제출해도 오류 표시가 없다(표시 요소 ${errorsShown}개). 이 시험은 오류가 표시된 뒤의 호출 수를 보려는 것이다`);
    const after = calcStartCalls(probe).length;
    if (after !== 1) problems.push(`입력·오류 뒤 calc_start ${after}건`);
    problems.push(...leakedValues(probe).map((value) => `출생 입력 값이 실렸다: ${value}`));

    expect(problems.length, summarize("(다) 입력·오류 뒤 호출 수", problems)).toBe(0);
  });

  it("TC-epic-20261116-i3-008 (라) 동의를 거부한 문맥에서 입력 화면을 열면 calc_start 가 0건이고 허용한 문맥에서는 같은 화면이 1건이다", async () => {
    const probe = placeProbe("denied");
    const problems: string[] = [];

    await openBirth();
    if (marksIn().length !== 1) problems.push(`거부 문맥에서 화면이 열리지 않았다(표지 요소 ${marksIn().length}개)`);
    if (calcStartCalls(probe).length !== 0) problems.push(`거부 문맥 calc_start ${calcStartCalls(probe).length}건`);
    if (eventsOf(probe).length !== 0) problems.push(`거부 문맥 이벤트 ${eventsOf(probe).length}건`);
    closeScreen();
    problems.push(...(await positiveControl("(라) 대조")));

    expect(problems.length, summarize("(라) 동의 거부", problems)).toBe(0);
  });

  it("TC-epic-20261116-i3-008 (마) 동의를 고르기 전에 입력 화면을 열면 calc_start 가 0건이고 허용을 골라도 거꾸로 나가지 않으며 그 뒤 화면을 새로 열면 1건이다", async () => {
    const probe = placeProbe(null);
    const problems: string[] = [];

    await openBirth();
    if (marksIn().length !== 1) problems.push(`미선택 문맥에서 화면이 열리지 않았다(표지 요소 ${marksIn().length}개)`);
    if (calcStartCalls(probe).length !== 0) problems.push(`렌더 직후 calc_start ${calcStartCalls(probe).length}건`);
    setConsent("granted");
    await flush(400);
    if (calcStartCalls(probe).length !== 0) problems.push(`허용을 고른 뒤 calc_start ${calcStartCalls(probe).length}건`);
    closeScreen();

    await openBirth();
    if (calcStartCalls(probe).length !== 1) problems.push(`허용을 고른 뒤 화면을 새로 열면 calc_start 가 1건이어야 하는데 ${calcStartCalls(probe).length}건이다`);
    problems.push(...leakedValues(probe).map((value) => `출생 입력 값이 실렸다: ${value}`));

    expect(problems.length, summarize("(마) 동의 고르기 전", problems)).toBe(0);
  });

  it("TC-epic-20261116-i3-008 (바) 입력 화면이 열린 채 거부에서 허용으로 바뀌어도 calc_start 가 0건이고 그 뒤 화면을 새로 열면 1건이다", async () => {
    const probe = placeProbe("denied");
    const problems: string[] = [];

    await openBirth();
    if (marksIn().length !== 1) problems.push(`거부 문맥에서 화면이 열리지 않았다(표지 요소 ${marksIn().length}개)`);
    if (calcStartCalls(probe).length !== 0) problems.push(`거부 문맥 렌더 직후 calc_start ${calcStartCalls(probe).length}건`);
    setConsent("granted");
    await flush(400);
    if (marksIn().length !== 1) problems.push(`허용으로 바뀐 뒤 표지 요소 ${marksIn().length}개(화면이 닫히지 않아야 한다)`);
    if (calcStartCalls(probe).length !== 0) problems.push(`열린 채 허용으로 바뀐 뒤 calc_start ${calcStartCalls(probe).length}건`);
    closeScreen();

    await openBirth();
    if (calcStartCalls(probe).length !== 1) problems.push(`허용으로 바뀐 뒤 화면을 새로 열면 calc_start 가 1건이어야 하는데 ${calcStartCalls(probe).length}건이다`);
    problems.push(...leakedValues(probe).map((value) => `출생 입력 값이 실렸다: ${value}`));

    expect(problems.length, summarize("(바) 열린 채 거부에서 허용", problems)).toBe(0);
  });
});
