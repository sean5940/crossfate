// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 결제 요청과 결제 표시가 바꾸기 전 커밋에서 뽑은 골든과 같은지 본다. 두 상품을 모두 본다.
 * 골든은 `__golden__/checkout-request.json` 과 `__golden__/checkout-status.json` 이다.
 *
 * - 요청 쪽 `it` 은 운영 결제 제출 경로(`submitCheckoutForTest`)를 부른다. 새 화면에 기대지 않는다.
 * - 화면 쪽 `it` 은 `checkoutPageElement` 를 그린다. 이 화면이 아직 없으면 결제 버튼 요소가 없어 요소 조회에서 멈춘다.
 * - 표시는 `describeDisplay` 로 서술해 골든과 견준다. 추출 때와 같은 코드라 같은 기준이다.
 * - 골든의 `consent_recorded`(동의 시각 기록 여부)는 결제 준비(prepare)가 받은 동의 시각으로 견준다. 제출 도우미가 같은 메서드를 다시 대체하므로
 *   요청 쪽 `it` 이 도우미와 별개로 운영 unlockReport 를 직접 한 번 더 불러 읽는다(골든 추출기와 같은 방식).
 * - 화면 쪽 `it` 은 `now` 로 새 판 시각을 넘기고, 요소가 늦게 나타나도 되도록 결제 버튼을 기다려 찾는다.
 * - 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { found, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { describeDisplay, findDisplayElements, type DisplayDescription } from "./__golden__/display-probe";
import { maskSubject, readGolden } from "./__golden__/read-golden";
import { CONSENT_CHECKBOX_KEY, PAY_BUTTON_KEY, T_NEW, byKey, createLockedMatch, createResult, P1, React, resetFixtureWorld } from "./support/shared";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/jsdom-sqlite")).sqliteD1ModuleForJsdom);
vi.setConfig({ testTimeout: 60_000 });

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

afterEach(cleanup);
afterEach(async () => {
  (await import("../../../integration_test/acceptance/epic-20261104/support/context")).resetEpicContext();
  document.body.innerHTML = "";
});
beforeEach(async () => {
  await resetFixtureWorld();
});

interface RequestGolden {
  products: Record<
    string,
    {
      no_consent: { request_count: number; shown: string };
      consented: { request_count: number; request: Record<string, unknown>; checkout_keys: string[]; consent_recorded: boolean };
    }
  >;
}

interface StatusGolden {
  products: Record<
    string,
    {
      consent_required: { pay_disabled: boolean; display: DisplayDescription | null };
      failed: { pay_disabled: boolean; display: DisplayDescription };
    }
  >;
}

const PRODUCTS: readonly { product: PremiumProduct; label: string }[] = [
  { product: "luck-deep", label: "결과 리포트" },
  { product: "match-deep", label: "궁합 리포트" },
];

function entry() {
  return import("@/test-support/epic-20261104");
}

/**
 * 결제 시작 폼과 같은 칸으로 운영 unlockReport 를 부르고 결제 준비(prepare)가 받은 동의 시각을 돌려준다.
 * 골든 추출기와 같은 방식이다. 제출 도우미(submitCheckoutForTest)는 같은 메서드를 다시 대체하므로 이 읽기는 도우미를 거치지 않는다.
 */
async function consentedAtOfPayment(product: PremiumProduct, subjectId: string): Promise<string | undefined> {
  const purchase = await import("@/lib/purchase");
  const { encodeCustomData } = await import("@/lib/payment/verify");
  const { unlockReportFormForTest } = await import("@/test-support/locale-flows");
  const { unlockReport } = await import("@/app/actions");

  const prepared: (string | undefined)[] = [];
  const adapterSpy = vi.spyOn(purchase, "paymentAdapter").mockImplementation(
    () =>
      ({
        live: false,
        notice: "devNotice",
        prepare: async ({ productId, targetId, orderName, amount, consentedAt }: { productId: string; targetId: string; orderName: string; amount: number; consentedAt?: string }) => {
          prepared.push(consentedAt);
          return {
            ok: true,
            mode: "window",
            checkout: { storeId: "store-test", channelKey: "channel-test", paymentId: "payment-test-1", orderName, totalAmount: amount, customData: encodeCustomData(productId as PremiumProduct, targetId) },
          };
        },
        confirm: async () => ({ ok: false, retryable: false }),
      }) as unknown as ReturnType<typeof purchase.paymentAdapter>,
  );
  try {
    await unlockReport({}, unlockReportFormForTest({ product, subjectId, locale: "ko" }));
  } finally {
    adapterSpy.mockRestore();
  }
  return prepared[0];
}

/** 판매가 열린 `ko` 판을 만들고 결제 대상(결과 또는 궁합)을 만든다. */
async function openSale(product: PremiumProduct): Promise<string> {
  const context = await import("../../../integration_test/acceptance/epic-20261104/support/context");
  context.useSalesOpenKo();
  await context.assertSalesOpenHead();
  return product === "luck-deep" ? (await createResult(P1)).resultId : (await createLockedMatch()).matchId;
}

/** 결제 화면을 그리고 결제 버튼을 찾는다. 화면이 없으면 버튼 조회에서 멈춘다. */
async function renderCheckout(product: PremiumProduct, subjectId: string, phase: "idle" | "failed") {
  const { checkoutPageElement } = await entry();
  const element = await settle(() => checkoutPageElement({ product, subjectId, locale: "ko", now: T_NEW(), phase }));
  expect(element.ok, "결제 화면 요소를 만들 때 던지지 않아야 한다").toBe(true);
  if (!element.ok) throw element.error;
  const { container } = render(element.value);
  const pay = await waitFor(() => found(byKey(container, PAY_BUTTON_KEY) as HTMLButtonElement | null, "결제 버튼"));
  return { container, pay };
}

/** 표시 요소가 없으면 null 이고 하나면 서술한다. 둘 이상이면 요소 수를 알리며 실패한다. */
function displayOf(root: ParentNode): DisplayDescription | null {
  const elements = findDisplayElements(root);
  expect(elements.length, "표시 요소 수").toBeLessThanOrEqual(1);
  return elements[0] === undefined ? null : describeDisplay(elements[0]);
}

describe("결제 요청 골든", () => {
  for (const { product, label } of PRODUCTS) {
    it(`TC-epic-20261104-020 ${label}는 동의 칸을 비우면 결제 대행 요청이 없고 채우면 바꾸기 전과 같은 요청이 한 건 나간다`, async () => {
      const { CHECKOUT_REQUEST_BASELINE_PATH, submitCheckoutForTest } = await entry();
      expect(CHECKOUT_REQUEST_BASELINE_PATH.endsWith("/__golden__/checkout-request.json"), "경로 상수의 끝 이름").toBe(true);
      const golden = readGolden<RequestGolden>("checkout-request").products[product]!;
      const subjectId = await openSale(product);

      const empty = await submitCheckoutForTest({ product, subjectId, locale: "ko", consentChecked: false, gateway: "ok" });
      expect(empty.gatewayRequests.length, "동의 칸을 비운 제출의 요청 수").toBe(golden.no_consent.request_count);
      expect(empty.shown, "동의 칸을 비운 제출 뒤 표시 종류").toBe(golden.no_consent.shown);

      const filled = await submitCheckoutForTest({ product, subjectId, locale: "ko", consentChecked: true, gateway: "ok" });
      expect(filled.gatewayRequests.length, "동의 칸을 채운 제출의 요청 수").toBe(golden.consented.request_count);
      const request = found(filled.gatewayRequests[0], "결제 대행 요청");
      expect(
        maskSubject({ product, amount: request.totalAmount, order_name: request.orderName, custom_data: request.customData }, subjectId),
        "요청 매개변수(대상 아이디는 <subject>)",
      ).toEqual(golden.consented.request);
      expect(Object.keys(request).sort(), "요청 값의 칸 이름").toEqual(golden.consented.checkout_keys);

      // 동의 시각이 결제 준비에 넘어갔는지는 도우미가 읽지 못해 같은 폼을 직접 한 번 더 내서 읽는다(추출기와 같은 방식).
      const consentedAt = await consentedAtOfPayment(product, subjectId);
      const recorded = typeof consentedAt === "string" && !Number.isNaN(Date.parse(consentedAt));
      expect(recorded, "결제 준비가 동의 시각을 받았는지(골든 consent_recorded)").toBe(golden.consented.consent_recorded);
    });

    it(`TC-epic-20261104-020 ${label}의 결제 화면은 동의 칸을 비운 채 누르게 하면 바꾸기 전과 같은 표시를 낸다`, async () => {
      const golden = readGolden<StatusGolden>("checkout-status").products[product]!.consent_required;
      const subjectId = await openSale(product);

      const { container, pay } = await renderCheckout(product, subjectId, "idle");

      expect(pay.disabled, "동의 칸을 비운 결제 버튼의 비활성").toBe(golden.pay_disabled);
      act(() => {
        fireEvent.click(pay);
      });
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(displayOf(container), "동의 칸을 비운 뒤 표시의 자리·종류·문구 키").toEqual(golden.display);
    });
  }
});

describe("결제 실패 표시 골든", () => {
  for (const { product, label } of PRODUCTS) {
    it(`TC-epic-20261104-021 ${label}는 결제 대행이 실패한 뒤 다시 결제하면 요청이 한 건 나간다`, async () => {
      const { submitCheckoutForTest } = await entry();
      const subjectId = await openSale(product);

      const failed = await submitCheckoutForTest({ product, subjectId, locale: "ko", consentChecked: true, gateway: "fail" });
      expect(failed.shown, "결제 대행 실패 뒤 표시 종류").toBe("failed");
      expect(failed.gatewayRequests.length, "실패한 제출의 요청 수").toBe(0);

      const again = await submitCheckoutForTest({ product, subjectId, locale: "ko", consentChecked: true, gateway: "ok" });
      expect(again.gatewayRequests.length, "다시 낸 제출의 요청 수").toBe(1);
    });

    it(`TC-epic-20261104-021 ${label}의 결제 화면은 실패 상태에서 바꾸기 전과 같은 실패 표시를 보이고 결제 버튼이 비활성이 아니다`, async () => {
      const golden = readGolden<StatusGolden>("checkout-status").products[product]!.failed;
      const subjectId = await openSale(product);

      const { container, pay } = await renderCheckout(product, subjectId, "failed");
      act(() => {
        fireEvent.click(found(byKey(container, CONSENT_CHECKBOX_KEY), "동의 칸"));
      });

      expect(pay.disabled, "실패 상태 결제 버튼의 비활성").toBe(golden.pay_disabled);
      expect(displayOf(container), "실패 표시의 자리·종류·문구 키").toEqual(golden.display);
    });
  }
});
