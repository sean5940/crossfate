// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * TASK-1·2 몫 TC-epic-20261115-i2-009(baseline: green): luck-deep 결제 화면에서 구매 버튼을 누르면 purchase_button_click 이 1건 나간다.
 *
 * 파일 머리 단언: GA4 대역 1건 확인(테스트 계획 1절 「GA4 대역」). 이 파일은 이 에픽 Key 를 찾지 않아 Key 단언을 두지 않는다.
 * 문맥과 결제 화면 렌더는 TC-008 과 같다. 결제창 대역은 `getPaymentWindowOpener` 를 바꿔 호출 수를 센다(`installOpenerDouble`).
 * 결과 r 은 L 이 비어 `REGRESSION_FIXTURE_INPUTS` 첫 입력으로 지금 코드가 만든 결과다(하네스 수리 결정 2026-11-18 (4)).
 */

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { GtagCall } from "@/lib/analytics/__tests__/gtag-probe";

import { OTU_CONSENT_CHECKBOX, OTU_PAY_BUTTON } from "../../../integration_test/acceptance/epic-20261102/support/keys";
import { T_NEW } from "../../../integration_test/acceptance/epic-20261104/support/clock";
import { resetEpicContext, useCreatorBrowser, useSalesOpenKo } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { seedResultR } from "../../../integration_test/acceptance/epic-20261115-i2/support/heads";
import { installIntersectionObserverStub, resetIntersectionObserverStub } from "../epic-20261104/support/observer";

import { REGRESSION_FIRST_FIXTURE } from "./support/regression-first";
import { byKey, customParams, eventCalls, fixtureDbHandle, freshDb, installOpenerDouble, installProbe, probeCountOfOneEvent, restoreProbes, settle, visit } from "./support/widget-context";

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

const tempDir = mkdtempSync(join(tmpdir(), "tc-epic-20261115-i2-009-"));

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

describe("구매 버튼 이벤트", () => {
  it("TC-epic-20261115-i2-009 luck-deep 결제 화면에서 구매 버튼을 누르면 purchase_button_click 이 1건 나간다", async () => {
    const { resultId } = await seedResultR(await fixtureDbHandle(), tempDir, REGRESSION_FIRST_FIXTURE);
    useSalesOpenKo();
    useCreatorBrowser(resultId);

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
    expect(opener.calls(), "결제창 대역 호출 수").toBe(1);
  });
});
