// @vitest-environment node
/**
 * 결제 확인하지 못한 엑심베이 구매의 리포트 자리 인수 테스트다. TC-global-launch-045 를 본다.
 *
 * 머리 단언: 모든 시험이 끝난 뒤 afterEach 에서 `payButtonCount` 가 손 조각에서 2 이고 빈 조각에서 0 인지,
 * `hangulCount('Life 원 Flow')` 가 1 인지, 이 파일이 기대값으로 쓰는 결제 미확인 문구 상수가 화면 명세 3절과 같은지 본다.
 * 구매 픽스처 순서는 테스트 계획 1절 그대로다. 결제 확인 전 엑심베이 행을 넣고 조회가 낸 결제로 `settleEximbayPayment` 를 먼저 돌린 뒤
 * 같은 저장소를 화면 진입점에 넘긴다. 대조 구매 D·D' 는 국내 접속의 결제 시작으로 만든 결제 확인 전 구매다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { hangulCount, visibleText } from "@/components/global-launch/__tests__/locale-screens";
import { matchPageElement, payButtonCount, resultPageElement, startCheckoutForTest } from "@/components/global-launch/__tests__/sale-screens";
import { getRefundContact } from "@/i18n/legal/refund-contact";
import { getReportView } from "@/server/open-step/report-view";
import { settleEximbayPayment } from "@/server/payment/settle-eximbay";
import { createFakePaymentLookup, eximbayPendingRecord } from "@/server/purchases/__tests__/eximbay-fixtures";
import { createMemoryPurchaseStore, type MemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { describeError, found, settle } from "../open-to-unlock/support/assert-helpers";
import { useStore } from "../open-to-unlock/support/store-holder";
import { collapse, keysInArea, readArea, roleOfKey, textOfKey } from "./support/b9-12-dom";
import { C, fixedClock } from "./support/fixtures";
import { expectHeads, GL_KEYS, SPEC_EN } from "./support/keys";
import { renderHtml } from "./support/render";
import { FIXTURE_SUBJECTS, resetSourceCalls } from "./support/report-source";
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
afterEach(() => expectHeads({ payButtonCount, hangulCount, specEn: "unconfirmed" }));

type Locale = "en" | "ko";

const PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];
const LOCALES: readonly Locale[] = ["en", "ko"];

const SLOT = {
  "luck-deep": { area: "ux.open_to_unlock.01.report_area", notice: GL_KEYS["02.unconfirmed_notice"], contact: GL_KEYS["02.unconfirmed_contact"], render: resultPageElement },
  "match-deep": { area: "ux.open_to_unlock.02.report_area", notice: GL_KEYS["03.unconfirmed_notice"], contact: GL_KEYS["03.unconfirmed_contact"], render: matchPageElement },
} as const;

const LABEL = { en: SPEC_EN.unconfirmed.contactLabelEn, ko: SPEC_EN.unconfirmed.contactLabelKo } as const;
const NOTICE = { en: SPEC_EN.unconfirmed.notice, ko: SPEC_EN.unconfirmed.noticeKo } as const;

/** 상품마다 구매 셋의 subjectId 다. P 결과 전, M 금액 불일치, N 통화 불일치 순서다. */
function subjectsOf(product: PremiumProduct) {
  const [p, m, n] = FIXTURE_SUBJECTS[product];
  return { p, m, n };
}

const PAID_MISMATCH = { m: { total: 99, currency: "USD" }, n: { total: 199, currency: "KRW" } } as const;

/** 여섯 구매를 넣고 M·N 류만 결제 확인 경로를 돌려 어긋난 결제로 거절시킨 저장소다. P 류는 경로를 돌리지 않는다. */
async function buildEximbayStore(): Promise<MemoryPurchaseStore> {
  const records = PRODUCTS.flatMap((product) => {
    const { p, m, n } = subjectsOf(product);
    return [p, m, n].map((subjectId) => eximbayPendingRecord({ id: `${product}-${subjectId}`, product, subjectId }));
  });
  const store = createMemoryPurchaseStore(records);
  const payments = PRODUCTS.flatMap((product) => {
    const { m, n } = subjectsOf(product);
    return [
      { paymentId: `pay-${product}-${m}`, status: "PAID" as const, ...PAID_MISMATCH.m },
      { paymentId: `pay-${product}-${n}`, status: "PAID" as const, ...PAID_MISMATCH.n },
    ];
  });
  const lookup = createFakePaymentLookup(payments);
  for (const product of PRODUCTS) {
    const { m, n } = subjectsOf(product);
    for (const subjectId of [m, n]) {
      const id = `${product}-${subjectId}`;
      const result = await settle(() => settleEximbayPayment({ purchaseId: id, paymentId: `pay-${id}` }, { store, lookup, clock: fixedClock(C) }));
      expect(result.ok, `${id} 결제 확인 경로 ${result.ok ? "" : describeError(result.error)}`).toBe(true);
    }
  }
  return store;
}

/** 대조 구매다. 국내 접속(KR, ko)의 결제 시작으로 결제 확인 전 구매를 만든다. 결제 시작이 ready 가 아니면 assertion 실패다. */
async function buildDomesticStore(product: PremiumProduct, subjectId: string): Promise<MemoryPurchaseStore> {
  const store = createMemoryPurchaseStore([]);
  const started = await settle(() => startCheckoutForTest({ product, subjectId, locale: "ko", country: "KR" }, store));
  expect(started.ok, `${product} 국내 결제 시작 ${started.ok ? "" : describeError(started.error)}`).toBe(true);
  expect(started.ok ? started.value.status : "none", `${product} 국내 결제 시작 결과`).toBe("ready");
  return store;
}

