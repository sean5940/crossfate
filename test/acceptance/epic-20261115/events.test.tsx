// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * TASK-2 몫 TC-epic-20261115-007·008·009(모두 baseline: green): 고친 판정 반응 저장·결과 보기·결제 화면 보기·구매 버튼 이벤트가 지금 정의 그대로다.
 *
 * 파일 머리 공통 단언: GA4 대역 1건 확인(TASK-0d context 3절 표). `trackEvent('result_section_view', { section: 'timing' })` 한 번이 1건으로 잡히는지 본다.
 * 화면은 운영 진입점 `resultPageElement(locale, resultId)`(TASK-0a 확인 기록 A12)와
 * 결제 route 본문과 같은 `checkoutPageElement`(epic-20261104 시험 진입점, `checkoutPageContent`)를 jsdom 에 그린다.
 * 테스트 계획은 결제 화면을 `checkoutFlowScreenElement` 로 그리라고 적었다. 그 진입점은 open-to-unlock 때의 결제 화면이라
 * route 가 지금 그리는 `ux.epic_20261104.04.product_name` 이 없다(2026-11-16 이 파일로 확인). 그래서 epic-20261104 TC-043 선례대로 route 와 같은 본문을 그린다.
 * 결제창 대역은 `getPaymentWindowOpener` 를 바꿔 호출 수를 센다(`installOpenerDouble`).
 * 저장소는 `fixtureDb()`(`numberedD1` 로 감싼 `sqliteD1`)다. jsdom 에서는 이관 경로를 풀지 못해 `jsdom-sqlite` 대체를 건다(epic-20261104 와 같다).
 * 결과 r 은 픽스처 L 의 첫 결과다. 이번 증분은 L 이 비어 `REGRESSION_FIXTURE_INPUTS` 첫 입력으로 지금 코드가 만든 결과를 시험 안 임시 덤프로 넣는다(수리 세션 결정 (5)).
 * TC-007 은 `FIXED_TRAIT_AXES` 가 비어 머리 단언에서 assertion 으로 멈춘다(수리 세션 결정 (4). AC-epic-20261115-007 은 이번 증분에 성립하지 않는다).
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { installGtagProbe, type GtagCall } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest, trackEvent } from "@/lib/analytics/client";

import { OTU_CONSENT_CHECKBOX, OTU_PAY_BUTTON } from "../../../integration_test/acceptance/epic-20261102/support/keys";
import { T_NEW } from "../../../integration_test/acceptance/epic-20261104/support/clock";
import { resetEpicContext, useCreatorBrowser, useSalesOpenKo } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { readLegacyJudgmentDump, seedResultR } from "../../../integration_test/acceptance/epic-20261115/support/heads";
import { installIntersectionObserverStub, resetIntersectionObserverStub } from "../epic-20261104/support/observer";
import { createReactionBridge } from "../result-expectation-gap/support/reaction-bridge";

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

const MEASUREMENT_ID = "G-TEST1234";
const GA4_DEFAULT_PARAMS = ["page_location", "page_referrer", "page_title", "event_callback", "event_timeout", "transport_type"];
const KEY = {
  reactionText: "ux.result_expectation_gap.03.reaction_text",
  reactionYes: "ux.result_expectation_gap.03.reaction_yes",
  reactionSaved: "ux.result_expectation_gap.03.reaction_saved",
  guideButton: "ux.epic_20261104.03.guide_button",
  productName: "ux.epic_20261104.04.product_name",
} as const;

type Probe = ReturnType<typeof installGtagProbe>;

const tempDir = mkdtempSync(join(tmpdir(), "tc-epic-20261115-events-"));
const probes: Probe[] = [];
const bridges: { uninstall(): void }[] = [];

function installProbe(): Probe {
  resetAnalyticsForTest();
  const probe = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
  probes.push(probe);
  return probe;
}

function eventCalls(probe: Probe): GtagCall[] {
  return probe.calls.filter((call) => call.command === "event");
}

function customParams(call: GtagCall): Record<string, unknown> {
  return Object.fromEntries(Object.entries(call.params ?? {}).filter(([key]) => !GA4_DEFAULT_PARAMS.includes(key)));
}

/** 파일 머리 단언: GA4 대역이 이벤트 한 건을 실제로 잡는지 보고 대역을 거둔다. */
function assertGa4Head(): void {
  resetAnalyticsForTest();
  const probe = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
  try {
    trackEvent("result_section_view", { section: "timing" });
    expect(eventCalls(probe), "머리: result_section_view 한 건이 GA4 대역에 잡혀야 한다").toHaveLength(1);
  } finally {
    probe.restore();
    resetAnalyticsForTest();
  }
}

const byKey = (root: ParentNode, key: string): Element | null => root.querySelector(`[data-ux-key="${key}"]`);
const allByKey = (root: ParentNode, key: string): Element[] => Array.from(root.querySelectorAll(`[data-ux-key="${key}"]`));

/** 효과가 돌 시간을 준다. 이벤트가 없는 것을 단언하기 전에도 쓴다. */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 50));
}

