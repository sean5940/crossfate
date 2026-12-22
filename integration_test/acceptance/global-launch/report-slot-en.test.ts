// @vitest-environment node
/**
 * en 결제 확인 리포트의 열기 전 자리 인수 테스트다. TC-global-launch-016 을 본다.
 *
 * 머리 단언: 모든 시험이 끝난 뒤 afterEach 에서 `hangulCount('Life 원 Flow')` 가 1 인지,
 * 이 파일이 기대값으로 쓰는 열어보기 문구 상수가 화면 명세 3절과 글자 그대로 같은지 본다. 이 파일은 결제창 요소를 세지 않아 `payButtonCount` 는 부르지 않는다.
 * 리포트·궁합 유료 항목 원천은 support/report-source.ts 의 대체다. locale 인자가 'en' 이면 영어 픽스처를 내고 어느 locale 로 불렸는지 쌓는다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { hangulCount, visibleText } from "@/components/global-launch/__tests__/locale-screens";
import { matchPageElement, resultPageElement } from "@/components/global-launch/__tests__/sale-screens";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { describeError, found } from "../open-to-unlock/support/assert-helpers";
import { preOpenPurchase } from "../open-to-unlock/support/purchase-rows";
import { useStore } from "../open-to-unlock/support/store-holder";
import { collapse, keysInOrder, readArea, textOfKey } from "./support/b9-12-dom";
import { expectHeads, SPEC_EN } from "./support/keys";
import { renderHtml } from "./support/render";
import { FIXTURE_SUBJECTS, resetSourceCalls, sourceCalls } from "./support/report-source";
import { restoreEnv } from "./support/switch";

process.env.TZ = "UTC";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/switch")).englishOnConfig(await importOriginal()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).libDbModule,
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/render")).nextServerConnection,
}));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule,
}));
vi.mock("@/server/open-step/report-content-source", async () => (await import("./support/report-source")).localizedReportContentSourceModule);
vi.mock("@/server/open-step/match-paid-items-source", async () => (await import("./support/report-source")).localizedMatchPaidItemsSourceModule);

vi.setConfig({ testTimeout: 120_000 });

beforeEach(resetSourceCalls);
afterEach(restoreEnv);
afterEach(() => expectHeads({ hangulCount, specEn: "openStep" }));

const SLOT = {
  "luck-deep": { screen: "01", render: resultPageElement },
  "match-deep": { screen: "02", render: matchPageElement },
} as const;

const ELEMENTS = ["toc", "pre_open_notice", "anyone_opens_notice", "open_button"] as const;

/** 결제 확인 상태이고 열람 시각이 없는 구매로 en·US 페이지를 렌더해 열기 전 자리를 본다. */
async function expectEnglishPreOpenSlot(product: PremiumProduct): Promise<void> {
  const { screen, render } = SLOT[product];
  const subjectId = FIXTURE_SUBJECTS[product][0];
  const store = createMemoryPurchaseStore([preOpenPurchase({ product, subjectId })]);
  useStore(store);

  const rendered = await renderHtml(() => render({ locale: "en", country: "US", id: subjectId, store }));
  expect(rendered.ok, `${product} 렌더 ${rendered.ok ? "" : describeError(rendered.error)}`).toBe(true);
  const html = rendered.ok ? rendered.value : "";

  const keys = keysInOrder(html);
  const keyOf = (element: string) => `ux.open_to_unlock.${screen}.${element}`;
  for (const element of ELEMENTS) expect(keys, `${product} ${element} Key`).toContain(keyOf(element));

  const expected = {
    pre_open_notice: SPEC_EN.openStep.notice,
    anyone_opens_notice: SPEC_EN.openStep.anyoneOpensNotice,
    open_button: SPEC_EN.openStep.openButton,
  };
  for (const [element, text] of Object.entries(expected)) {
    expect(textOfKey(html, keyOf(element)), `${product} ${element} 글`).toBe(collapse(text));
  }

  const areaText = found(
    readArea(html, keyOf("report_area"), (area) => visibleText(area)),
    `${product} 리포트 자리`,
  );
  expect(hangulCount(areaText), `${product} 리포트 자리 한글 글자 수`).toBe(0);

  expect(
    sourceCalls.some((call) => call.source === "report" && call.subjectId === subjectId && call.locale === "en"),
    `${product} 리포트 원천이 locale en 으로 불렸다: ${JSON.stringify(sourceCalls)}`,
  ).toBe(true);
}

describe("TC-global-launch-016 en 결제 확인 리포트의 열기 전 자리", () => {
  it("TC-global-launch-016 en 운세 결과 페이지의 열기 전 자리는 목차·안내·고지·버튼이 영어 문구이고 한글이 없다", async () => {
    await expectEnglishPreOpenSlot("luck-deep");
  });

  it("TC-global-launch-016 en 궁합 페이지의 열기 전 자리는 목차·안내·고지·버튼이 영어 문구이고 한글이 없다", async () => {
    await expectEnglishPreOpenSlot("match-deep");
  });
});
