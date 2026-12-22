// @vitest-environment jsdom
/**
 * en 리포트 자리에서 열어보기를 누른 뒤의 화면 인수 테스트다. TC-global-launch-017 을 본다.
 *
 * 머리 단언은 모든 시험이 끝난 뒤 afterEach 에서 돈다. `payButtonCount` 가 손 조각 2 와 빈 조각 0 을 내는지 본다.
 * `hangulCount('Life 원 Flow')` 가 1 인지도 같이 본다.
 * fetch 는 `openReport` 로 응답하는 대역으로 바꾼다. 저장소는 메모리 저장소이고 리포트 원천은 영어 픽스처를 내는 대체 모듈이다.
 * 영어 본문 기대값은 `englishFixtureReport` 가 만든 픽스처 문장이다. 구현 상수를 읽지 않는다.
 */

import { fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { payButtonCount } from "@/components/global-launch/__tests__/sale-screens";
import { hangulCount, visibleText } from "@/components/global-launch/__tests__/locale-screens";
import { OpenStepReport } from "@/components/open-step/OpenStepReport";
import { OPEN_STEP_MESSAGES_EN, getMatchPaidItemsLabels } from "@/components/open-step/messages";
import { httpStatusOf, openReport } from "@/server/open-step/open-report";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { fetchFromOpenReport, stubFetch } from "../../../integration_test/acceptance/open-to-unlock/support/fetch-swap";
import { preOpenPurchase } from "../../../integration_test/acceptance/open-to-unlock/support/purchase-rows";
import { allowAllAccess } from "../../../integration_test/acceptance/open-to-unlock/support/stubs";
import { C, plus } from "../../../integration_test/acceptance/open-to-unlock/support/times";
import { installBrowserStubs, mountElement, removeBrowserStubs } from "./support/b13-15-flow";
import {
  FIXTURE_SUBJECTS,
  React,
  byKey,
  englishFixtureReport,
  expectHeads,
  found,
  restoreEnv,
  snap,
  stubGlobalLaunchEnv,
} from "./support/widget";

process.env.TZ = "UTC";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("../../../integration_test/acceptance/global-launch/support/switch")).englishOnConfig(await importOriginal()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).libDbModule,
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/global-launch/support/render")).nextServerConnection,
}));
vi.mock("@/server/open-step/report-content-source", async () => (await import("../../../integration_test/acceptance/global-launch/support/report-source")).localizedReportContentSourceModule);
vi.mock("@/server/open-step/match-paid-items-source", async () => (await import("../../../integration_test/acceptance/global-launch/support/report-source")).localizedMatchPaidItemsSourceModule);
vi.mock("@/server/open-step/report-access", async () => {
  const { allowAllAccess, reportAccessModule } = await import("../../../integration_test/acceptance/open-to-unlock/support/stubs");
  return reportAccessModule(allowAllAccess);
});
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/store-holder")).holderPurchaseStoreModule,
}));

vi.setConfig({ testTimeout: 120_000 });

beforeEach(() => {
  stubGlobalLaunchEnv();
  installBrowserStubs();
});
// removeBrowserStubs 가 fetch 대역을 포함한 전역 대체를 모두 되돌린다.
afterEach(removeBrowserStubs);
afterEach(restoreEnv);
afterEach(() => expectHeads({ payButtonCount, hangulCount }));

const SCREEN_OF: Record<PremiumProduct, "01" | "02"> = { "luck-deep": "01", "match-deep": "02" };

/** 요청 본문이다. 문자열이 아니거나 JSON 이 아니면 undefined 다. */
function sentBody(init: RequestInit | undefined): unknown {
  if (typeof init?.body !== "string") return undefined;
  try {
    return JSON.parse(init.body);
  } catch {
    return undefined;
  }
}

const PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];

describe("TC-global-launch-017 en 리포트 자리에서 열어보기", () => {
  for (const product of PRODUCTS) {
    it(`TC-global-launch-017 ${product} 열어보기 버튼을 누르면 요청 본문의 로케일이 en 이고 같은 자리에 영어 본문이 보이며 열람 시각이 남는다`, async () => {
      const subjectId = FIXTURE_SUBJECTS[product][0];
      const screen = SCREEN_OF[product];
      const report = found(englishFixtureReport(product, subjectId), "영어 픽스처 리포트");
      const purchase = preOpenPurchase({ product, subjectId });
      const store = createMemoryPurchaseStore([purchase]);
      const deps = { store, clock: { now: () => plus(C, { hours: 1 }) }, access: allowAllAccess };
      const fetchFn = stubFetch(fetchFromOpenReport((input, request) => openReport(input, request, deps), httpStatusOf));

      const root = await mountElement(
        () =>
          React.createElement(OpenStepReport, {
            product,
            subjectId,
            title: report.title,
            toc: report.sections.map((section) => section.title),
            messages: OPEN_STEP_MESSAGES_EN,
            locale: "en",
            ...(product === "match-deep" ? { paidItemsLabels: getMatchPaidItemsLabels("en") } : {}),
          }),
        "en 리포트 자리",
      );
      fireEvent.click(found(byKey(root, `ux.open_to_unlock.${screen}.open_button`), "열어보기 버튼"));

      await waitFor(() => expect(fetchFn, "fetch 호출 수").toHaveBeenCalledTimes(1));
      const [, init] = found(fetchFn.mock.calls[0], "첫 fetch 호출");
      expect(sentBody(init), "요청 본문").toMatchObject({ product, subjectId, locale: "en" });

      await waitFor(() => expect(root.querySelectorAll(`[data-ux-key="ux.open_to_unlock.${screen}.section_body"]`).length, "section_body 수").toBeGreaterThan(0));
      const areas = root.querySelectorAll(`[data-ux-key="ux.open_to_unlock.${screen}.report_area"]`);
      expect(areas, "report_area 는 하나만 남는다").toHaveLength(1);
      const area = found(areas[0], "report_area");
      expect(area.querySelectorAll(`[data-ux-key="ux.open_to_unlock.${screen}.section_body"]`).length, "report_area 안 section_body 수").toBeGreaterThan(0);
      const secondBody = found(report.sections[1], "둘째 섹션").body;
      const firstSentence = found(secondBody.split(/(?<=\.) /)[0], "둘째 섹션 첫 문장");
      expect(area.textContent, "영어 픽스처 본문 문장").toContain(firstSentence);
      expect(hangulCount(visibleText(area)), "report_area 의 한글 글자 수").toBe(0);
      expect(snap(store, purchase.id).openedAt, "저장소의 열람 시각").not.toBeNull();
    });
  }
});
