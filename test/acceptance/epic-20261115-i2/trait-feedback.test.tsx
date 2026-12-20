// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * TASK-1·2 몫 TC-epic-20261115-i2-007: 대상 판정의 반응 항목에서 맞다를 저장하면 trait_feedback 이 대상 판정 축 값으로 1건 나가고 출생 입력 값이 없다.
 *
 * 파일 머리 단언: GA4 대역 1건 확인(테스트 계획 1절 「GA4 대역」)과 TC 머리(`TARGET_TRAIT_AXES` 꼴, L 에서 대상 판정 축 반응 항목 고르기).
 * 이 파일은 이 에픽 Key 를 찾지 않아 Key 단언을 두지 않는다. 반응 항목과 축은 기존 함수(`buildResultReading`·`selectReactionItems`·`traitAxisOfSource`)로 고른다.
 * 이번 증분은 대상 판정이 0개라(TASK-0a, ADR-0040 N절) `TARGET_TRAIT_AXES` 가 비어 머리에서 assertion 으로 멈춘다.
 * 테스트 계획은 이 TC 에 baseline: green 을 달았지만 그 판단은 대상 판정이 있다는 전제였다. 건너뛰게 바꾸지 않고 계획의 메시지를 싣고 실패하게 둔다(하네스 수리 결정 2026-11-18 (3)).
 * 반응 요청은 `POST /api/result-reactions` 를 `handleReactionRequest` 로 넘기는 대역(`createReactionBridge`)으로 받는다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { GtagCall } from "@/lib/analytics/__tests__/gtag-probe";

import { resetEpicContext, useCreatorBrowser, useSalesOpenKo } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { NO_TARGET_TRAIT_ITEM, R0, loadNarrate, readLegacyJudgmentDump } from "../../../integration_test/acceptance/epic-20261115-i2/support/heads";
import { installIntersectionObserverStub, resetIntersectionObserverStub } from "../epic-20261104/support/observer";
import { createReactionBridge } from "../result-expectation-gap/support/reaction-bridge";

import { KEY, allByKey, byKey, customParams, eventCalls, fixtureDbHandle, freshDb, installProbe, probeCountOfOneEvent, restoreProbes, settle, visit } from "./support/widget-context";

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

vi.setConfig({ testTimeout: 300_000, hookTimeout: 300_000 });

const bridges: { uninstall(): void }[] = [];

beforeEach(async () => {
  expect(probeCountOfOneEvent(), "머리: result_section_view 한 건이 GA4 대역에 잡혀야 한다").toBe(1);
  await freshDb();
});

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

