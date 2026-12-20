// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * TC-epic-20261116-i2-009(widget, `baseline: green`): 결과 화면·luck-deep 결제 화면·구매 버튼 이벤트가 지금 정의대로 각 1건 나간다.
 *
 * 머리 단언은 GA4 대역 1건(`trackEvent('result_section_view', …)` 한 번에 1건)과 `fixtures` 가 1개 이상인 것 둘이다.
 * `baseline: green` 이라 F 머리 단언과 세부형 항목·`variant`·`reaction_view` 를 요구하는 머리 단언을 두지 않는다. 결과는 `fixtures` 의 첫 입력 하나만 쓴다.
 * 결제 화면은 결제 route 본문과 같은 `checkoutPageElement` 로 그린다(`checkoutFlowScreenElement` 에는 `product_name` 요소와 `checkout_view` 가 없다).
 * 결제창 여는 쪽은 호출 수만 세는 대역(`installOpenerDouble`)이다. `reaction_view` 는 세지 않고 이벤트 목록에서 뺀다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import type { GtagCall } from "@/lib/analytics/__tests__/gtag-probe";

import { OTU_CONSENT_CHECKBOX, OTU_PAY_BUTTON } from "../../../integration_test/acceptance/epic-20261102/support/keys";
import { T_NEW } from "../../../integration_test/acceptance/epic-20261104/support/clock";
import { resetEpicContext, useCreatorBrowser, useSalesOpenKo } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { installIntersectionObserverStub, resetIntersectionObserverStub } from "../epic-20261104/support/observer";
import { KEY, allByKey, byKey, customParams, eventCalls, fixtureDbHandle, freshDb, installOpenerDouble, installProbe, probeCountOfOneEvent, restoreProbes, settle, visit } from "../epic-20261115-i2/support/widget-context";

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
  restoreProbes();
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

describe("결과 보기·결제 화면 보기·구매 버튼 이벤트", () => {
  it("TC-epic-20261116-i2-009 결과 화면을 열고 결제 화면에서 구매 버튼을 누르면 result_view·checkout_view·purchase_button_click 이 이 순서로 각 1건 나가고 결제창 대역이 1번 불린다", async () => {
    // 머리: GA4 대역이 이벤트 한 건을 잡는다.
    expect(probeCountOfOneEvent(), "머리: result_section_view 한 건이 GA4 대역에 잡혀야 한다").toBe(1);

    // 머리: fixtures 가 1개 이상이고 첫 입력으로 결과 r 을 만든다.
    const { subtypeKindFixtures } = await import("@/test-support/subtype-sample");
    const fixtures = await subtypeKindFixtures();
    expect(fixtures.length, "머리: fixtures 길이").toBeGreaterThanOrEqual(1);
    const first = fixtures[0];
    const resultId = `fx-${first?.id ?? "none"}`;
    await freshDb();
    if (first !== undefined) {
      await (await fixtureDbHandle())
        .prepare("insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)")
        .bind(resultId, null, JSON.stringify(first.input), "2026-11-16T15:00:00.000Z")
        .run();
    }

    // 동작 1: 결과를 만든 브라우저 문맥에서 r 의 ko 결과 화면을 연다.
    useSalesOpenKo();
    useCreatorBrowser(resultId);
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

    // 동작 2: 그 주소의 결제 화면을 열고 동의 칸을 확인한 뒤 구매 버튼을 한 번 누른다.
    const opener = await installOpenerDouble();
    visit(new URL(href, "https://crossfate.app").pathname);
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

    // 관측: reaction_view 를 뺀 나머지 이벤트가 위 셋뿐이고 그 건수·순서를 본다.
    const events = eventCalls(probe).filter((call) => call.name !== "reaction_view");
    const watched = events.filter((call) => ["result_view", "checkout_view", "purchase_button_click"].includes(call.name ?? ""));
    expect(watched.map((call) => call.name), "result_view·checkout_view·purchase_button_click 수와 순서").toEqual(["result_view", "checkout_view", "purchase_button_click"]);
    expect(events.map((call) => call.name).filter((name) => !["result_view", "checkout_view", "purchase_button_click"].includes(name ?? "")), "reaction_view 를 뺀 나머지 이벤트 가운데 셋 밖의 것").toEqual([]);
    expect(Object.keys(customParams(watched[0] as GtagCall)).sort(), "result_view 사용자 정의 매개변수 키(variant 없음)").toEqual(["type_changed", "type_key"]);
    expect(customParams(watched[1] as GtagCall), "checkout_view 사용자 정의 매개변수").toEqual({ product: "luck-deep" });
    expect(customParams(watched[2] as GtagCall), "purchase_button_click 사용자 정의 매개변수").toEqual({ product: "luck-deep" });
    expect(opener.calls(), "결제창 대역 호출 수").toBe(1);
  });
});
