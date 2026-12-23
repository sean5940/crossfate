// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * TC-epic-20261116-007(widget): 세부형 문장 반응을 저장하면 trait_feedback 이 variant 와 함께 1건 나가고
 * 다른 항목에는 variant 가 없으며 출생 입력 값이 없다.
 *
 * 머리 단언은 시험 몸체 첫머리에서 부른다. GA4 대역 1건(`trackEvent('result_section_view', …)` 한 번에 1건)과 F 머리 단언
 * (`expectFixtureHead`)이 먼저 선다. 그 뒤 F 를 L 먼저 N 다음 순서로 관측해 r·i(variant 있는 항목)·q·j(variant 없는 항목)·
 * a·k(`axis-only` 갈래 첫 항목)·u·m(나눌 수 없는 대유형 항목)을 고르고, 네 경우 (가)~(라)를 차례로 돌린다.
 * 「없으면 실패」 전제는 `throw` 가 아니라 `expect` 로 쓴다. 이 시점에는 variant 있는 항목이 든 결과 r 이 없어 r 고르기에서 멈춘다.
 *
 * 화면 관측기(`observeSubtypeScreen`)와 F 넣기는 jsdom 에서 읽히지 않는 모듈을 대체해 쓴다(support/jsdom-subtype-support.ts, jsdom-legacy-results.ts).
 * 반응 요청은 `POST /api/result-reactions` 를 `handleReactionRequest` 로 넘기는 대역(`createReactionBridge`)으로 받는다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import type { GtagCall } from "@/lib/analytics/__tests__/gtag-probe";

import { expectFixtureHead, seedFixtureResults, type FixtureResult } from "../../../integration_test/acceptance/epic-20261116/support/fixture-results";
import { resetEpicContext, useCreatorBrowser, useSalesOpenKo } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { installIntersectionObserverStub, resetIntersectionObserverStub } from "../epic-20261104/support/observer";
import { KEY, allByKey, byKey, customParams, eventCalls, freshDb, installProbe, probeCountOfOneEvent, restoreProbes, settle, visit } from "../epic-20261115-i2/support/widget-context";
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
vi.mock("@/test-support/legacy-results", async () => (await import("./support/jsdom-legacy-results")).legacyResultsModuleForJsdom);
vi.mock("@/test-support/judgment-regression", async () => (await import("./support/jsdom-subtype-support")).judgmentRegressionModuleForJsdom);
vi.mock("@/test-support/subtype-regression", async () => ({ LEGACY_SUBTYPE_RESULTS_PATH: (await import("./support/jsdom-legacy-results")).LEGACY_SUBTYPE_RESULTS_PATH }));

vi.setConfig({ testTimeout: 900_000, hookTimeout: 300_000 });

/** 시기 항목은 다른 반응 항목과 Key 가 다르다. variant 없는 첫 항목이 시기 항목일 수 있어 두 벌을 모두 본다. */
const ITEM_KEYS = [
  { text: KEY.reactionText, yes: KEY.reactionYes, saved: KEY.reactionSaved },
  { text: "ux.e2_e3_54_23.02.timing_item_text", yes: "ux.e2_e3_54_23.02.timing_yes", saved: "ux.e2_e3_54_23.02.timing_saved" },
] as const;

const bridges: { uninstall(): void }[] = [];

