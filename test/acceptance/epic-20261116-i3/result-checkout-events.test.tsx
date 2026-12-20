// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * TC-epic-20261116-i3-009(widget, `baseline: green`): 결과 화면·결제 화면·반응 저장·구매 버튼 이벤트가 지금 정의대로 각각 나가고 동의하지 않으면 나가지 않는다.
 *
 * 머리 단언은 GA4 대역 1건(`trackEvent('result_section_view', …)` 한 번에 1건)과 `fixtures` 가 1개 이상인 것 그리고 첫 항목 `i` 가 있는 것이다.
 * `baseline: green` 이라 새 문장·`typePageUxKey` 출력처럼 뒤 task 가 채울 값은 머리에 두지 않는다. 결과는 `fixtures` 의 첫 입력 하나만 쓴다.
 * 결제 화면은 결제 route 본문과 같은 `checkoutPageElement` 로 그린다(앞 증분 시험이 쓴 인자 꼴 그대로). 결제창 여는 쪽은 호출 수만 세는 대역(`installOpenerDouble`)이다.
 * `reaction_view` 는 이 TC 가 세는 이벤트가 아니라서 이벤트 목록에서 뺀다. 동의 거부·미선택 문맥에서는 `reaction_view` 를 포함한 모든 이벤트가 0건이어야 한다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import { resetAnalyticsForTest } from "@/lib/analytics/client";

import { fixtureResultId, loadAxes } from "../../../integration_test/acceptance/epic-20261116-i3/support/heads";
import { seedFixtureResults, type FixtureResult } from "../../../integration_test/acceptance/epic-20261116-i3/support/fixture-results";
import { OTU_CONSENT_CHECKBOX, OTU_PAY_BUTTON } from "../../../integration_test/acceptance/epic-20261102/support/keys";
import { T_NEW } from "../../../integration_test/acceptance/epic-20261104/support/clock";
import { resetEpicContext, useCreatorBrowser, useSalesOpenKo } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { installIntersectionObserverStub, resetIntersectionObserverStub } from "../epic-20261104/support/observer";
import { KEY, allByKey, byKey, freshDb, installOpenerDouble, settle, visit } from "../epic-20261115-i2/support/widget-context";
import { createReactionBridge } from "../result-expectation-gap/support/reaction-bridge";
import { customParamsOf, eventsOf, expectProbeCatchesEvent, installProbe, resetProbe, type Probe, type ProbeConsent } from "./support/ga4-head";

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

const probes: Probe[] = [];
const bridges: { uninstall(): void }[] = [];