function visit(path: string): void {
  window.history.replaceState(null, "", path);
}

async function freshDb() {
  const fixtures = await import("@/test-support/epic-20261104/fixtures");
  fixtures.setFixtureCookieHeader("");
  return fixtures.resetFixtureDb();
}

beforeEach(async () => {
  assertGa4Head();
  await freshDb();
});

afterEach(() => {
  cleanup();
  for (const probe of probes.splice(0)) probe.restore();
  for (const bridge of bridges.splice(0)) bridge.uninstall();
  resetAnalyticsForTest();
  resetIntersectionObserverStub();
  resetEpicContext();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
  visit("/");
});

afterAll(() => {
  rmSync(tempDir, { recursive: true, force: true });
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

/** 결과 r 을 넣고 결과를 만든 브라우저·판매가 열린 한국어 판 문맥을 놓는다. */
async function ownResultR() {
  const r = await seedResultR(await freshDbHandle(), tempDir);
  useSalesOpenKo();
  useCreatorBrowser(r.resultId);
  return r;
}

/**
 * 결제창 여는 쪽 대역이다(epic-20261104 TC-043 과 같은 방식). 서버 준비 요청은 결제창 값을 돌려주는 성공으로 답하고
 * 결제창 열기는 호출 수만 세고 손님이 닫은 것으로 답해 실제 결제창(포트원 SDK)을 부르지 않는다. 되돌리기는 afterEach 의 restoreAllMocks 가 한다.
 */
async function installOpenerDouble(): Promise<{ calls: () => number }> {
  const purchase = await import("@/lib/purchase");
  const paymentWindow = await import("@/components/global-launch/payment-window");
  let opened = 0;
  vi.spyOn(purchase, "paymentAdapter").mockImplementation(
    () =>
      ({
        live: false,
        notice: "devNotice",
        prepare: async ({ orderName, amount }) => ({
          ok: true,
          mode: "window",
          checkout: { storeId: "store-test", channelKey: "channel-test", paymentId: "payment-test", orderName, totalAmount: amount, customData: "" },
        }),
        confirm: async () => ({ ok: false, retryable: false }),
      }) as ReturnType<typeof purchase.paymentAdapter>,
  );
  vi.spyOn(paymentWindow, "getPaymentWindowOpener").mockImplementation(() => ({
    open: async () => {
      opened += 1;
      return { kind: "cancelled" };
    },
  }));
  return { calls: () => opened };
}

async function freshDbHandle() {
  const { fixtureDb } = await import("@/test-support/epic-20261104/fixtures");
  return fixtureDb();
}

describe("이벤트 정의 보존", () => {
  it("TC-epic-20261115-007 고친 판정의 반응 항목에서 맞다를 저장하면 trait_feedback 이 고친 축 값으로 1건 나가고 출생 입력 값이 없다", async () => {
    const { FIXED_TRAIT_AXES } = await import("@/server/result-view/fixed-judgments");
    const { TRAIT_AXES } = await import("@/server/result-view/timing-item");
    expect(
      FIXED_TRAIT_AXES.length,
      "머리: FIXED_TRAIT_AXES 가 비어 있지 않다. 반응 항목을 내는 성격 판정이 고쳐지지 않았다(ADR-0033 2.8 상류 확인 요청 신호). 근거 보기에 규칙 출처가 없어 대조할 판정이 0개다. 다음 증분",
    ).toBeGreaterThan(0);
    expect(FIXED_TRAIT_AXES.filter((axis) => !TRAIT_AXES.includes(axis)), "머리: TRAIT_AXES 밖 축").toEqual([]);
    expect(FIXED_TRAIT_AXES.filter((axis) => axis === "E2" || axis === "E3"), "머리: E2·E3 축").toEqual([]);

    const { LEGACY_JUDGMENT_RESULTS_PATH, seedLegacyResults } = await import("@/test-support/legacy-results");
    const { observeFixedJudgmentScreen } = await import("@/test-support/fixed-judgment-screen");
    const seeded = await seedLegacyResults(await freshDbHandle(), LEGACY_JUDGMENT_RESULTS_PATH);
    let chosen: { resultId: string; input: (typeof seeded)[number]["input"]; item: { itemKey: string; text: string; axis: string } } | null = null;
    for (const row of seeded) {
      useCreatorBrowser(row.resultId);
      const observed = await observeFixedJudgmentScreen({ resultId: row.resultId, locale: "ko", creator: true });
      const item = observed.reactionItems.find((candidate) => FIXED_TRAIT_AXES.includes(candidate.axis));
      if (item !== undefined) {
        chosen = { resultId: row.resultId, input: row.input, item };
        break;
      }
    }
    expect(chosen, `머리: 반응 항목에 FIXED_TRAIT_AXES 축이 든 L 결과(L ${(await readLegacyJudgmentDump()).rows.length}행). ADR-0033 2.8 상류 확인 요청 신호`).not.toBeNull();
    if (chosen === null) return;
    const { resultId, input, item } = chosen;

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

    const feedback = eventCalls(probe).filter((call) => call.name === "trait_feedback");
    expect(feedback, "trait_feedback 수").toHaveLength(1);
    const params = customParams(feedback[0] as GtagCall);
    expect(Object.keys(params).sort(), "trait_feedback 사용자 정의 매개변수 키").toEqual(["axis", "value"]);
    expect(params.axis, "trait_feedback axis").toBe(item.axis);
    expect(FIXED_TRAIT_AXES, "trait_feedback axis 가 FIXED_TRAIT_AXES 안").toContain(params.axis);
    expect(params.value, "trait_feedback value").toBe("yes");

    const forbidden = [input.date, input.date.replaceAll("-", ""), input.gender, input.time, (input as { place?: string }).place, resultId].filter(
      (value): value is string => typeof value === "string" && value !== "",
    );
    const leaked = eventCalls(probe).flatMap((call) =>
      Object.values(call.params ?? {})
        .map(String)
        .filter((value) => forbidden.includes(value)),
    );
    expect(leaked, "이벤트 매개변수 값에 든 출생 입력·결과 아이디").toEqual([]);
  });

  it("TC-epic-20261115-008 바꾸기 전 결과의 한국어 결과 화면과 luck-deep 결제 화면을 열면 result_view 와 checkout_view 가 각 1건 나간다", async () => {
    const { resultId, from } = await ownResultR();
    console.log(`TC-008 결과 r 출처: ${from}`);

    installIntersectionObserverStub();
    const probe = installProbe();
    visit(`/ko/result/${resultId}`);
    const { resultPageElement } = await import("@/components/result-layout/result-page-element");
    render(await resultPageElement("ko", resultId));
    await settle();

    const guides = allByKey(document, KEY.guideButton);
    expect(guides, "결과 화면의 guide_button 수").toHaveLength(1);
    const href = guides[0]?.getAttribute("href") ?? "";
    expect(new URL(href, "https://crossfate.app").pathname.endsWith(`/result/${resultId}/checkout`), `guide_button href ${href}`).toBe(true);
    cleanup();

    visit(new URL(href, "https://crossfate.app").pathname);
    const { checkoutPageElement } = await import("@/test-support/epic-20261104");
    render(await checkoutPageElement({ product: "luck-deep", subjectId: resultId, locale: "ko", now: T_NEW() }));
    await settle();

    const productName = byKey(document, KEY.productName);
    expect(productName, "결제 화면의 product_name").not.toBeNull();
    expect((productName?.textContent ?? "").trim(), "product_name 글").not.toBe("");

    const names = eventCalls(probe).map((call) => call.name);
    console.log(`TC-008 이벤트 이름: ${names.join(",")}`);
    const watched = eventCalls(probe).filter((call) => call.name === "result_view" || call.name === "checkout_view");
    expect(watched.map((call) => call.name), "result_view·checkout_view 수와 순서").toEqual(["result_view", "checkout_view"]);
    expect(Object.keys(customParams(watched[0] as GtagCall)).sort(), "result_view 사용자 정의 매개변수 키").toEqual(["type_changed", "type_key"]);
    expect(customParams(watched[1] as GtagCall), "checkout_view 사용자 정의 매개변수").toEqual({ product: "luck-deep" });
  });

  it("TC-epic-20261115-009 luck-deep 결제 화면에서 구매 버튼을 누르면 purchase_button_click 이 1건 나간다", async () => {
    const { resultId } = await ownResultR();

    installIntersectionObserverStub();
    const probe = installProbe();
    const opener = await installOpenerDouble();
    visit(`/ko/result/${resultId}/checkout`);
    const { checkoutPageElement } = await import("@/test-support/epic-20261104");
    const { container } = render(await checkoutPageElement({ product: "luck-deep", subjectId: resultId, locale: "ko", now: T_NEW() }));
    await settle();

    const consent = byKey(container, OTU_CONSENT_CHECKBOX);
    const pay = byKey(container, OTU_PAY_BUTTON);
    expect(consent, "결제 확인 칸").not.toBeNull();
    expect(pay, "결제 버튼").not.toBeNull();
    // 동의 칸을 확인한다. 이미 체크돼 있으면 누르지 않는다(누르면 풀린다).
    if (consent instanceof HTMLInputElement && !consent.checked) fireEvent.click(consent);
    expect(consent instanceof HTMLInputElement && consent.checked, "결제 확인 칸이 체크됨").toBe(true);
    if (pay !== null) fireEvent.click(pay);
    await waitFor(() => expect(opener.calls(), "결제창 열기 수").toBe(1), { timeout: 5000 });
    await settle();

    const clicks = eventCalls(probe).filter((call) => call.name === "purchase_button_click");
    expect(clicks, "purchase_button_click 수").toHaveLength(1);
    expect(customParams(clicks[0] as GtagCall), "purchase_button_click 사용자 정의 매개변수").toEqual({ product: "luck-deep" });
    expect(opener.calls(), "opener 호출 수").toBe(1);
  });
});
