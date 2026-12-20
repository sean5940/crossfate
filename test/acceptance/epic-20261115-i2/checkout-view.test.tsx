// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * TASK-1·2 몫 TC-epic-20261115-i2-008(baseline: green): 바꾸기 전 결과의 한국어 결과 화면과 luck-deep 결제 화면을 열면 result_view 와 checkout_view 가 각 1건 나간다.
 *
 * 파일 머리 단언: GA4 대역 1건 확인(테스트 계획 1절 「GA4 대역」). 이 파일은 이 에픽 Key 를 찾지 않아 Key 단언을 두지 않는다.
 * 화면은 운영 진입점 `resultPageElement(locale, resultId)` 와 결제 route 본문과 같은 `checkoutPageElement`(ADR-0040 2.8)를 jsdom 에 그린다.
 * 계획 진입점 `checkoutFlowScreenElement` 는 쓰지 않는다.
 * 저장소는 `fixtureDb()`(`numberedD1` 로 감싼 `sqliteD1`)다. jsdom 에서는 이관 경로를 풀지 못해 `jsdom-sqlite` 대체를 건다(epic-20261104 와 같다).
 * 결과 r 은 픽스처 L 의 첫 결과다. 이번 증분은 L 이 비어 `REGRESSION_FIXTURE_INPUTS` 첫 입력으로 지금 코드가 만든 결과를 쓴다(하네스 수리 결정 2026-11-18 (4)).
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { cleanup, render } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { GtagCall } from "@/lib/analytics/__tests__/gtag-probe";

import { T_NEW } from "../../../integration_test/acceptance/epic-20261104/support/clock";
import { resetEpicContext, useCreatorBrowser, useSalesOpenKo } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { seedResultR } from "../../../integration_test/acceptance/epic-20261115-i2/support/heads";
import { installIntersectionObserverStub, resetIntersectionObserverStub } from "../epic-20261104/support/observer";

import { REGRESSION_FIRST_FIXTURE } from "./support/regression-first";
import { KEY, allByKey, byKey, customParams, eventCalls, fixtureDbHandle, freshDb, installOpenerDouble, installProbe, probeCountOfOneEvent, restoreProbes, settle, visit } from "./support/widget-context";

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

const tempDir = mkdtempSync(join(tmpdir(), "tc-epic-20261115-i2-008-"));

beforeEach(async () => {
  expect(probeCountOfOneEvent(), "머리: result_section_view 한 건이 GA4 대역에 잡혀야 한다").toBe(1);
  await freshDb();
});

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
  rmSync(tempDir, { recursive: true, force: true });
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

describe("결과 보기·결제 화면 보기 이벤트", () => {
  it("TC-epic-20261115-i2-008 바꾸기 전 결과의 한국어 결과 화면과 luck-deep 결제 화면을 열면 result_view 와 checkout_view 가 각 1건 나간다", async () => {
    const { resultId, from } = await seedResultR(await fixtureDbHandle(), tempDir, REGRESSION_FIRST_FIXTURE);
    console.log(`TC-008 결과 r 출처: ${from}`);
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

    // 결제창 여는 호출을 기록하는 대역을 넘긴다(테스트 계획 TC-008 동작). 이 TC 는 누르지 않아 호출 수는 보지 않는다.
    await installOpenerDouble();
    visit(new URL(href, "https://crossfate.app").pathname);
    const { checkoutPageElement } = await import("@/test-support/epic-20261104");
    render(await checkoutPageElement({ product: "luck-deep", subjectId: resultId, locale: "ko", now: T_NEW() }));
    await settle();

    const productName = byKey(document, KEY.productName);
    expect(productName, "결제 화면의 product_name").not.toBeNull();
    expect((productName?.textContent ?? "").trim(), "product_name 글").not.toBe("");

    console.log(`TC-008 이벤트 이름: ${eventCalls(probe).map((call) => call.name).join(" ")}`);
    const watched = eventCalls(probe).filter((call) => call.name === "result_view" || call.name === "checkout_view");
    expect(watched.map((call) => call.name), "result_view·checkout_view 수와 순서").toEqual(["result_view", "checkout_view"]);
    expect(Object.keys(customParams(watched[0] as GtagCall)).sort(), "result_view 사용자 정의 매개변수 키").toEqual(["type_changed", "type_key"]);
    expect(customParams(watched[1] as GtagCall), "checkout_view 사용자 정의 매개변수").toEqual({ product: "luck-deep" });
  });
});
