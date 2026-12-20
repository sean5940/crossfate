// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * TC-epic-20261116-i2-003(widget): axis-only 결과를 열면 reaction_view 가 variant 와 함께 1건 나가고 새 세부형 항목 저장은 variant 가 붙은
 * trait_feedback 1건이며 동의하지 않으면 두 이벤트 모두 0건이다.
 *
 * 머리 단언은 GA4 대역 1건(`trackEvent('result_section_view', …)` 한 번에 1건)과 F 머리 단언, 고르는 결과의 존재다.
 * 새 세부형 항목 `i` 와 `reaction_view` 를 내는 쪽은 이 TC 를 소유한 task 가 채우는 값이라 머리가 아니라 본문에서 견준다.
 * 「없으면 실패」 전제는 `throw` 가 아니라 `expect` 로 쓴다. 여섯 경우 (가)~(바)는 모두 돌고 어긋난 곳을 모아 한 번에 견준다.
 * 화면 관측기와 F 넣기는 jsdom 에서 읽히지 않는 모듈을 대체해 쓴다(support/jsdom-support.ts).
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import { installGtagProbe, type GtagCall } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest } from "@/lib/analytics/client";

import { expectFixtureHead, seedFixtureResults, type FixtureResult } from "../../../integration_test/acceptance/epic-20261116-i2/support/fixture-results";
import { resetEpicContext, useCreatorBrowser, useOtherBrowser, useSalesOpenKo } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { installIntersectionObserverStub, resetIntersectionObserverStub } from "../epic-20261104/support/observer";
import { KEY, MEASUREMENT_ID, allByKey, byKey, customParams, eventCalls, freshDb, probeCountOfOneEvent, restoreProbes, settle, visit } from "../epic-20261115-i2/support/widget-context";
import { createReactionBridge } from "../result-expectation-gap/support/reaction-bridge";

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

vi.setConfig({ testTimeout: 900_000, hookTimeout: 300_000 });

const bridges: { uninstall(): void }[] = [];
const probes: { restore(): void }[] = [];