afterEach(() => {
  cleanup();
  for (const probe of probes.splice(0)) resetProbe(probe);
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

const WATCHED = ["result_view", "trait_feedback", "checkout_view", "purchase_button_click"];

function openProbe(consent: ProbeConsent): Probe {
  const probe = installProbe(consent);
  probes.push(probe);
  return probe;
}

/**
 * 시험 D1 은 파일에서 한 번만 비우고 픽스처 결과를 넣는다. 반응 저장소 모듈이 처음 만든 D1 연결을 붙잡고 있어 시험마다 D1 을 새로 만들면 그 연결이 낡는다.
 * 첫 결과 `r` 과 그 화면의 첫 반응 항목 `i` 를 내고 그 항목의 저장된 반응을 지워 시험마다 같은 상태에서 시작한다.
 */
let seeded: Promise<readonly FixtureResult[]> | null = null;

async function prepareFirstResult(): Promise<{ r: FixtureResult; observation: Observation; i: ReactionItem }> {
  seeded ??= freshDb().then(async (db) => (await seedFixtureResults(db)).results);
  const results = await seeded;
  expect(results.length, "머리: fixtures 길이(subtypeKindFixtures 의 입력 수)").toBeGreaterThanOrEqual(1);
  const r = results[0] as FixtureResult;
  expect(r.resultId, "머리: 결과 아이디는 fx-<inputId> 다").toBe(fixtureResultId(r.inputId));

  useCreatorBrowser(r.resultId);
  const { observeSubtypeScreen } = await import("@/test-support/subtype-screen");
  const observation = await observeSubtypeScreen({ resultId: r.resultId, locale: "ko", creator: true });
  expect(observation.reactionItems.length, `머리: r(${r.resultId}) 의 반응 항목 수`).toBeGreaterThanOrEqual(1);
  const i = observation.reactionItems[0] as ReactionItem;

  const { getReactionStore } = await import("@/server/reactions/reaction-store");
  await getReactionStore().clearReaction(r.resultId, i.itemKey);
  return { r, observation, i };
}

/** 결과를 만든 브라우저 문맥에서 r 의 ko 결과 화면을 그리고 반응 요청을 처리기에 닿게 한다. */
async function renderResultScreen(resultId: string): Promise<void> {
  useSalesOpenKo();
  useCreatorBrowser(resultId);
  const { readRequestCookieHeader } = await import("@/server/result-view/request-cookie");
  const cookie = await readRequestCookieHeader();
  const { getReactionStore } = await import("@/server/reactions/reaction-store");
  const bridge = createReactionBridge({ store: getReactionStore(), cookie: () => cookie });
  bridge.install();
  bridges.push(bridge);

  installIntersectionObserverStub();
  visit(`/ko/result/${resultId}`);
  const { resultPageElement } = await import("@/components/result-layout/result-page-element");
  render(await resultPageElement("ko", resultId));
  await settle();
}

/** `reaction_text` 글이 itemText 인 항목의 맞다를 누르고 그 항목의 저장됨이 보일 때까지 기다린다. */
async function pressYes(itemText: string, label = ""): Promise<void> {
  const textElement = allByKey(document, KEY.reactionText).find((element) => (element.textContent ?? "").trim() === itemText);
  expect(textElement, `reaction_text 글이 「${itemText}」 인 항목`).toBeDefined();
  let host: Element | null = textElement ?? null;
  while (host !== null && byKey(host, KEY.reactionYes) === null) host = host.parentElement;
  const yes = host === null ? null : byKey(host, KEY.reactionYes);
  expect(yes, "그 항목의 reaction_yes").not.toBeNull();
  fireEvent.click(yes as Element);
  await waitFor(() => expect(host === null ? null : byKey(host, KEY.reactionSaved), `${label} 그 항목의 reaction_saved`).not.toBeNull(), { timeout: 5000 });
  await settle();
}

/** 결과 화면의 guide_button 이 하나이고 결제 주소로 이어지는지 보고 그 경로를 낸다. */
function guideButtonPath(resultId: string): string {
  const guides = allByKey(document, KEY.guideButton);
  expect(guides, "결과 화면의 guide_button 수").toHaveLength(1);
  const href = guides[0]?.getAttribute("href") ?? "";
  const path = new URL(href, "https://crossfate.app").pathname;
  expect(path.endsWith(`/result/${resultId}/checkout`), `guide_button href ${href}`).toBe(true);
  return path;
}

/** 그 주소의 결제 화면을 그리고 동의 칸을 확인한 뒤 결제 버튼을 한 번 누른다. 결제창 대역의 호출 수를 낸다. */
async function payOnCheckout(resultId: string, path: string): Promise<number> {
  const opener = await installOpenerDouble();
  visit(path);
  const { checkoutPageElement } = await import("@/test-support/epic-20261104");
  const { container } = render(await checkoutPageElement({ product: "luck-deep", subjectId: resultId, locale: "ko", now: T_NEW() }));
  await settle();

  const productName = byKey(container, KEY.productName);
  expect(productName, "결제 화면의 product_name").not.toBeNull();
  expect((productName?.textContent ?? "").trim(), "product_name 글").not.toBe("");

  const consent = byKey(container, OTU_CONSENT_CHECKBOX);
  const pay = byKey(container, OTU_PAY_BUTTON);
  expect(consent, "결제 확인 칸").not.toBeNull();
  expect(pay, "결제 버튼").not.toBeNull();
  // 이미 체크돼 있으면 누르지 않는다(누르면 풀린다).
  if (consent instanceof HTMLInputElement && !consent.checked) fireEvent.click(consent);
  expect(consent instanceof HTMLInputElement && consent.checked, "결제 확인 칸이 체크됨").toBe(true);
  if (pay !== null) fireEvent.click(pay);
  await waitFor(() => expect(opener.calls(), "결제창 대역 호출 수").toBe(1), { timeout: 5000 });
  await settle();
  return opener.calls();
}

/** 이벤트 매개변수 값 가운데 그 입력의 출생 입력 값(생년월일 두 꼴·성별·출생 시각·출생지)이나 결과 아이디와 같은 것을 모은다. */
function leakedValues(result: FixtureResult, probe: Probe): string[] {
  const { input } = result;
  const place = [input.lat, input.lon].filter((value): value is number => typeof value === "number").map(String);
  const forbidden = [input.date, input.date.replaceAll("-", ""), input.gender, input.time, ...place, result.resultId].filter(
    (value): value is string => typeof value === "string" && value !== "",
  );
  return eventsOf(probe).flatMap((call) =>
    Object.values(customParamsOf(call))
      .map(String)
      .filter((value) => forbidden.includes(value)),
  );
}

describe("결과 화면·결제 화면·반응 저장·구매 버튼 이벤트", () => {
  it("TC-epic-20261116-i3-009 결과 화면·결제 화면·반응 저장·구매 버튼 이벤트가 지금 정의대로 각각 나가고 동의하지 않으면 나가지 않는다", async () => {
    // 머리: GA4 대역이 이벤트 한 건을 잡는다.
    expectProbeCatchesEvent();
    const { r, observation, i } = await prepareFirstResult();

    // (가) 동의한 문맥에서 결과 화면을 그리고 i 의 맞다를 누른다.
    const probe = openProbe("granted");
    await renderResultScreen(r.resultId);
    const path = guideButtonPath(r.resultId);
    await pressYes(i.text);
    cleanup();

    // (나) 그 주소의 결제 화면을 그리고 결제 버튼을 한 번 누른다.
    const openerCalls = await payOnCheckout(r.resultId, path);

    // 관측: reaction_view 를 뺀 이벤트가 네 개뿐이고 그 건수·순서·매개변수를 본다.
    const events = eventsOf(probe).filter((call) => call.name !== "reaction_view");
    expect(events.map((call) => call.name), "reaction_view 를 뺀 이벤트의 이름과 순서").toEqual(WATCHED);
    const [resultView, traitFeedback, checkoutView, purchaseClick] = events;
    const { computeAxes } = await loadAxes();
    const resultViewParams = customParamsOf(resultView!);
    expect(Object.keys(resultViewParams).sort(), "result_view 사용자 정의 매개변수 키(variant 없음)").toEqual(["type_changed", "type_key"]);
    expect(resultViewParams.type_key, "result_view type_key").toBe(computeAxes(r.input).typeKey);
    expect(["true", "false"], `result_view type_changed 값 ${JSON.stringify(resultViewParams.type_changed)}`).toContain(resultViewParams.type_changed);
    expect(Object.keys(customParamsOf(traitFeedback!)).sort(), "trait_feedback 사용자 정의 매개변수 키").toEqual(i.variant === null ? ["axis", "value"] : ["axis", "value", "variant"]);
    expect(customParamsOf(traitFeedback!), "trait_feedback 값").toMatchObject({ axis: i.axis, value: "yes", ...(i.variant === null ? {} : { variant: i.variant }) });
    expect(i.variant === null ? null : observation.subtypeCode, "i 의 variant 는 항목 출처가 세부형 문장일 때만 그 결과의 세부형 코드다").toBe(i.variant);
    expect(customParamsOf(checkoutView!), "checkout_view 사용자 정의 매개변수").toEqual({ product: "luck-deep" });
    expect(customParamsOf(purchaseClick!), "purchase_button_click 사용자 정의 매개변수").toEqual({ product: "luck-deep" });
    expect(leakedValues(r, probe), "이벤트 매개변수 값 가운데 출생 입력 값·결과 아이디와 같은 것").toEqual([]);
    expect(openerCalls, "결제창 대역 호출 수").toBe(1);
  });

  it("TC-epic-20261116-i3-009 결과 화면·결제 화면·반응 저장·구매 버튼 이벤트가 지금 정의대로 각각 나가고 동의하지 않으면 나가지 않는다 (동의 거부·미선택 문맥)", async () => {
    // 머리: GA4 대역이 이벤트 한 건을 잡는다.
    expectProbeCatchesEvent();

    // (다) 동의 거부와 아직 고르지 않은 문맥에서 결과 화면 렌더와 맞다 누르기와 결제 화면 흐름을 되풀이한다.
    for (const consent of ["denied", null] as const) {
      const label = `consent ${consent ?? "unset"}`;
      const { r, i } = await prepareFirstResult();
      const probe = openProbe(consent);
      await renderResultScreen(r.resultId);
      const path = guideButtonPath(r.resultId);
      await pressYes(i.text, label);
      cleanup();
      const openerCalls = await payOnCheckout(r.resultId, path);

      expect(
        eventsOf(probe).map((call) => call.name),
        `${label} 이벤트(reaction_view 를 포함한 전부)`,
      ).toEqual([]);
      const { getReactionStore } = await import("@/server/reactions/reaction-store");
      const rows = (await getReactionStore().listReactionRows()).filter((row) => row.resultId === r.resultId && row.itemKey === i.itemKey);
      expect(
        rows.map((row) => row.value),
        `${label} 맞다 저장 요청은 성공해 그 항목의 행이 저장된다`,
      ).toEqual(["yes"]);
      expect(openerCalls, `${label} 결제창 대역 호출 수`).toBe(1);

      cleanup();
      resetProbe(probe);
      probes.splice(probes.indexOf(probe), 1);
      for (const bridge of bridges.splice(0)) bridge.uninstall();
      resetIntersectionObserverStub();
      resetEpicContext();
    }
  });
});
