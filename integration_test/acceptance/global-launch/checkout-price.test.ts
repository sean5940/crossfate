// @vitest-environment node
/**
 * 결제 화면 가격과 결제 시작 값 인수 테스트다. TC-global-launch-009·032·040 을 본다.
 *
 * 머리 단언: 모든 시험이 끝난 뒤 afterEach 에서 `payButtonCount` 손 조각 2·0, `hangulCount('Life 원 Flow')` 1,
 * 이 에픽 Key 문자열이 레지스트리 문자열과 같은지 본다.
 * 가격 자리 Key(`ux.global_launch.04.price`)를 찾고 화면 글에서 원화 표시를 찾기 때문이다.
 * `locale: 'en'` 결제 화면 호출은 `renderOk` 가 감싸 던져도 assertion 으로 끝난다.
 * 이 에픽 전 국내 화면의 대조값은 같은 진입점을 판매 스위치를 끈 `salesOpen: false` 로 부른 값이다.
 * 대조 화면에 `ux.global_launch.04.price` 가 없으면(이 에픽 전 화면) 대조 화면의 보이는 글이 ko 화면 가격 글을 담는지로 견준다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { hangulCount, visibleText } from "@/components/global-launch/__tests__/locale-screens";
import { payButtonCount, startCheckoutForTest } from "@/components/global-launch/__tests__/sale-screens";
import { checkoutScreenElement } from "@/components/open-step/__tests__/premium-screens";
import { domesticPriceKrw, formatKrwDigits } from "@/server/global-launch/sale-offer";
import { TEST_PORTONE_CONFIG } from "@/server/payment/portone-config";
import { createMemoryPurchaseStore, type MemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { snap } from "../open-to-unlock/support/assert-helpers";
import { GL_KEYS, SPEC_EN, expectHeads } from "./support/keys";
import { countOfKey, ready, renderOk, textOfKey } from "./support/b4-8-common";
import { visibleTextOf } from "./support/render";
import { crossCombos } from "./support/store";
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

const PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];
const LOCALES = ["en", "ko"] as const;
const PRICE_KEY = GL_KEYS["04.price"];
// 2026-11-01 해외 판매가 엑심베이 US$1.99 에서 국내와 같은 KG이니시스 채널의 원화 2,900원으로 바뀌었다.
const PRICE_LINE_KO_OVERSEAS = "2,900원 · 한 번만 결제";
const OVERSEAS_AMOUNT_KRW = 2900;

/** 결제 화면을 렌더하고 가격 자리 글과 화면 전체의 보이는 글을 돌려준다. */
async function checkoutScreen(
  what: string,
  input: { product: PremiumProduct; locale: "en" | "ko"; country: string | null; salesOpen?: boolean },
): Promise<{ html: string; price: string | null; text: string }> {
  const html = await renderOk(what, () => checkoutScreenElement({ ...input, subjectId: `subject-${what}` }));
  return { html, price: textOfKey(html, PRICE_KEY), text: visibleTextOf(html, visibleText) };
}

/**
 * 이 에픽 전 국내 화면(KR·ko·스위치 끔)과 결제 시작 값이다. 국내 채널·KRW·원화 가격인지 먼저 단언한다.
 * 결제 요청의 `customData`·`redirectUrl` 에는 대상 id 가 들어가므로 요청끼리 견줄 때는 견줄 쪽과 같은 `subjectId` 를 넘긴다.
 */
async function domesticBaseline(product: PremiumProduct, store: MemoryPurchaseStore, subjectId = `base-${product}`) {
  const screen = await checkoutScreen(`기준 ${product}`, { product, locale: "ko", country: "KR", salesOpen: false });
  const started = ready(
    await startCheckoutForTest({ product, subjectId, locale: "ko", country: "KR", salesOpen: false }, store),
    `기준 ${product}`,
  );
  expect(started.checkout.channelKey, `기준 ${product} 채널 키`).toBe(TEST_PORTONE_CONFIG.channelKeys.domestic);
  expect(started.checkout.currency, `기준 ${product} 통화`).toBe("KRW");
  expect(started.checkout.totalAmount, `기준 ${product} 금액`).toBe(domesticPriceKrw(product));
  const { paymentId: _paymentId, ...checkoutWithoutId } = started.checkout;
  return { ...screen, checkoutWithoutId };
}

/** ko 화면의 가격 글이 기준 화면과 같다고 단언한다. */
function expectSamePriceAsBaseline(what: string, koPrice: string | null, baseline: { price: string | null; text: string }): void {
  expect(koPrice, `${what} 가격 자리 글`).not.toBeNull();
  if (baseline.price !== null) expect(koPrice, `${what} 가격 자리 글이 기준 화면과 같다`).toBe(baseline.price);
  else expect(baseline.text, `${what} 가격 글이 기준 화면 안에 있다`).toContain(koPrice as string);
}