afterEach(() => {
  cleanup();
  restoreProbes();
  for (const probe of probes.splice(0)) probe.restore();
  resetAnalyticsForTest();
  for (const bridge of bridges.splice(0)) bridge.uninstall();
  resetIntersectionObserverStub();
  resetEpicContext();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
  visit("/");
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

type Observation = Awaited<ReturnType<typeof import("@/test-support/subtype-screen").observeSubtypeScreen>>;
type ReactionItem = Observation["reactionItems"][number];
type Consent = "granted" | "denied" | null;

interface Session {
  /** 화면을 그린 직후의 이벤트 호출(`event` 명령만). */
  rendered: GtagCall[];
  /** 항목을 눌러 저장됨을 기다린 뒤의 이벤트 호출. 누르지 않았으면 rendered 와 같다. */
  all: GtagCall[];
}

/** 결과 화면을 그리고(C 또는 S) 글이 itemText 인 항목의 맞다를 눌러 저장됨이 보일 때까지 기다린다. itemText 가 null 이면 누르지 않는다. */
async function session(result: FixtureResult, opts: { creator: boolean; consent: Consent; itemText: string | null }): Promise<Session> {
  useSalesOpenKo();
  if (opts.creator) useCreatorBrowser(result.resultId);
  else useOtherBrowser(result.resultId);
  const { readRequestCookieHeader } = await import("@/server/result-view/request-cookie");
  const cookie = await readRequestCookieHeader();
  const { getReactionStore } = await import("@/server/reactions/reaction-store");
  const bridge = createReactionBridge({ store: getReactionStore(), cookie: () => cookie });
  bridge.install();
  bridges.push(bridge);

  visit(`/ko/result/${result.resultId}`);
  installIntersectionObserverStub();
  resetAnalyticsForTest();
  const probe = installGtagProbe({ consent: opts.consent ?? undefined, measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
  probes.push(probe);
  const { resultPageElement } = await import("@/components/result-layout/result-page-element");
  render(await resultPageElement("ko", result.resultId));
  await settle();
  const rendered = eventCalls(probe).map((call) => ({ ...call }));

  if (opts.itemText !== null) {
    const textElement = allByKey(document, KEY.reactionText).find((element) => (element.textContent ?? "").trim() === opts.itemText);
    let host: Element | null = textElement ?? null;
    while (host !== null && byKey(host, KEY.reactionYes) === null) host = host.parentElement;
    const yes = host === null ? null : byKey(host, KEY.reactionYes);
    if (yes !== null) {
      fireEvent.click(yes);
      try {
        await waitFor(() => expect(host === null ? null : byKey(host, KEY.reactionSaved)).not.toBeNull(), { timeout: 5000 });
      } catch {
        // 저장됨이 안 보여도 이벤트 수는 아래에서 견준다.
      }
      await settle();
    }
  }
  const all = eventCalls(probe).map((call) => ({ ...call }));
  cleanup();
  probe.restore();
  probes.splice(probes.indexOf(probe), 1);
  bridge.uninstall();
  bridges.splice(bridges.indexOf(bridge), 1);
  resetIntersectionObserverStub();
  return { rendered, all };
}

const named = (calls: readonly GtagCall[], name: string) => calls.filter((call) => call.name === name);

/** 그 결과의 출생 입력 값(생년월일 두 꼴·성별·출생 시각·출생지)과 결과 아이디가 이벤트 매개변수 값에 든 것을 모은다. */
function leakedValues(result: FixtureResult, all: readonly GtagCall[]): string[] {
  const { input } = result;
  const place = [input.lat, input.lon].filter((value): value is number => typeof value === "number").map(String);
  const forbidden = [input.date, input.date.replaceAll("-", ""), input.gender, input.time, ...place, result.resultId].filter(
    (value): value is string => typeof value === "string" && value !== "",
  );
  return all.flatMap((call) =>
    Object.values(customParams(call))
      .map(String)
      .filter((value) => forbidden.includes(value)),
  );
}

describe("반응 영역 보기·저장 이벤트", () => {
  it("TC-epic-20261116-i2-003 axis-only 결과를 열면 reaction_view 가 variant 와 함께 1건 나가고 새 세부형 항목 저장은 variant 가 붙은 trait_feedback 1건이며 동의하지 않으면 두 이벤트 모두 0건이다", async () => {
    // 머리: GA4 대역이 이벤트 한 건을 잡는다.
    expect(probeCountOfOneEvent(), "머리: result_section_view 한 건이 GA4 대역에 잡혀야 한다").toBe(1);

    // 머리: F 머리 단언
    const { fixtures, results } = await seedFixtureResults(await freshDb());
    await expectFixtureHead(fixtures);

    const { observeSubtypeScreen } = await import("@/test-support/subtype-screen");
    const { SUBTYPE_CODES, SUBTYPE_SENTENCE_CODES, typeCodeOf } = await import("@/server/result-view/subtypes");
    const { computeAxes } = await import("../../../packages/axes/src/index");

    const observe = async (result: FixtureResult): Promise<Observation> => {
      useCreatorBrowser(result.resultId);
      return observeSubtypeScreen({ resultId: result.resultId, locale: "ko", creator: true });
    };

    // 머리: a·j·r·u 를 고른다. 없으면 실패(expect). u 는 나눌 수 없는 대유형 픽스처가 있을 때만 (라)를 돈다.
    const a = results.find((result) => result.kind === "axis-only");
    expect(a, "a: axis-only 갈래 첫 결과").toBeDefined();
    const r = results.find((result) => result.kind === "subtype-trait");
    expect(r, "r: subtype-trait 갈래 첫 결과").toBeDefined();
    const u = results.find((result) => result.kind === "undivided");
    if (a === undefined || r === undefined) return;
    const aObservation = await observe(a);
    const rObservation = await observe(r);
    const uObservation = u === undefined ? undefined : await observe(u);
    const j = aObservation.reactionItems.find((item) => item.variant === null);
    expect(j, `j: a(${a.resultId}) 의 variant 가 없는 첫 반응 항목`).toBeDefined();
    const i: ReactionItem | undefined = aObservation.reactionItems.find((item) => item.variant !== null);
    const rItem: ReactionItem | undefined = rObservation.reactionItems.find((item) => item.variant !== null);

    const problems: string[] = [];
    const check = (label: string, ok: boolean, detail: unknown) => {
      if (!ok) problems.push(`${label}: ${typeof detail === "string" ? detail : JSON.stringify(detail)}`);
    };
    const keysOf = (call: GtagCall | undefined) => Object.keys(call === undefined ? {} : customParams(call)).sort();
    const paramsOf = (call: GtagCall | undefined) => (call === undefined ? {} : customParams(call));

    // (가) C 문맥에서 a 를 열고 i 의 맞다를 누른다.
    const caseA = await session(a, { creator: true, consent: "granted", itemText: i?.text ?? null });
    const viewA = named(caseA.rendered, "reaction_view");
    check("(가) 렌더 직후 reaction_view 수", viewA.length === 1, `${viewA.length}건`);
    check("(가) reaction_view 키", JSON.stringify(keysOf(viewA[0])) === JSON.stringify(["variant"]), keysOf(viewA[0]));
    check("(가) reaction_view variant 가 a 의 세부형 코드", paramsOf(viewA[0]).variant === aObservation.subtypeCode && (SUBTYPE_CODES as readonly string[]).includes(String(paramsOf(viewA[0]).variant)), paramsOf(viewA[0]));
    check("(가) 새 세부형 항목 i 가 화면에 있다", i !== undefined, `a 의 반응 항목 variant ${JSON.stringify(aObservation.reactionItems.map((item) => item.variant))}`);
    const feedbackA = named(caseA.all, "trait_feedback");
    check("(가) trait_feedback 수", feedbackA.length === 1, `${feedbackA.length}건`);
    check("(가) trait_feedback 키", JSON.stringify(keysOf(feedbackA[0])) === JSON.stringify(["axis", "value", "variant"]), keysOf(feedbackA[0]));
    check("(가) trait_feedback value·variant·axis", paramsOf(feedbackA[0]).value === "yes" && paramsOf(feedbackA[0]).variant === aObservation.subtypeCode && (SUBTYPE_SENTENCE_CODES as readonly string[]).includes(String(paramsOf(feedbackA[0]).variant)) && paramsOf(feedbackA[0]).axis === i?.axis, paramsOf(feedbackA[0]));
    check("(가) 저장 뒤에도 reaction_view 1건", named(caseA.all, "reaction_view").length === 1, `${named(caseA.all, "reaction_view").length}건`);
    check("(가) 이벤트 매개변수에 든 출생 입력·결과 아이디", leakedValues(a, caseA.all).length === 0, leakedValues(a, caseA.all));

    // (나) 같은 화면에서 j 의 맞다를 누른다.
    const caseJ = await session(a, { creator: true, consent: "granted", itemText: j?.text ?? null });
    const feedbackJ = named(caseJ.all, "trait_feedback");
    check("(나) trait_feedback 수", feedbackJ.length === 1, `${feedbackJ.length}건`);
    check("(나) trait_feedback 키(variant 없음)", JSON.stringify(keysOf(feedbackJ[0])) === JSON.stringify(["axis", "value"]), keysOf(feedbackJ[0]));
    check("(나) value·axis", paramsOf(feedbackJ[0]).value === "yes" && paramsOf(feedbackJ[0]).axis === j?.axis, paramsOf(feedbackJ[0]));
    check("(나) 이벤트 매개변수에 든 출생 입력·결과 아이디", leakedValues(a, caseJ.all).length === 0, leakedValues(a, caseJ.all));

    // (다) subtype-trait 결과 r 의 첫 세부형 항목.
    const caseR = await session(r, { creator: true, consent: "granted", itemText: rItem?.text ?? null });
    const viewR = named(caseR.rendered, "reaction_view");
    const feedbackR = named(caseR.all, "trait_feedback");
    check("(다) r 의 세부형 항목이 화면에 있다", rItem !== undefined, `r 의 반응 항목 variant ${JSON.stringify(rObservation.reactionItems.map((item) => item.variant))}`);
    check("(다) reaction_view 1건에 variant 가 r 의 세부형 코드", viewR.length === 1 && paramsOf(viewR[0]).variant === rObservation.subtypeCode, `${viewR.length}건 ${JSON.stringify(paramsOf(viewR[0]))}`);
    check("(다) trait_feedback 1건에 같은 variant", feedbackR.length === 1 && paramsOf(feedbackR[0]).variant === rObservation.subtypeCode, `${feedbackR.length}건 ${JSON.stringify(paramsOf(feedbackR[0]))}`);
    check("(다) 이벤트 매개변수에 든 출생 입력·결과 아이디", leakedValues(r, caseR.all).length === 0, leakedValues(r, caseR.all));

    // (라) 나눌 수 없는 대유형 결과 u 가 있을 때만 돈다.
    if (u !== undefined && uObservation !== undefined) {
      const first = uObservation.reactionItems[0];
      const caseU = await session(u, { creator: true, consent: "granted", itemText: first?.text ?? null });
      const viewU = named(caseU.rendered, "reaction_view");
      const expectedCode = `${typeCodeOf(computeAxes(u.input).typeKey)}-1`;
      check("(라) reaction_view 1건에 variant 가 typeCodeOf(t)-1", viewU.length === 1 && paramsOf(viewU[0]).variant === expectedCode && (SUBTYPE_CODES as readonly string[]).includes(expectedCode), `${viewU.length}건 ${JSON.stringify(paramsOf(viewU[0]))} 기대 ${expectedCode}`);
      check("(라) 렌더 직후 trait_feedback 0건", named(caseU.rendered, "trait_feedback").length === 0, `${named(caseU.rendered, "trait_feedback").length}건`);
      const feedbackU = named(caseU.all, "trait_feedback");
      check("(라) 항목을 누르면 trait_feedback 1건에 variant 키 없음", feedbackU.length === 1 && !keysOf(feedbackU[0]).includes("variant"), `${feedbackU.length}건 ${JSON.stringify(keysOf(feedbackU[0]))}`);
      check("(라) 이벤트 매개변수에 든 출생 입력·결과 아이디", leakedValues(u, caseU.all).length === 0, leakedValues(u, caseU.all));
    }

    // (마) a 의 화면을 S 문맥에서 렌더하면 반응 항목이 없어 reaction_view 0건.
    const caseS = await session(a, { creator: false, consent: "granted", itemText: null });
    check("(마) S 문맥 reaction_view 수", named(caseS.all, "reaction_view").length === 0, `${named(caseS.all, "reaction_view").length}건`);

    // (바) 동의 거부·미선택이면 두 이벤트 모두 0건이다. 눌러서 저장돼도 이벤트는 나가지 않는다.
    for (const consent of ["denied", null] as const) {
      const caseConsent = await session(a, { creator: true, consent, itemText: i?.text ?? null });
      check(`(바) consent ${consent ?? "unset"} reaction_view·trait_feedback 수`, named(caseConsent.all, "reaction_view").length === 0 && named(caseConsent.all, "trait_feedback").length === 0, caseConsent.all.map((call) => call.name));
    }

    expect(problems, `어긋난 곳 ${problems.length}개(이벤트별 호출 수·매개변수와 결과·문맥)`).toEqual([]);
  });
});
