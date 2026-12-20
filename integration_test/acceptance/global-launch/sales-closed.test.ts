// @vitest-environment node
/**
 * 판매 스위치를 끈 판(지금 운영) 인수 테스트다. TC-global-launch-052 를 본다.
 *
 * 머리 단언: 모든 시험이 끝난 뒤 afterEach 에서 `payButtonCount` 손 조각 2·0, `hangulCount('Life 원 Flow')` 1,
 * 이 에픽 Key 문자열이 레지스트리 문자열과 같은지 본다. 결제 버튼 수와 안내 자리·가격 자리 Key 를 쓰기 때문이다.
 * 경우(나라 × 언어 × 상품)마다 새 메모리 저장소를 쓴다. 결과 페이지는 결제 기록이 없는 빈 저장소로 그린다.
 * 엑심베이 시험 키 결제 요청은 결제 시작이 낸 요청의 채널 키가 `TEST_PORTONE_CONFIG.channelKeys.eximbay` 인 건수로 센다.
 * en 쪽 결제 버튼 0 은 계획 원문대로 0 만 단언한다. ko 시험은 같은 진입점이 렌더되는지만 보고 결제 버튼 수는 세지 않는다
 * (계획 원문에 ko 화면의 결제 버튼 관측이 없어서다).
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { hangulCount } from "@/components/global-launch/__tests__/locale-screens";
import { payButtonCount, resultPageElement, startCheckoutForTest } from "@/components/global-launch/__tests__/sale-screens";
import { checkoutScreenElement } from "@/components/open-step/__tests__/premium-screens";
import { domesticPriceKrw, paidEntryOpenForLocale, resolveSaleOffer, saleContextFor } from "@/server/global-launch/sale-offer";
import type { StartCheckoutResult } from "@/server/global-launch/start-checkout";
import { TEST_PORTONE_CONFIG } from "@/server/payment/portone-config";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { GL_KEYS, OTU_KEYS, expectHeads } from "./support/keys";
import { countOfKey, ready, renderOk } from "./support/b4-8-common";
import { withHtml } from "./support/dom";
import { restoreEnv, stubGlobalLaunchEnv } from "./support/switch";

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

vi.setConfig({ testTimeout: 120_000 });

beforeEach(() => stubGlobalLaunchEnv());
afterEach(restoreEnv);
afterEach(() => expectHeads({ payButtonCount, hangulCount, keys: true }));

const COUNTRIES = ["KR", "US", "SG", "DE", "GB", "XX", null] as const;
const PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];

/** 렌더한 HTML 에서 결제창을 여는 요소 수다. */
const payButtonsIn = (html: string): number => withHtml(html, (document) => payButtonCount(document.body));

/** 결제 시작 결과가 엑심베이 시험 키 결제 요청이면 1 이다. */
const eximbayRequestOf = (result: StartCheckoutResult): number =>
  result.status === "ready" && result.checkout.channelKey === TEST_PORTONE_CONFIG.channelKeys.eximbay ? 1 : 0;

