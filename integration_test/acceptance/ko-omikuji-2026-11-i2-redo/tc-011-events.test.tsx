// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * TC-ko-omikuji-2026-11-i2-redo-011(baseline: green): 첫 화면 링크 대상에 noindex 를 단 뒤에도
 * 앞 에픽의 결과 화면·구매 버튼 이벤트 인수 시험이 그대로 통과한다.
 *
 * 테스트 계획은 대상을 「TC-epic-20261115-008·009」 라 적었다. Source 에 그 이름의 시험은 없다.
 * `result_view`·`purchase_button_click` 을 보는 시험은 `test/acceptance/epic-20261115-i2/checkout-view.test.tsx` 의
 * `TC-epic-20261115-i2-008` 과 `purchase-click.test.tsx` 의 `TC-epic-20261115-i2-009` 다. 그 둘을 대상으로 삼는다.
 *
 * 자식 vitest 를 띄우지 않는다. 두 시험과 같은 대체·같은 도우미·같은 시나리오를 이 파일 안에서 다시 그려 같은 단언을 한다.
 * 「로딩 실패 0건」 은 이 파일이 import 오류 없이 돈 것으로 본다.
 * 이 파일은 이 에픽이 새로 둔 판정 모듈을 import 하지 않는다(지금 동작 보존 TC).
 */

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { GtagCall } from "@/lib/analytics/__tests__/gtag-probe";

import { REGRESSION_FIRST_FIXTURE } from "../../../test/acceptance/epic-20261115-i2/support/regression-first";
import { KEY, allByKey, byKey, customParams, eventCalls, fixtureDbHandle, freshDb, installOpenerDouble, installProbe, probeCountOfOneEvent, restoreProbes, settle, visit } from "../../../test/acceptance/epic-20261115-i2/support/widget-context";
import { installIntersectionObserverStub, resetIntersectionObserverStub } from "../../../test/acceptance/epic-20261104/support/observer";
import { OTU_CONSENT_CHECKBOX, OTU_PAY_BUTTON } from "../epic-20261102/support/keys";
import { T_NEW } from "../epic-20261104/support/clock";
import { resetEpicContext, useCreatorBrowser, useSalesOpenKo } from "../epic-20261104/support/context";
import { seedResultR } from "../epic-20261115-i2/support/heads";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../epic-20261104/support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../epic-20261104/support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("../epic-20261104/support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../../../test/acceptance/epic-20261104/support/jsdom-sqlite")).sqliteD1ModuleForJsdom);
vi.mock("@/test-support/legacy-results", async () => (await import("../../../test/acceptance/epic-20261115-i2/support/jsdom-legacy-results")).legacyResultsModuleForJsdom);

vi.setConfig({ testTimeout: 300_000, hookTimeout: 300_000 });

const tempDir = mkdtempSync(join(tmpdir(), "tc-ko-omikuji-2026-11-i2-redo-011-"));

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

describe("앞 에픽 결과 화면·구매 버튼 이벤트 회귀", () => {
  it("TC-ko-omikuji-2026-11-i2-redo-011 결과 화면과 luck-deep 결제 화면을 열면 result_view 가 type_key·type_changed 키로 나간다(TC-epic-20261115-i2-008 시나리오)", async () => {
    const { resultId } = await seedResultR(await fixtureDbHandle(), tempDir, REGRESSION_FIRST_FIXTURE);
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

    await installOpenerDouble();
    visit(new URL(href, "https://crossfate.app").pathname);
    const { checkoutPageElement } = await import("@/test-support/epic-20261104");
    render(await checkoutPageElement({ product: "luck-deep", subjectId: resultId, locale: "ko", now: T_NEW() }));
    await settle();

    const productName = byKey(document, KEY.productName);
    expect(productName, "결제 화면의 product_name").not.toBeNull();
    expect((productName?.textContent ?? "").trim(), "product_name 글").not.toBe("");

    const watched = eventCalls(probe).filter((call) => call.name === "result_view" || call.name === "checkout_view");
    expect(watched.map((call) => call.name), "result_view·checkout_view 수와 순서").toEqual(["result_view", "checkout_view"]);
    expect(Object.keys(customParams(watched[0] as GtagCall)).sort(), "result_view 사용자 정의 매개변수 키").toEqual(["type_changed", "type_key"]);
    expect(customParams(watched[1] as GtagCall), "checkout_view 사용자 정의 매개변수").toEqual({ product: "luck-deep" });
  });

  it("TC-ko-omikuji-2026-11-i2-redo-011 luck-deep 결제 화면에서 구매 버튼을 누르면 purchase_button_click 이 product 하나로 1건 나간다(TC-epic-20261115-i2-009 시나리오)", async () => {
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