async function renderSlot(product: PremiumProduct, locale: Locale, subjectId: string, store: MemoryPurchaseStore): Promise<string> {
  useStore(store);
  const rendered = await renderHtml(() => SLOT[product].render({ locale, country: "US", id: subjectId, store }));
  expect(rendered.ok, `${product} ${locale} ${subjectId} 렌더 ${rendered.ok ? "" : describeError(rendered.error)}`).toBe(true);
  return rendered.ok ? rendered.value : "";
}

const FORBIDDEN_IN_UNCONFIRMED = ["open_button", "toc", "pre_open_notice", "anyone_opens_notice", "section_body"] as const;

describe("TC-global-launch-045 결제 확인하지 못한 엑심베이 구매의 리포트 자리", () => {
  it("TC-global-launch-045 금액·통화가 어긋난 구매의 여덟 화면은 화면 언어의 안내와 문의처만 있고 열어보기 요소가 없으며 읽기 갈래는 unconfirmed 다", async () => {
    const store = await buildEximbayStore();
    const contact = getRefundContact();

    for (const product of PRODUCTS) {
      const slot = SLOT[product];
      const screen = product === "luck-deep" ? "01" : "02";
      const { m, n } = subjectsOf(product);
      for (const subjectId of [m, n]) {
        for (const locale of LOCALES) {
          const what = `${product} ${subjectId} ${locale}`;
          const html = await renderSlot(product, locale, subjectId, store);

          const inside = found(keysInArea(html, slot.area), `${what} 리포트 자리`);
          const order = [`ux.open_to_unlock.${screen}.report_title`, slot.notice, slot.contact].map((key) => inside.indexOf(key));
          expect(order.every((index) => index >= 0), `${what} 제목·안내·문의처가 리포트 자리 안에 있다: ${inside.join(",")}`).toBe(true);
          expect([...order].sort((a, b) => a - b), `${what} 제목, 안내, 문의처 순서`).toEqual(order);
          expect(roleOfKey(html, slot.notice), `${what} 안내 role`).toBe("status");

          expect(textOfKey(html, slot.notice), `${what} 안내 글`).toBe(collapse(NOTICE[locale]));
          expect(textOfKey(html, slot.contact), `${what} 문의처 글`).toBe(collapse(`${LABEL[locale]} ${contact}`));

          for (const element of FORBIDDEN_IN_UNCONFIRMED) {
            expect(inside, `${what} 에 ${element} 가 없다`).not.toContain(`ux.open_to_unlock.${screen}.${element}`);
          }
          const buttons = found(readArea(html, slot.area, (area) => payButtonCount(area)), `${what} 리포트 자리`);
          expect(buttons, `${what} 리포트 자리 안 결제 요소`).toBe(0);

          if (locale === "en") {
            for (const key of [slot.notice, slot.contact]) {
              const text = found(
                readArea(html, key, (element) => visibleText(element)),
                `${what} ${key}`,
              );
              expect(hangulCount(text), `${what} ${key} 한글 글자 수`).toBe(0);
            }
          }
        }
      }

      const { m: mId, n: nId } = subjectsOf(product);
      for (const subjectId of [mId, nId]) {
        const view = await settle(() => getReportView(product, subjectId, { store }, "en"));
        expect(view.ok, `${product} ${subjectId} getReportView ${view.ok ? "" : describeError(view.error)}`).toBe(true);
        expect(view.ok ? view.value.kind : "throw", `${product} ${subjectId} getReportView 갈래`).toBe("unconfirmed");
      }
    }
    expect(contact, "getRefundContact() 값").not.toBe("");
  });

  it("TC-global-launch-045 결과를 받기 전 구매의 네 화면은 안내·문의처가 없고 국내 결제 확인 전 구매와 같은 Key 를 그리며 읽기 갈래는 unchanged 다", async () => {
    const eximbayStore = await buildEximbayStore();

    for (const product of PRODUCTS) {
      const slot = SLOT[product];
      const { p } = subjectsOf(product);
      const domesticStore = await buildDomesticStore(product, p);
      for (const locale of LOCALES) {
        const what = `${product} ${p} ${locale}`;
        const pre = await renderSlot(product, locale, p, eximbayStore);
        // 결제 확인 전 구매는 이 에픽 전에도 리포트 자리를 그리지 않을 수 있다. 자리가 없으면 Key 집합을 빈 것으로 보고
        // 안내·문의처는 페이지 전체에서 없는지 본다.
        const preKeys = keysInArea(pre, slot.area) ?? [];
        expect(pre, `${what} 에 안내가 없다`).not.toContain(slot.notice);
        expect(pre, `${what} 에 문의처가 없다`).not.toContain(slot.contact);

        const domestic = await renderSlot(product, locale, p, domesticStore);
        const domesticKeys = keysInArea(domestic, slot.area) ?? [];
        expect([...new Set(preKeys)].sort(), `${what} 리포트 자리 안 Key 집합`).toEqual([...new Set(domesticKeys)].sort());
      }

      const view = await settle(() => getReportView(product, p, { store: eximbayStore }, "en"));
      expect(view.ok, `${product} ${p} getReportView ${view.ok ? "" : describeError(view.error)}`).toBe(true);
      expect(view.ok ? view.value.kind : "throw", `${product} ${p} getReportView 갈래`).toBe("unchanged");
    }
  });
});
