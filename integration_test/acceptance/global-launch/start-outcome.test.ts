// @vitest-environment node
/**
 * 나라를 모르는 접속의 결제 시작과 결제 시작 거절 결과의 갈래 인수 테스트다. TC-global-launch-034·048 을 본다.
 *
 * 머리 단언: 모든 시험이 끝난 뒤 afterEach 에서 `payButtonCount` 손 조각 2·0, `hangulCount('Life 원 Flow')` 1,
 * 이 에픽 Key 문자열이 레지스트리 문자열과 같은지 본다.
 * 034 는 결과 페이지의 결제 버튼을 찾고 결제 시작을 부르기 때문이다.
 * epic-20261104 뒤 결과 화면의 결제 버튼은 옛 `ux.global_launch.02.buy_button` 이 아니라 결제 화면으로 가는 안내 카드 버튼
 * `ux.epic_20261104.03.guide_button` 이다(ADR-0029 2.3, keys.md 97줄 「옛 Key 를 찾는 시험은 새 Key 로」).
 * 성별 없이 만든 결과는 결제 화면이 결과로 되돌려 보내 안내 카드를 그리지 않으므로(결과 page.tsx `sellable`, 2026-11-13 TASK-5 수리 결정)
 * 결제를 시작할 수 있는 결과를 말하는 034 는 성별을 넣은 결과(id 가 `gendered-` 로 시작)를 연다.
 * 048 의 결제 요청 값은 시험 안 상수다. 기존 `PaymentCheckout` 칸(storeId·channelKey·paymentId·orderName·totalAmount·customData)을 채웠다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { checkoutPayReducer, type CheckoutPayEvent } from "@/components/global-launch/checkout-pay-state";
import { checkoutStartOutcomeOf, checkoutStartOutcomeOfResult } from "@/components/global-launch/checkout-start-outcome";
import { hangulCount } from "@/components/global-launch/__tests__/locale-screens";
import { payButtonCount, resultPageElement, startCheckoutForTest } from "@/components/global-launch/__tests__/sale-screens";
import { readAccessCountry, withAccessCountryHeader } from "@/lib/geo/access-country";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { expectHeads } from "./support/keys";
import { countOfKey, ready, renderOk } from "./support/b4-8-common";
import { EPIC_KEYS } from "./support/guide-entry";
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
vi.mock("@/lib/db", async (importOriginal) => {
  const { libDbModule } = await import("../open-to-unlock/support/page-env");
  // id 가 `gendered-` 로 시작하면 성별을 넣은 결과를 돌려준다. 성별이 있어야 열 해 흐름 리포트가 생기고 안내 카드가 그려진다.
  const store = () => {
    const base = libDbModule.store();
    return {
      ...base,
      getReading: async (id: string) => {
        const reading = await base.getReading(id);
        return id.startsWith("gendered-") ? { ...reading, input: { ...reading.input, gender: "female" } } : reading;
      },
    };
  };
  return { ...(await importOriginal<object>()), ...libDbModule, store };
});
vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/render")).nextServerConnection,
}));

vi.setConfig({ testTimeout: 120_000 });

beforeEach(() => stubGlobalLaunchEnv());
afterEach(restoreEnv);
afterEach(() => expectHeads({ payButtonCount, hangulCount, keys: true }));

describe("TC-global-launch-034 나라를 알 수 없는 접속", () => {
  it("TC-global-launch-034 나라를 알 수 없는 요청은 en·ko 결과 페이지에 결제 버튼이 있고 결제 시작이 거절되지 않는다", async () => {
    const fromHeader = readAccessCountry(withAccessCountryHeader(new Request("https://example.test/"), undefined, {}).headers);
    expect(fromHeader, "나라 헤더가 없는 요청에서 읽은 나라").toBeNull();

    const sources: { label: string; country: string | null }[] = [
      { label: "null", country: null },
      { label: "XX", country: "XX" },
      { label: "T1", country: "T1" },
      { label: "헤더에서 읽은 값", country: fromHeader },
    ];
    for (const { label, country } of sources) {
      for (const locale of ["en", "ko"] as const) {
        const what = `${label} ${locale}`;
        const store = createMemoryPurchaseStore([]);

        const html = await renderOk(`${what} 결과 페이지`, () =>
          resultPageElement({ locale, country, id: `gendered-result-${label}-${locale}`, store }),
        );
        expect(countOfKey(html, EPIC_KEYS.resultGuideButton), `${what} 결제 버튼`).toBeGreaterThan(0);

        const started = await startCheckoutForTest({ product: "luck-deep", subjectId: `subject-${label}-${locale}`, locale, country }, store);
        ready(started, what);
        expect(store.all().length, `${what} 구매 기록 수`).toBe(1);
      }
    }
  });
});

const TEST_CHECKOUT = {
  storeId: "store-test",
  channelKey: "channel-eximbay-test",
  paymentId: "pay-outcome-1",
  orderName: "Life Flow In Depth",
  totalAmount: 199,
  customData: "{}",
};

const EVENTS: readonly CheckoutPayEvent[] = [
  { type: "press" },
  { type: "started" },
  { type: "start_rejected", code: "channel_unavailable" },
  { type: "window_failed" },
  { type: "window_cancelled" },
  { type: "window_paid" },
];

describe("TC-global-launch-048 결제 시작 거절 코드의 갈래", () => {
  it("TC-global-launch-048 sale_unavailable 거절만 결제 불가 상태로 가고 그 상태는 어떤 사건에도 그대로다", () => {
    expect(
      [
        { error: "x", rejectCode: "sale_unavailable" as const },
        { error: "x", rejectCode: "channel_unavailable" as const },
        { error: "x" },
        { checkout: TEST_CHECKOUT },
        {},
      ].map((state) => checkoutStartOutcomeOf(state)),
      "서버 액션 결과의 갈래",
    ).toEqual([
      { kind: "rejected", code: "sale_unavailable" },
      { kind: "rejected", code: "channel_unavailable" },
      { kind: "rejected", code: "unknown" },
      { kind: "ready", checkout: TEST_CHECKOUT },
      { kind: "rejected", code: "unknown" },
    ]);
    expect(checkoutStartOutcomeOfResult({ status: "rejected", code: "sale_unavailable" }), "결제 시작 결과의 갈래").toEqual({
      kind: "rejected",
      code: "sale_unavailable",
    });

    const codes = ["sale_unavailable", "channel_unavailable", "invalid_input", "store_failed", "unknown"] as const;
    expect(
      codes.map((code) => checkoutPayReducer({ phase: "starting" }, { type: "start_rejected", code }).phase),
      "거절 코드별 다음 상태",
    ).toEqual(["unavailable", "failed", "failed", "failed", "failed"]);

    expect(
      EVENTS.map((event) => checkoutPayReducer({ phase: "unavailable" }, event).phase),
      "결제 불가 상태에 사건을 넣은 결과",
    ).toEqual(EVENTS.map(() => "unavailable"));
  });
});
