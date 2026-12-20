// @vitest-environment node
/**
 * 서버 결제 시작 인수 테스트다. TC-global-launch-011·020·033 을 본다.
 *
 * 머리 단언: 모든 시험이 끝난 뒤 afterEach 에서 `payButtonCount` 손 조각 2·0, `hangulCount('Life 원 Flow')` 1 인지 본다.
 * 결제 시작 함수가 든 시험 진입점 모듈이 페이지 트리를 함께 불러와서
 * 같은 모듈의 셈 도우미를 머리에서 확인한다.
 * 020 의 나라 표는 `support/countries.ts` 의 독립 표이고 38개 × 언어 둘 × 상품 둘 × 대소문자 둘을 한 시험 안에서 돈다.
 * 033 의 국내 채널 키 환경 값 이름은 `PORTONE_CHANNEL_KEY` 다(`lib/payment/config.ts`, TASK-0a 대응표).
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { checkoutPayReducer } from "@/components/global-launch/checkout-pay-state";
import { checkoutStartOutcomeOfResult } from "@/components/global-launch/checkout-start-outcome";
import { hangulCount } from "@/components/global-launch/__tests__/locale-screens";
import { payButtonCount, startCheckoutForTest } from "@/components/global-launch/__tests__/sale-screens";
import { formatMajorAmount, toPortOneAmount } from "@/server/payment/channel";
import { OVERSEAS_PRICE_KRW, resolveSaleOffer, saleContextFor } from "@/server/global-launch/sale-offer";
import { startCheckout, type StartCheckoutResult } from "@/server/global-launch/start-checkout";
import { getPortOneConfig, TEST_PORTONE_CONFIG, TEST_PORTONE_CONFIG_NO_EXIMBAY } from "@/server/payment/portone-config";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { describeError, settle } from "../open-to-unlock/support/assert-helpers";
import { expectHeads } from "./support/keys";
import { crossCombos } from "./support/store";
import { ready } from "./support/b4-8-common";
import { EU_UK_TABLE } from "./support/countries";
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
afterEach(() => expectHeads({ payButtonCount, hangulCount }));

const PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];
const LOCALES = ["en", "ko"] as const;

describe("TC-global-launch-011 US 접속 결제 시작", () => {
  // 2026-11-01 해외 판매가 엑심베이 USD 199 에서 국내와 같은 KG이니시스 채널의 원화 2,900원으로 바뀌었다.
  it("TC-global-launch-011 US 접속은 en·ko 두 상품 네 건이 모두 국내 채널 원화 2,900원 요청이고 구매 기록이 남는다", async () => {
    const store = createMemoryPurchaseStore([]);
    const combos = crossCombos(["US"], LOCALES, PRODUCTS);
    const readies: { locale: "en" | "ko"; result: ReturnType<typeof ready> }[] = [];
    for (const { country, locale, product } of combos) {
      const result = await startCheckoutForTest({ product, subjectId: `subject-${locale}-${product}`, locale, country }, store);
      readies.push({ locale, result: ready(result, `${country} ${locale} ${product}`) });
    }

    for (const { locale, result } of readies) {
      expect(result.checkout.channelKey, `${locale} 채널 키`).toBe(TEST_PORTONE_CONFIG.channelKeys.domestic);
      expect(result.checkout.currency, `${locale} 통화`).toBe("KRW");
      expect(result.checkout.totalAmount, `${locale} 금액`).toBe(OVERSEAS_PRICE_KRW);
      // 영어 화면은 결제창도 영어로 연다. 한국어는 이 에픽 전 국내 결제창처럼 언어 칸을 보내지 않는다.
      expect(result.checkout.locale, `${locale} 결제창 언어`).toBe(locale === "en" ? "EN_US" : undefined);
    }
    expect(OVERSEAS_PRICE_KRW, "해외 원화 판매가").toBe(2900);
    expect(toPortOneAmount("KRW", 2900), "2,900원의 포트원 금액").toBe(2900);
    expect(formatMajorAmount("KRW", 2900), "2,900원의 표기 숫자").toBe("2900");

    const rows = store.all();
    expect(rows.length, "구매 기록 수").toBe(4);
    for (const row of rows) {
      expect(row.payChannel, `${row.id} 채널`).toBe("domestic");
      expect(row.currency, `${row.id} 통화`).toBe("KRW");
      expect(row.amount, `${row.id} 금액`).toBe(OVERSEAS_PRICE_KRW);
      expect(row.paymentConfirmedAt, `${row.id} 결제 확인 전`).toBeNull();
    }
    expect(rows.map((row) => row.paymentKey).sort(), "구매 기록의 결제 번호").toEqual(
      readies.map(({ result }) => result.checkout.paymentId).sort(),
    );
  });
});

describe("TC-global-launch-020 EU·영국 결제 시작 거절", () => {
  it("TC-global-launch-020 EU·영국 서른여덟 나라 코드는 대소문자와 언어·상품에 관계없이 결제 시작이 거절되고 기록이 없다", async () => {
    const store = createMemoryPurchaseStore([]);
    const mismatches: string[] = [];
    let readyCount = 0;
    let calls = 0;
    for (const upper of EU_UK_TABLE) {
      for (const country of [upper, upper.toLowerCase()]) {
        for (const { locale, product } of crossCombos([country], LOCALES, PRODUCTS)) {
          calls += 1;
          const label = `${country} ${locale} ${product}`;
          const result = await startCheckoutForTest({ product, subjectId: `subject-${calls}`, locale, country }, store);
          if (result.status === "ready") readyCount += 1;
          if (result.status !== "rejected" || result.code !== "sale_unavailable") {
            mismatches.push(`${label} 결제 시작 → ${JSON.stringify(result.status === "ready" ? "ready" : result)}`);
          }
          const offer = resolveSaleOffer(saleContextFor({ country, locale, salesOpen: true }), product);
          if (offer.kind !== "unavailable" || offer.reason !== "eu_uk") {
            mismatches.push(`${label} 판매 제안 → ${JSON.stringify(offer)}`);
          }
        }
      }
    }
    expect(calls, "시험한 조합 수").toBe(304);
    expect(mismatches.slice(0, 5), `어긋난 조합 ${mismatches.length}건 중 앞 다섯`).toEqual([]);
    expect(readyCount, "ready 결과 수").toBe(0);
    expect(store.all().length, "구매 기록 수").toBe(0);
  });
});

describe("TC-global-launch-033 엑심베이 채널 키가 없는 환경", () => {
  it("TC-global-launch-033 국내 채널 키만 있으면 설정이 서고 엑심베이 키는 비어 있으며 국내 키가 없으면 던진다", async () => {
    const cases = {
      domesticOnly: await settle(() => getPortOneConfig({ PORTONE_CHANNEL_KEY: "k-domestic" })),
      eximbayEmpty: await settle(() => getPortOneConfig({ PORTONE_CHANNEL_KEY: "k-domestic", PORTONE_EXIMBAY_CHANNEL_KEY: "" })),
      both: await settle(() => getPortOneConfig({ PORTONE_CHANNEL_KEY: "k-domestic", PORTONE_EXIMBAY_CHANNEL_KEY: "k-ex" })),
      eximbayOnly: await settle(() => getPortOneConfig({ PORTONE_EXIMBAY_CHANNEL_KEY: "k-ex" })),
    };
    for (const [label, outcome] of Object.entries({ domesticOnly: cases.domesticOnly, eximbayEmpty: cases.eximbayEmpty, both: cases.both })) {
      expect(outcome.ok, `${label} 설정 읽기${outcome.ok ? "" : `: ${describeError(outcome.error)}`}`).toBe(true);
    }
    const keys = (outcome: typeof cases.both) => (outcome.ok ? outcome.value.channelKeys : null);
    expect(keys(cases.domesticOnly), "국내 키만").toEqual({ domestic: "k-domestic", eximbay: null });
    expect(keys(cases.eximbayEmpty), "엑심베이 키가 빈 문자열").toEqual({ domestic: "k-domestic", eximbay: null });
    expect(keys(cases.both), "두 키 모두").toEqual({ domestic: "k-domestic", eximbay: "k-ex" });
    expect(cases.eximbayOnly.ok, "국내 키 없이 엑심베이 키만 있으면 던진다").toBe(false);
  });

  // 2026-11-01 부터 해외 판매도 국내 채널로 가므로 엑심베이 키가 없어도 해외 결제 시작이 선다.
  it("TC-global-launch-033 엑심베이 키가 없는 설정에서도 KR·나라 모름·해외 접속 결제 시작이 모두 국내 채널로 선다", async () => {
    const store = createMemoryPurchaseStore([]);
    let paymentSeq = 0;
    const start = (country: string | null, locale: "en" | "ko", subjectId: string) =>
      settle(() =>
        startCheckout(
          { product: "luck-deep", subjectId, locale },
          saleContextFor({ country, locale, salesOpen: true, overseasSales: true }),
          { store, config: TEST_PORTONE_CONFIG_NO_EXIMBAY, newPaymentId: () => `pay-no-eximbay-${++paymentSeq}` },
        ),
      );
    const domesticCases = [["KR", "ko"], ["KR", "en"], [null, "ko"]] as const;
    const overseasCases = [["US", "en"], ["US", "ko"], [null, "en"]] as const;

    for (const [country, locale] of domesticCases) {
      const label = `${country ?? "나라 모름"} ${locale}`;
      const outcome = await start(country, locale, `subject-${label}`);
      expect(outcome.ok, `${label} 결제 시작${outcome.ok ? "" : `: ${describeError(outcome.error)}`}`).toBe(true);
      const result = ready(outcome.ok ? outcome.value : ({ status: "rejected", code: "store_failed" } as StartCheckoutResult), label);
      expect(result.checkout.channelKey, `${label} 채널 키`).toBe(TEST_PORTONE_CONFIG_NO_EXIMBAY.channelKeys.domestic);
      expect(result.checkout.currency, `${label} 통화`).toBe("KRW");
      expect(result.checkout.totalAmount, `${label} 금액`).toBe(1000);
    }
    for (const [country, locale] of overseasCases) {
      const label = `${country ?? "나라 모름"} ${locale}`;
      const outcome = await start(country, locale, `subject-${label}`);
      expect(outcome.ok, `${label} 결제 시작이 던지지 않아야 한다${outcome.ok ? "" : `: ${describeError(outcome.error)}`}`).toBe(true);
      const result = ready(outcome.ok ? outcome.value : ({ status: "rejected", code: "store_failed" } as StartCheckoutResult), label);
      expect(result.checkout.channelKey, `${label} 채널 키`).toBe(TEST_PORTONE_CONFIG_NO_EXIMBAY.channelKeys.domestic);
      expect(result.checkout.currency, `${label} 통화`).toBe("KRW");
      expect(result.checkout.totalAmount, `${label} 금액`).toBe(OVERSEAS_PRICE_KRW);
    }
    expect(store.all().length, "결제 시작 여섯 건의 구매 기록").toBe(6);
  });

  it("TC-global-launch-033 해외 결제 스위치가 꺼진 해외 접속 결제 시작은 sale_unavailable 이고 결제 화면 상태를 판매 불가로 보낸다", async () => {
    const store = createMemoryPurchaseStore([]);
    const outcome = await settle(() =>
      startCheckout(
        { product: "luck-deep", subjectId: "subject-us-en", locale: "en" },
        saleContextFor({ country: "US", locale: "en", salesOpen: true, overseasSales: false }),
        { store, config: TEST_PORTONE_CONFIG_NO_EXIMBAY, newPaymentId: () => "pay-overseas-closed" },
      ),
    );
    expect(outcome.ok, `US en 결제 시작${outcome.ok ? "" : `: ${describeError(outcome.error)}`}`).toBe(true);
    expect(outcome.ok ? outcome.value : null, "결제 시작 결과").toEqual({ status: "rejected", code: "sale_unavailable" });
    expect(store.all().length, "구매 기록").toBe(0);
    const start = outcome.ok ? checkoutStartOutcomeOfResult(outcome.value) : null;
    expect(start, "거절 결과의 화면 갈래").not.toBeNull();
    // 채널 키 없음 거절은 지금 판매 제안으로는 생기지 않지만 화면 상태 규칙은 그대로다.
    expect(checkoutPayReducer({ phase: "starting" }, { type: "start_rejected", code: "channel_unavailable" }), "리듀서가 낸 상태").toEqual({ phase: "failed" });
  });
});