describe("반응 저장 이벤트", () => {
  it("TC-epic-20261115-i2-007 대상 판정의 반응 항목에서 맞다를 저장하면 trait_feedback 이 대상 판정 축 값으로 1건 나가고 출생 입력 값이 없다", async () => {
    const { JUDGMENT_AUDIT } = await loadNarrate();
    const { TARGET_SYSTEMS, TARGET_TRAIT_AXES } = await import("@/server/result-view/fixed-judgments");
    const { TRAIT_AXES, traitAxisOfSource } = await import("@/server/result-view/timing-item");

    // 머리: 대상 판정 축 목록의 꼴
    expect(
      TARGET_TRAIT_AXES.length,
      `머리: TARGET_TRAIT_AXES 가 비어 있지 않다(대상 판정 ${JSON.stringify(TARGET_SYSTEMS)}). ${NO_TARGET_TRAIT_ITEM}`,
    ).toBeGreaterThan(0);
    expect(TARGET_TRAIT_AXES.filter((axis) => !TRAIT_AXES.includes(axis)), "머리: TRAIT_AXES 밖 축").toEqual([]);
    expect(TARGET_TRAIT_AXES.filter((axis) => axis === "E2" || axis === "E3"), "머리: E2·E3 축").toEqual([]);
    const derived = new Set(
      JUDGMENT_AUDIT.filter((row) => TARGET_SYSTEMS.includes(row.system) && row.area === "personality").map((row) => row.subAxis ?? "type"),
    );
    expect([...TARGET_TRAIT_AXES], "머리: TARGET_SYSTEMS 성격 행의 축을 TRAIT_AXES 순서로 늘어놓은 목록").toEqual(
      TRAIT_AXES.filter((axis) => derived.has(axis)),
    );

    // 머리: L 결과 가운데 반응 항목에 대상 판정 축이 든 첫 결과 r 과 그 항목 i
    const { LEGACY_JUDGMENT_RESULTS_PATH, seedLegacyResults } = await import("@/test-support/legacy-results");
    const { buildResultReading } = await import("@/server/result-view/result-reading");
    // 화면이 내는 반응 항목은 selectReactionItemsFor 가 고른다(epic-20261116-i2: axis-only 결과의 마지막 자리는 성격 설명의 세부형 문장일 수 있다).
    const { selectReactionItemsFor } = await import("@/server/result-view/reaction-items");
    const { variantOfSource } = await import("@/server/result-view/subtypes");
    const seeded = await seedLegacyResults(await fixtureDbHandle(), LEGACY_JUDGMENT_RESULTS_PATH);
    let chosen: { resultId: string; input: (typeof seeded)[number]["input"]; item: { text: string; axis: string; variant: string | undefined } } | null = null;
    for (const row of seeded) {
      const items = selectReactionItemsFor((await buildResultReading(row.input, "ko", R0())).personality);
      const item = items
        .map((candidate) => ({ text: candidate.text, axis: traitAxisOfSource(candidate.source), variant: variantOfSource(candidate.source) as string | undefined }))
        .find((candidate) => TARGET_TRAIT_AXES.includes(candidate.axis));
      if (item !== undefined) {
        chosen = { resultId: row.resultId, input: row.input, item };
        break;
      }
    }
    expect(chosen, `머리: ${NO_TARGET_TRAIT_ITEM} (L ${(await readLegacyJudgmentDump()).rows.length}행)`).not.toBeNull();
    if (chosen === null) return;
    const { resultId, input, item } = chosen;

    // 동작
    useSalesOpenKo();
    useCreatorBrowser(resultId);
    const { readRequestCookieHeader } = await import("@/server/result-view/request-cookie");
    const cookie = await readRequestCookieHeader();
    const { getReactionStore } = await import("@/server/reactions/reaction-store");
    const bridge = createReactionBridge({ store: getReactionStore(), cookie: () => cookie });
    bridge.install();
    bridges.push(bridge);

    visit(`/ko/result/${resultId}`);
    installIntersectionObserverStub();
    const probe = installProbe();
    const { resultPageElement } = await import("@/components/result-layout/result-page-element");
    render(await resultPageElement("ko", resultId));
    await settle();

    const textElement = allByKey(document, KEY.reactionText).find((element) => (element.textContent ?? "").trim() === item.text);
    expect(textElement, `반응 항목 글 ${JSON.stringify(item.text)}`).toBeDefined();
    let host: Element | null = textElement ?? null;
    while (host !== null && byKey(host, KEY.reactionYes) === null) host = host.parentElement;
    const yes = host === null ? null : byKey(host, KEY.reactionYes);
    expect(yes, "그 항목의 맞다 버튼").not.toBeNull();
    if (yes !== null) fireEvent.click(yes);
    await waitFor(() => expect(host === null ? null : byKey(host, KEY.reactionSaved), "그 항목의 저장됨 표시").not.toBeNull(), { timeout: 5000 });
    await settle();

    // 관측
    const feedback = eventCalls(probe).filter((call) => call.name === "trait_feedback");
    expect(feedback, "trait_feedback 수").toHaveLength(1);
    const params = customParams(feedback[0] as GtagCall);
    expect(Object.keys(params).sort(), "trait_feedback 사용자 정의 매개변수 키(variant 는 세부형 항목일 때만)").toEqual(
      item.variant === undefined ? ["axis", "value"] : ["axis", "value", "variant"],
    );
    expect(params.variant, "trait_feedback variant").toBe(item.variant);
    expect(params.axis, "trait_feedback axis").toBe(item.axis);
    expect(TARGET_TRAIT_AXES, "trait_feedback axis 가 TARGET_TRAIT_AXES 안").toContain(params.axis);
    expect(params.value, "trait_feedback value").toBe("yes");

    // 출생지는 BirthInput 의 위도·경도 칸이다. 숫자라 매개변수 값과 견주려고 글로 바꾼다.
    const place = [input.lat, input.lon].filter((value): value is number => typeof value === "number").map(String);
    const forbidden = [input.date, input.date.replaceAll("-", ""), input.gender, input.time, ...place, resultId].filter(
      (value): value is string => typeof value === "string" && value !== "",
    );
    const leaked = eventCalls(probe).flatMap((call) =>
      Object.values(call.params ?? {})
        .map(String)
        .filter((value) => forbidden.includes(value)),
    );
    expect(leaked, "이벤트 매개변수 값에 든 출생 입력·결과 아이디").toEqual([]);
  });
});