afterEach(() => {
  cleanup();
  restoreProbes();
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

interface Pick {
  result: FixtureResult;
  observation: Observation;
  item: ReactionItem;
}

interface Saved {
  feedback: GtagCall[];
  all: GtagCall[];
}

/**
 * 결과를 만든 브라우저 문맥에서 result 의 ko 결과 화면을 그리고 item 의 맞다를 눌러 저장됨이 보일 때까지 기다린다.
 * 앞 경우가 같은 항목을 이미 저장했으면 다시 누를 때 취소가 된다. 그래서 그 항목의 저장된 반응을 먼저 지운다.
 */
async function saveYes(result: FixtureResult, item: ReactionItem): Promise<Saved> {
  const itemText = item.text;
  useSalesOpenKo();
  useCreatorBrowser(result.resultId);
  const { readRequestCookieHeader } = await import("@/server/result-view/request-cookie");
  const cookie = await readRequestCookieHeader();
  const { getReactionStore } = await import("@/server/reactions/reaction-store");
  await getReactionStore().clearReaction(result.resultId, item.itemKey);
  const bridge = createReactionBridge({ store: getReactionStore(), cookie: () => cookie });
  bridge.install();
  bridges.push(bridge);

  visit(`/ko/result/${result.resultId}`);
  installIntersectionObserverStub();
  const probe = installProbe();
  const { resultPageElement } = await import("@/components/result-layout/result-page-element");
  render(await resultPageElement("ko", result.resultId));
  await settle();

  const found = ITEM_KEYS.flatMap((keys) => allByKey(document, keys.text).map((element) => ({ element, keys }))).find(
    ({ element }) => (element.textContent ?? "").trim() === itemText,
  );
  expect(found, `${result.resultId} 의 반응 항목 글 ${JSON.stringify(itemText)}`).toBeDefined();
  if (found === undefined) return { feedback: [], all: [] };
  const { keys } = found;
  let host: Element | null = found.element;
  while (host !== null && byKey(host, keys.yes) === null) host = host.parentElement;
  const yes = host === null ? null : byKey(host, keys.yes);
  expect(yes, `${result.resultId} 항목의 맞다 버튼`).not.toBeNull();
  if (yes !== null) fireEvent.click(yes);
  await waitFor(() => expect(host === null ? null : byKey(host, keys.saved), `${result.resultId} 항목의 저장됨 표시`).not.toBeNull(), { timeout: 5000 });
  await settle();

  const all = eventCalls(probe);
  const saved = { feedback: all.filter((call) => call.name === "trait_feedback"), all };
  cleanup();
  restoreProbes();
  bridge.uninstall();
  bridges.splice(bridges.indexOf(bridge), 1);
  resetIntersectionObserverStub();
  return saved;
}

/** 그 결과의 출생 입력 값(생년월일 두 꼴·성별·출생 시각·출생지)과 결과 아이디가 이벤트 매개변수 값에 든 것을 모은다. */
function leakedValues(result: FixtureResult, all: readonly GtagCall[]): string[] {
  const { input } = result;
  const place = [input.lat, input.lon].filter((value): value is number => typeof value === "number").map(String);
  const forbidden = [input.date, input.date.replaceAll("-", ""), input.gender, input.time, ...place, result.resultId].filter(
    (value): value is string => typeof value === "string" && value !== "",
  );
  return all.flatMap((call) =>
    Object.values(call.params ?? {})
      .map(String)
      .filter((value) => forbidden.includes(value)),
  );
}

describe("반응 저장 이벤트의 variant", () => {
  it("TC-epic-20261116-007 세부형 문장 항목에서 맞다를 저장하면 trait_feedback 이 variant 와 함께 1건 나가고 다른 항목에서는 variant 없이 1건 나가며 출생 입력 값이 없다", async () => {
    // 머리: GA4 대역이 이벤트 한 건을 잡는다.
    expect(probeCountOfOneEvent(), "머리: result_section_view 한 건이 GA4 대역에 잡혀야 한다").toBe(1);

    // 머리: F 머리 단언
    const resetDb = await freshDb();
    const set = await seedFixtureResults(resetDb);
    await expectFixtureHead(set);

    // F 결과 전부를 결과를 만든 브라우저 문맥에서 L 먼저 N 다음 순서로 관측한다.
    const { observeSubtypeScreen } = await import("@/test-support/subtype-screen");
    const { SUBTYPE_SENTENCE_CODES, isTypeSentenceItemKey } = await import("@/server/result-view/subtypes");
    const observations = new Map<string, Observation>();
    const observeFailures: string[] = [];
    for (const result of set.results) {
      useCreatorBrowser(result.resultId);
      try {
        observations.set(result.resultId, await observeSubtypeScreen({ resultId: result.resultId, locale: "ko", creator: true }));
      } catch (error) {
        observeFailures.push(`${result.resultId}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    expect(observeFailures, `머리: 화면 관측이 던진 결과 ${observeFailures.length}개. 앞 셋: ${observeFailures.slice(0, 3).join(" | ")}`).toEqual([]);

    const firstPick = (accept: (item: ReactionItem) => boolean, results: readonly FixtureResult[] = set.results): Pick | null => {
      for (const result of results) {
        const observation = observations.get(result.resultId);
        const item = observation?.reactionItems.find(accept);
        if (observation !== undefined && item !== undefined) return { result, observation, item };
      }
      return null;
    };

    // r·i: variant 가 null 이 아닌 반응 항목이 있는 첫 subtype-trait 결과와 그 첫 항목이다. axis-only 결과도 마지막 자리에 세부형 항목이 올 수 있어 갈래를 먼저 좁힌다.
    const variantItems = [...observations.values()].flatMap((observation) => observation.reactionItems).filter((item) => item.variant !== null).length;
    const r = firstPick((item) => item.variant !== null, set.results.filter((result) => result.kind === "subtype-trait"));
    expect(
      r,
      `r: variant 가 있는 반응 항목이 든 결과가 F ${set.results.length}개 가운데 있다(관측 ${observations.size}개, variant 있는 항목 ${variantItems}개). 없으면 ADR-0039 N절 상류 확인 요청의 신호다`,
    ).not.toBeNull();
    // 갈래마다 variant 가 있는 항목 수가 규칙과 맞는다. subtype-trait 는 1개 이상, axis-only 는 마지막 특징 자리 하나, undivided 는 0개다(epic-20261116-i2 TC-001).
    const variantRange = { "subtype-trait": [1, Number.POSITIVE_INFINITY], "axis-only": [1, 1], undivided: [0, 0] } as const;
    const outOfRange = set.results.flatMap((result) => {
      const count = observations.get(result.resultId)?.reactionItems.filter((item) => item.variant !== null).length ?? 0;
      const [min, max] = variantRange[result.kind];
      return count >= min && count <= max ? [] : [`${result.resultId}(${result.kind}): ${count}개`];
    });
    expect(outOfRange, "variant 가 있는 반응 항목 수가 갈래 규칙과 다른 결과").toEqual([]);

    // q·j: variant 가 null 인 반응 항목이 있는 첫 결과와 그 항목이다.
    const q = firstPick((item) => item.variant === null);
    expect(q, "q: variant 가 없는 반응 항목이 든 결과가 F 에 있다").not.toBeNull();

    // a·k: axis-only 갈래의 첫 픽스처 결과와 그 첫 반응 항목이다.
    const aResult = set.results.find((result) => result.kind === "axis-only");
    expect(aResult, "a: axis-only 갈래 픽스처 결과가 있다").toBeDefined();
    const aObservation = aResult === undefined ? undefined : observations.get(aResult.resultId);
    const k = aObservation?.reactionItems[0];
    expect(k, `k: a(${aResult?.resultId}) 의 첫 반응 항목이 있다`).toBeDefined();

    // u·m: 나눌 수 없는 대유형 픽스처가 있으면 그 첫 결과의 성격 판정 자리 항목, 없으면 첫 항목이다.
    const uResult = set.results.find((result) => result.kind === "undivided");
    const uObservation = uResult === undefined ? undefined : observations.get(uResult.resultId);
    const m = uObservation?.reactionItems.find((item) => isTypeSentenceItemKey(item.itemKey, "personality")) ?? uObservation?.reactionItems[0];
    if (uResult !== undefined) expect(m, `m: u(${uResult.resultId}) 의 반응 항목이 있다`).toBeDefined();

    // 동작과 관측 (가)
    if (r === null || q === null || aResult === undefined || aObservation === undefined || k === undefined) return;
    const saveR = await saveYes(r.result, r.item);
    expect(saveR.feedback, "(가) trait_feedback 수").toHaveLength(1);
    const paramsR = customParams(saveR.feedback[0] as GtagCall);
    expect(Object.keys(paramsR).sort(), "(가) trait_feedback 사용자 정의 매개변수 키").toEqual(["axis", "value", "variant"]);
    expect(paramsR.value, "(가) value").toBe("yes");
    expect(paramsR.variant, "(가) variant 가 r 의 세부형 코드").toBe(r.observation.subtypeCode);
    expect(SUBTYPE_SENTENCE_CODES as readonly string[], "(가) variant 가 SUBTYPE_SENTENCE_CODES 에 든다").toContain(paramsR.variant);
    expect(paramsR.axis, "(가) axis 가 i 의 axis").toBe(r.item.axis);
    expect(paramsR.axis, "(가) axis 가 type").toBe("type");
    expect(leakedValues(r.result, saveR.all), "(가) 이벤트 매개변수 값에 든 출생 입력·결과 아이디").toEqual([]);

    // (나)
    const saveQ = await saveYes(q.result, q.item);
    expect(saveQ.feedback, "(나) trait_feedback 수").toHaveLength(1);
    const paramsQ = customParams(saveQ.feedback[0] as GtagCall);
    expect(Object.keys(paramsQ).sort(), "(나) trait_feedback 사용자 정의 매개변수 키").toEqual(["axis", "value"]);
    expect(paramsQ.value, "(나) value").toBe("yes");
    expect(paramsQ.axis, "(나) axis 가 j 의 axis").toBe(q.item.axis);
    expect(leakedValues(q.result, saveQ.all), "(나) 이벤트 매개변수 값에 든 출생 입력·결과 아이디").toEqual([]);

    // (다)
    // epic-20261116-i2: axis-only 결과의 마지막 자리는 세부형 문장 항목일 수 있다. variant 는 그 항목 출처에 variantOfSource 가 값을 내면 그 결과의 세부형 코드이고 아니면 없다.
    const saveA = await saveYes(aResult, k);
    expect(saveA.feedback, "(다) trait_feedback 수").toHaveLength(1);
    const paramsA = customParams(saveA.feedback[0] as GtagCall);
    if (k.variant === null) expect(Object.keys(paramsA), "(다) variant 키").not.toContain("variant");
    else expect(paramsA.variant, "(다) variant 가 a 의 세부형 코드").toBe(aObservation.subtypeCode);
    expect(paramsA.value, "(다) value").toBe("yes");
    expect(leakedValues(aResult, saveA.all), "(다) 이벤트 매개변수 값에 든 출생 입력·결과 아이디").toEqual([]);

    // (라) 나눌 수 없는 대유형 픽스처가 있을 때만 돈다. 표본에 없으면 견줄 것이 없다.
    if (uResult === undefined || uObservation === undefined || m === undefined) return;
    expect(uObservation.reactionItems.filter((item) => item.variant !== null).map((item) => item.itemKey), "(라) u 의 variant 있는 반응 항목").toEqual([]);
    const saveU = await saveYes(uResult, m);
    expect(saveU.feedback, "(라) trait_feedback 수").toHaveLength(1);
    const paramsU = customParams(saveU.feedback[0] as GtagCall);
    expect(Object.keys(paramsU), "(라) variant 키").not.toContain("variant");
    expect(paramsU.value, "(라) value").toBe("yes");
    expect(leakedValues(uResult, saveU.all), "(라) 이벤트 매개변수 값에 든 출생 입력·결과 아이디").toEqual([]);
  });
});