describe("TC-global-launch-052 판매 스위치를 끈 판", () => {
  it("TC-global-launch-052 판매 스위치를 끄면 en 은 어느 나라에서도 판매 제안이 locale_closed 이고 결제 시작이 거절되며 결과·결제 화면에 결제 버튼이 없다", async () => {
    let eximbayRows = 0;
    let eximbayRequests = 0;

    for (const country of COUNTRIES) {
      const where = `${country ?? "null"} en`;
      for (const product of PRODUCTS) {
        const what = `${where} ${product}`;
        const offer = resolveSaleOffer(saleContextFor({ country, locale: "en", salesOpen: false }), product);
        // 판매 불가 제안도 타입상 product 칸을 가진다. 계획 원문은 kind·reason 둘만 정하므로 그 둘만 견준다.
        expect(offer, `${what} 판매 제안`).toMatchObject({ kind: "unavailable", reason: "locale_closed" });

        const store = createMemoryPurchaseStore([]);
        const started = await startCheckoutForTest({ product, subjectId: `subject-${what}`, locale: "en", country, salesOpen: false }, store);
        expect(started, `${what} 결제 시작`).toEqual({ status: "rejected", code: "sale_unavailable" });
        expect(store.all().length, `${what} 저장소 행 수`).toBe(0);
        eximbayRows += store.all().filter((row) => row.payChannel === "eximbay").length;
        eximbayRequests += eximbayRequestOf(started);

        const screen = await renderOk(`${what} 결제 화면`, () =>
          checkoutScreenElement({ product, subjectId: `subject-${what}`, locale: "en", country, salesOpen: false }),
        );
        expect(countOfKey(screen, GL_KEYS["04.price"]), `${what} 결제 화면 가격 자리 수`).toBe(0);
        expect(countOfKey(screen, GL_KEYS["04.eu_unavailable_notice"]), `${what} 결제 화면 결제 불가 안내 수`).toBe(0);
        expect(countOfKey(screen, OTU_KEYS.payButton), `${what} 결제 화면 결제하기 버튼 수`).toBe(0);
        expect(payButtonsIn(screen), `${what} 결제 화면 payButtonCount`).toBe(0);
      }

      const page = await renderOk(`${where} 결과 페이지`, () =>
        resultPageElement({ locale: "en", country, id: "result-052", salesOpen: false, store: createMemoryPurchaseStore([]) }),
      );
      expect(countOfKey(page, GL_KEYS["02.offer_area"]), `${where} 결과 페이지 안내 자리 수`).toBe(0);
      expect(countOfKey(page, GL_KEYS["02.eu_unavailable_notice"]), `${where} 결과 페이지 결제 불가 안내 수`).toBe(0);
      expect(payButtonsIn(page), `${where} 결과 페이지 payButtonCount`).toBe(0);
    }

    expect(eximbayRows, "엑심베이 채널 행 수").toBe(0);
    expect(eximbayRequests, "엑심베이 시험 키 결제 요청 수").toBe(0);
  });

  it("TC-global-launch-052 판매 스위치를 끄면 결제 진입은 en 에서만 닫히고 ko 는 DE·GB 를 포함한 어느 나라에서도 국내 채널 원화 이 에픽 전 가격으로 결제가 시작된다", async () => {
    const entries = [
      paidEntryOpenForLocale("en", false),
      paidEntryOpenForLocale("ko", false),
      paidEntryOpenForLocale("en", true),
      paidEntryOpenForLocale("ko", true),
    ];
    expect(entries, "paidEntryOpenForLocale 의 en·끔 / ko·끔 / en·켬 / ko·켬").toEqual([false, true, true, true]);

    let eximbayRows = 0;
    let eximbayRequests = 0;

    for (const country of COUNTRIES) {
      const where = `${country ?? "null"} ko`;
      for (const product of PRODUCTS) {
        const what = `${where} ${product}`;
        const offer = resolveSaleOffer(saleContextFor({ country, locale: "ko", salesOpen: false }), product);
        expect(offer, `${what} 판매 제안`).toEqual({
          kind: "sell",
          product,
          channel: "domestic",
          currency: "KRW",
          amount: domesticPriceKrw(product),
        });

        const store = createMemoryPurchaseStore([]);
        const started = await startCheckoutForTest({ product, subjectId: `subject-${what}`, locale: "ko", country, salesOpen: false }, store);
        eximbayRequests += eximbayRequestOf(started);
        const result = ready(started, what);
        expect(result.checkout.channelKey, `${what} 채널 키`).toBe(TEST_PORTONE_CONFIG.channelKeys.domestic);
        const rows = store.all();
        expect(rows.length, `${what} 저장소 행 수`).toBe(1);
        expect(rows[0]?.payChannel, `${what} 저장소 행 채널`).toBe("domestic");
        expect(rows[0]?.currency, `${what} 저장소 행 통화`).toBe("KRW");
        eximbayRows += rows.filter((row) => row.payChannel === "eximbay").length;

        await renderOk(`${what} 결제 화면`, () =>
          checkoutScreenElement({ product, subjectId: `subject-${what}`, locale: "ko", country, salesOpen: false }),
        );
      }

      await renderOk(`${where} 결과 페이지`, () =>
        resultPageElement({ locale: "ko", country, id: "result-052", salesOpen: false, store: createMemoryPurchaseStore([]) }),
      );
    }

    expect(eximbayRows, "엑심베이 채널 행 수").toBe(0);
    expect(eximbayRequests, "엑심베이 시험 키 결제 요청 수").toBe(0);
  });
});
