// @vitest-environment jsdom
/**
 * 결제창이 실패나 손님 취소로 닫힌 뒤의 실패 안내 인수 테스트다. TC-global-launch-038·050 을 본다.
 *
 * 머리 단언은 모든 시험이 끝난 뒤 afterEach 에서 돈다. `payButtonCount` 가 손 조각 2 와 빈 조각 0 을 내는지 본다.
 * `hangulCount('Life 원 Flow')` 가 1 인지도 같이 본다.
 * 결제창 대역은 첫 호출만 실패나 취소로 닫히고 둘째 호출은 풀리지 않는다. 결제 확인 칸은 누르기 전에 시험이 체크한다.
 * ko 실패 문구의 기대값은 이 에픽 전 한국어 사전(`i18n/ko/ui.json`)의 `paywall.payFailedNote` 다. 구현 상수를 읽지 않는다.
 */

import { fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CHECKOUT_PAYMENT_MESSAGES_EN, getCheckoutPaymentMessages } from "@/components/global-launch/checkout-payment-messages";
import { CheckoutPayFlow } from "@/components/global-launch/CheckoutPayFlow";
import type { PaymentWindowResult } from "@/components/global-launch/payment-window";
import { checkoutFlowScreenElement, payButtonCount } from "@/components/global-launch/__tests__/sale-screens";
import { hangulCount, visibleText } from "@/components/global-launch/__tests__/locale-screens";
import { OPEN_STEP_CHECKOUT_MESSAGES_EN } from "@/components/open-step/checkout-messages";
import type { AppLocale } from "@/i18n/config";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import koUi from "../../../apps/web/i18n/ko/ui.json";
import { closeThenPendingOpener, installBrowserStubs, mountElement, payButtonOf, removeBrowserStubs } from "./support/b13-15-flow";
import {
  FIXTURE_SUBJECTS,
  GL_KEYS,
  React,
  SPEC_EN,
  byKey,
  checkConsent,
  expectHeads,
  found,
  restoreEnv,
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

vi.setConfig({ testTimeout: 120_000 });

beforeEach(() => {
  stubGlobalLaunchEnv();
  installBrowserStubs();
});
afterEach(removeBrowserStubs);
afterEach(restoreEnv);
afterEach(() => expectHeads({ payButtonCount, hangulCount }));

const LEGACY_KO_ERROR = koUi.paywall.payFailedNote;

const CLOSINGS: readonly { label: string; result: PaymentWindowResult }[] = [
  { label: "손님 취소로", result: { kind: "cancelled" } },
  { label: "결제 실패로", result: { kind: "failed", code: "X" } },
];

/** 결제 화면을 그리고 결제 버튼을 눌러 결제창이 닫힌 뒤 실패 안내가 뜰 때까지 기다린다. */
async function mountAndClose(input: { locale: AppLocale; country: string | null; closing: PaymentWindowResult }) {
  const store = createMemoryPurchaseStore([]);
  const opener = closeThenPendingOpener(input.closing);
  const root = await mountElement(
    () =>
      checkoutFlowScreenElement({
        product: "luck-deep",
        subjectId: FIXTURE_SUBJECTS["luck-deep"][0],
        locale: input.locale,
        renderCountry: input.country,
        store,
        opener,
      }),
    "결제 화면",
  );
  checkConsent(root);
  fireEvent.click(payButtonOf(root));
  await waitFor(() => expect(byKey(root, GL_KEYS["04.pay_error"]), "실패 안내").not.toBeNull());
  return { root, store, opener, error: found(byKey(root, GL_KEYS["04.pay_error"]), "실패 안내") };
}

/** 실패 안내가 결제 버튼 바로 다음 형제로 있고 버튼이 다시 눌린다. */
function expectErrorBesideButton(root: ParentNode, error: Element, expectedText: string): void {
  const button = payButtonOf(root);
  expect(error.getAttribute("role"), "실패 안내 role").toBe("alert");
  expect(button.nextElementSibling, "결제 버튼 바로 다음 형제").toBe(error);
  expect(error.textContent, "실패 안내 글").toBe(expectedText);
  expect(button.disabled, "결제 버튼 disabled").toBe(false);
}

/** 다시 누르면 실패 안내가 사라지고 결제창이 두 번째로 열린다. */
async function pressAgainAndExpectReopen(root: ParentNode, opener: { calls: unknown[] }): Promise<void> {
  fireEvent.click(payButtonOf(root));
  await waitFor(() => expect(opener.calls, "결제창 열림 수").toHaveLength(2));
  expect(byKey(root, GL_KEYS["04.pay_error"]), "다시 누른 뒤 실패 안내").toBeNull();
}

describe("TC-global-launch-038 결제창이 닫힌 뒤의 실패 안내", () => {
  const LOCALES: readonly { locale: AppLocale; expected: () => string }[] = [
    { locale: "en", expected: () => SPEC_EN.checkoutPayment.error },
    { locale: "ko", expected: () => LEGACY_KO_ERROR },
  ];

  for (const { locale, expected } of LOCALES) {
    for (const { label, result } of CLOSINGS) {
      it(`TC-global-launch-038 ${locale} 결제창이 ${label} 닫히면 결제 버튼 아래에 ${locale} 실패 안내가 보이고 결제 확인되지 않으며 다시 열린다`, async () => {
        const { root, store, opener, error } = await mountAndClose({ locale, country: "US", closing: result });

        expectErrorBesideButton(root, error, expected());
        expect(store.all(), "구매 기록 수").toHaveLength(1);
        expect(store.all()[0]?.paymentConfirmedAt ?? null, "결제 확인 시각").toBeNull();
        if (locale === "ko") {
          expect(getCheckoutPaymentMessages("ko").error, "ko 실패 문구가 이 에픽 전 사전 값과 같다").toBe(LEGACY_KO_ERROR);
        }
        await pressAgainAndExpectReopen(root, opener);
      });
    }
  }

  it("TC-global-launch-038 시작이 결제 불가 밖의 코드로 거절되면 실패 안내만 보이고 결제 불가 안내는 없다", async () => {
    for (const code of ["invalid_input", "store_failed", "channel_unavailable", "unknown"] as const) {
      const root = await mountElement(
        () =>
          React.createElement(CheckoutPayFlow, {
            checkoutMessages: OPEN_STEP_CHECKOUT_MESSAGES_EN,
            messages: CHECKOUT_PAYMENT_MESSAGES_EN,
            unavailableMessage: SPEC_EN.unavailableNotice,
            start: async () => ({ kind: "rejected" as const, code }),
            onPaid: () => undefined,
          }),
        `거절 코드 ${code} 결제 흐름`,
      );
      checkConsent(root);
      fireEvent.click(payButtonOf(root));

      await waitFor(() => expect(byKey(root, GL_KEYS["04.pay_error"]), `${code} 실패 안내`).not.toBeNull());
      expect(byKey(root, GL_KEYS["04.eu_unavailable_notice"]), `${code} 결제 불가 안내`).toBeNull();
    }
  });
});

describe("TC-global-launch-050 나라를 알 수 없는 접속의 en 결제창 닫힘", () => {
  const COUNTRIES: readonly (string | null)[] = [null, "XX", "T1"];

  for (const country of COUNTRIES) {
    for (const { label, result } of CLOSINGS) {
      it(`TC-global-launch-050 나라 ${JSON.stringify(country)} 접속의 en 결제창이 ${label} 닫히면 영어 실패 안내가 보이고 결제 확인되지 않으며 다시 열린다`, async () => {
        const { root, store, opener, error } = await mountAndClose({ locale: "en", country, closing: result });

        expectErrorBesideButton(root, error, SPEC_EN.checkoutPayment.error);
        expect(hangulCount(visibleText(error)), "실패 안내의 한글 글자 수").toBe(0);
        // 2026-11-01 부터 해외 판매는 국내 채널(KG이니시스) 원화 2,900원이다.
        const overseasRow = found(
          store.all().find((record) => record.payChannel === "domestic" && record.amount === 2900),
          "해외 판매 구매 기록",
        );
        expect(overseasRow.paymentConfirmedAt, "결제 확인 시각").toBeNull();
        await pressAgainAndExpectReopen(root, opener);
      });
    }
  }
});