describe("TC-global-launch-009 US·SG 결제 화면 가격", () => {
  // 2026-11-01 사용자 결정으로 en 화면은 달러 참고 금액(About US$2)과 청구 원화를 함께 보인다. 달러로 청구하는 가격(옛 US$1.99)은 없다.
  // ko 화면은 지금처럼 달러 표시가 없다.
  it("TC-global-launch-009 US·SG 접속의 en·ko 두 상품 결제 화면 여덟 개는 모두 원화 2,900원으로 청구하고 국내 가격이 없으며 달러는 en 의 참고 표시뿐이다", async () => {
    for (const { country, locale, product } of crossCombos(["US", "SG"], LOCALES, PRODUCTS)) {
      const what = `${country} ${locale} ${product}`;
      const { html, price, text } = await checkoutScreen(what, { product, locale, country });
      expect(countOfKey(html, PRICE_KEY), `${what} 가격 자리`).toBe(1);
      expect(price, `${what} 가격 글`).toBe(locale === "en" ? SPEC_EN.priceLineOverseas : PRICE_LINE_KO_OVERSEAS);
      expect(price, `${what} 가격 글에 2,900`).toContain(formatKrwDigits(OVERSEAS_AMOUNT_KRW));

      const krwDigits = formatKrwDigits(domesticPriceKrw(product));
      expect(krwDigits.length, `${what} 국내 원화 숫자 기준값`).toBeGreaterThan(0);
      expect(text.length, `${what} 화면의 보이는 글`).toBeGreaterThan(0);
      if (locale === "en") {
        expect(text, `${what} 달러 참고 표시`).toContain("About US$2, charged as ₩2,900");
        expect(text, `${what} 원화 청구 고지`).toContain("Your card is charged ₩2,900 (Korean won).");
        expect(text, `${what} 옛 달러 청구 가격`).not.toContain("US$1.99");
      } else {
        expect(text, `${what} 달러 표시`).not.toContain("US$");
      }
      expect(text, `${what} 쉼표 있는 국내 원화 숫자`).not.toContain(krwDigits);
    }
  });
});

describe("TC-global-launch-032 KR 접속 결제 화면과 결제 시작", () => {
  it("TC-global-launch-032 KR 접속은 en·ko 모두 이 에픽 전 원화 가격과 국내 채널 KRW 결제 요청이다", async () => {
    const store = createMemoryPurchaseStore([]);
    expect(formatKrwDigits(1000), "formatKrwDigits(1000)").toBe("1,000");
    expect(formatKrwDigits(999), "formatKrwDigits(999)").toBe("999");
    expect(formatKrwDigits(1234567), "formatKrwDigits(1234567)").toBe("1,234,567");

    for (const product of PRODUCTS) {
      // 기준 요청은 따로 둔 저장소에서 KR ko 요청과 같은 대상 id 로 시작해 대상 id 밖의 값만 견준다.
      const baseline = await domesticBaseline(product, createMemoryPurchaseStore([]), `start-KR ko ${product}`);
      for (const locale of LOCALES) {
        const what = `KR ${locale} ${product}`;
        const { price, text } = await checkoutScreen(what, { product, locale, country: "KR" });
        if (locale === "ko") {
          expectSamePriceAsBaseline(what, price, baseline);
        } else {
          expect(price, `${what} 가격 글`).toBe(`₩${formatKrwDigits(domesticPriceKrw(product))} · One-time payment`);
          expect(text, `${what} 원 글자`).not.toContain("원");
        }

        const started = ready(await startCheckoutForTest({ product, subjectId: `start-${what}`, locale, country: "KR" }, store), what);
        expect(started.checkout.channelKey, `${what} 채널 키`).toBe(TEST_PORTONE_CONFIG.channelKeys.domestic);
        expect(started.checkout.currency, `${what} 통화`).toBe("KRW");
        expect(started.checkout.totalAmount, `${what} 금액`).toBe(domesticPriceKrw(product));
        if (locale === "ko") {
          const { paymentId: _paymentId, ...rest } = started.checkout;
          expect(rest, `${what} 결제 요청이 기준과 같다(결제 번호 제외)`).toEqual(baseline.checkoutWithoutId);
        }
        const row = snap(store, started.purchaseId);
        expect(row.payChannel, `${what} 구매 기록 채널`).toBe("domestic");
        expect(row.currency, `${what} 구매 기록 통화`).toBe("KRW");
      }
    }
  });
});

describe("TC-global-launch-040 나라를 알 수 없는 접속", () => {
  it("TC-global-launch-040 나라를 알 수 없는 요청은 en 이면 국내 채널 원화 2,900원이고 ko 면 이 에픽 전 원화 국내 채널이다", async () => {
    const store = createMemoryPurchaseStore([]);
    const baselines = {
      "luck-deep": await domesticBaseline("luck-deep", store),
      "match-deep": await domesticBaseline("match-deep", store),
    };

    for (const country of [null, "XX", "T1"]) {
      for (const product of PRODUCTS) {
        for (const locale of LOCALES) {
          const what = `${country ?? "null"} ${locale} ${product}`;
          const { price, text } = await checkoutScreen(what, { product, locale, country });
          const started = ready(await startCheckoutForTest({ product, subjectId: `start-${what}`, locale, country }, store), what);
          if (locale === "en") {
            expect(price, `${what} 가격 글`).toBe(SPEC_EN.priceLineOverseas);
            expect(text.length, `${what} 화면의 보이는 글`).toBeGreaterThan(0);
            expect(text, `${what} 원 글자`).not.toContain("원");
            // 달러는 참고 표시뿐이고 결제 요청은 원화다(2026-11-01 사용자 결정).
            expect(text, `${what} 달러 참고 표시`).toContain("About US$2, charged as ₩2,900");
            expect(text, `${what} 옛 달러 청구 가격`).not.toContain("US$1.99");
            expect(started.checkout.channelKey, `${what} 채널 키`).toBe(TEST_PORTONE_CONFIG.channelKeys.domestic);
            expect(started.checkout.currency, `${what} 통화`).toBe("KRW");
            expect(started.checkout.totalAmount, `${what} 금액`).toBe(OVERSEAS_AMOUNT_KRW);
          } else {
            expectSamePriceAsBaseline(what, price, baselines[product]);
            expect(started.checkout.channelKey, `${what} 채널 키`).toBe(TEST_PORTONE_CONFIG.channelKeys.domestic);
            expect(started.checkout.currency, `${what} 통화`).toBe("KRW");
            expect(started.checkout.totalAmount, `${what} 금액`).toBe(domesticPriceKrw(product));
          }
        }
      }
    }
  });
});
