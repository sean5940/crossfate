// @vitest-environment jsdom
/**
 * 결제창이 열리기 전의 진행 중 표시 인수 테스트다. TC-global-launch-037·049 를 본다.
 *
 * 머리 단언은 모든 시험이 끝난 뒤 afterEach 에서 돈다. `payButtonCount` 가 손 조각 2 와 빈 조각 0 을 내는지 본다.
 * `hangulCount('Life 원 Flow')` 가 1 인지도 같이 본다.
 * 결제 확인 칸은 누르기 전에 시험이 체크한다. 결제창 대역은 풀리지 않는 Promise 를 낸다.
 * ko 진행 문구의 기대값은 이 에픽 전 한국어 사전(`i18n/ko/ui.json`)의 `paywall.pending` 이다. 구현 상수를 읽지 않는다.
 */

import { fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CHECKOUT_PAYMENT_MESSAGES_EN, getCheckoutPaymentMessages } from "@/components/global-launch/checkout-payment-messages";
import { checkoutPayReducer } from "@/components/global-launch/checkout-pay-state";
import { CheckoutPayFlow } from "@/components/global-launch/CheckoutPayFlow";
import { checkoutFlowScreenElement, payButtonCount } from "@/components/global-launch/__tests__/sale-screens";
import { hangulCount, visibleText } from "@/components/global-launch/__tests__/locale-screens";
import { OPEN_STEP_CHECKOUT_MESSAGES_EN } from "@/components/open-step/checkout-messages";
import type { AppLocale } from "@/i18n/config";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import koUi from "../../../apps/web/i18n/ko/ui.json";
import { installBrowserStubs, mountElement, payButtonOf, removeBrowserStubs } from "./support/b13-15-flow";
import {
  FIXTURE_SUBJECTS,
  GL_KEYS,
  React,
  SPEC_EN,
  byKey,
  checkConsent,
  createStartCalls,
  expectHeads,
  found,
  pendingOpener,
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

const LEGACY_KO_PROGRESS = koUi.paywall.pending;

/** 결제 화면을 그리고 결제 확인 칸을 체크한 뒤 결제 버튼을 한 번 누른다. */
async function mountAndPress(input: { locale: AppLocale; country: string | null }) {
  const store = createMemoryPurchaseStore([]);
  const opener = pendingOpener();
  const startCalls = createStartCalls();
  const root = await mountElement(
    () =>
      checkoutFlowScreenElement({
        product: "luck-deep",
        subjectId: FIXTURE_SUBJECTS["luck-deep"][0],
        locale: input.locale,
        renderCountry: input.country,
        store,
        opener,
        startCalls,
      }),
    "결제 화면",
  );
  checkConsent(root);
  fireEvent.click(payButtonOf(root));
  return { root, store, opener, startCalls };
}

/** 첫 누름 뒤 결제 버튼이 막히고 버튼 안에 진행 중 표시가 있다. 표시 요소를 돌려준다. */
function expectBusy(root: ParentNode): Element {
  const progress = found(byKey(root, GL_KEYS["04.pay_progress"]), "진행 중 표시");
  const button = payButtonOf(root);
  expect(progress.getAttribute("role"), "진행 중 표시 role").toBe("status");
  expect(button.contains(progress), "진행 중 표시가 결제 버튼 안에 있다").toBe(true);
  expect(button.disabled, "결제 버튼 disabled").toBe(true);
  expect(button.getAttribute("aria-busy"), "결제 버튼 aria-busy").toBe("true");
  return progress;
}

/** 시작 결과를 기다리기 전에 두 번 누르고 결제창이 열린 뒤 한 번 더 누른다. */
async function pressAgain(root: ParentNode, opener: { calls: unknown[] }) {
  fireEvent.click(payButtonOf(root));
  fireEvent.click(payButtonOf(root));
  await waitFor(() => expect(opener.calls, "결제창 열림 수").toHaveLength(1));
  fireEvent.click(payButtonOf(root));
}

describe("TC-global-launch-037 결제창이 열리기 전의 진행 중 표시", () => {
  it("TC-global-launch-037 en 결제 버튼을 누르면 영어 진행 중 표시가 보이고 다시 눌러도 결제 시작은 한 번이다", async () => {
    const { root, store, opener, startCalls } = await mountAndPress({ locale: "en", country: "US" });

    const progress = expectBusy(root);
    expect(progress.textContent, "en 진행 중 표시 글").toBe(SPEC_EN.checkoutPayment.progress);
    await pressAgain(root, opener);

    expect(startCalls.count, "결제 시작 요청 수").toBe(1);
    expect(opener.calls, "결제창 열림 수").toHaveLength(1);
    expect(store.all(), "새 구매 기록 수").toHaveLength(1);
    // 2026-11-01 부터 해외 판매는 국내 채널(KG이니시스) 원화 2,900원이다.
    expect(store.all()[0], "구매 기록").toMatchObject({ payChannel: "domestic", currency: "KRW", amount: 2900 });
    expect(CHECKOUT_PAYMENT_MESSAGES_EN.progress, "영어 진행 문구 상수").toBe(SPEC_EN.checkoutPayment.progress);
  });

  it("TC-global-launch-037 ko 결제 버튼을 누르면 이 에픽 전 한국어 진행 중 표시가 보이고 다시 눌러도 결제 시작은 한 번이다", async () => {
    const { root, store, opener, startCalls } = await mountAndPress({ locale: "ko", country: "US" });

    const progress = expectBusy(root);
    expect(progress.textContent, "ko 진행 중 표시 글").toBe(LEGACY_KO_PROGRESS);
    expect(getCheckoutPaymentMessages("ko").progress, "ko 진행 문구가 이 에픽 전 사전 값과 같다").toBe(LEGACY_KO_PROGRESS);
    await pressAgain(root, opener);

    expect(startCalls.count, "결제 시작 요청 수").toBe(1);
    expect(opener.calls, "결제창 열림 수").toHaveLength(1);
    expect(store.all(), "새 구매 기록 수").toHaveLength(1);
    expect(store.all()[0], "구매 기록").toMatchObject({ payChannel: "domestic", currency: "KRW", amount: 2900 });
  });

  it("TC-global-launch-037 풀리지 않는 시작 대역으로 그린 결제 흐름은 누른 직후 진행 중 표시가 보이고 진행 중·결제창 열림 상태는 누름 사건에 그대로다", async () => {
    const root = await mountElement(
      () =>
        React.createElement(CheckoutPayFlow, {
          checkoutMessages: OPEN_STEP_CHECKOUT_MESSAGES_EN,
          messages: CHECKOUT_PAYMENT_MESSAGES_EN,
          unavailableMessage: SPEC_EN.unavailableNotice,
          start: () => new Promise(() => {}),
          onPaid: () => undefined,
        }),
      "결제 흐름",
    );
    checkConsent(root);
    fireEvent.click(payButtonOf(root));

    expect(visibleText(expectBusy(root)), "진행 중 표시 글").toBe(SPEC_EN.checkoutPayment.progress);
    expect(checkoutPayReducer({ phase: "starting" }, { type: "press" }), "starting 에서 누름").toEqual({ phase: "starting" });
    expect(checkoutPayReducer({ phase: "window_open" }, { type: "press" }), "window_open 에서 누름").toEqual({ phase: "window_open" });
  });
});

describe("TC-global-launch-049 나라를 알 수 없는 접속의 en 결제창 열림", () => {
  const COUNTRIES: readonly (string | null)[] = [null, "XX", "T1"];

  for (const country of COUNTRIES) {
    it(`TC-global-launch-049 나라 ${JSON.stringify(country)} 접속의 en 결제 버튼을 누르면 영어 진행 중 표시가 보이고 원화 2,900원 영어 결제창이 한 번만 열린다`, async () => {
      const { root, store, opener, startCalls } = await mountAndPress({ locale: "en", country });

      const progress = expectBusy(root);
      expect(progress.textContent, "진행 중 표시 글").toBe(SPEC_EN.checkoutPayment.progress);
      expect(hangulCount(visibleText(progress)), "진행 중 표시의 한글 글자 수").toBe(0);
      await pressAgain(root, opener);

      expect(startCalls.count, "결제 시작 요청 수").toBe(1);
      expect(opener.calls, "결제창 열림 수").toHaveLength(1);
      expect(opener.calls[0], "결제창에 넘긴 값").toMatchObject({
        channelKey: "channel-domestic-test",
        currency: "KRW",
        totalAmount: 2900,
        locale: "EN_US",
      });
      expect(store.all(), "새 구매 기록 수").toHaveLength(1);
      expect(store.all()[0], "구매 기록").toMatchObject({ payChannel: "domestic", amount: 2900 });
    });
  }
});
