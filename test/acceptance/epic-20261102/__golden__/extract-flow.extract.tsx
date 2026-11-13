// @vitest-environment jsdom
/**
 * 결제 흐름(빈·성공·실패 세 경우)을 상품 둘에 대해 골든 JSON 으로 뽑는다 (TASK-0b 골든 추출).
 * 원천 커밋(4acae5c3)에서만 돈다. 이 에픽의 새 심볼은 import 하지 않는다.
 * 일반 시험 실행에는 잡히지 않고 `vitest.extract.config.ts` 로만 돈다.
 *
 * 결제 아이디(`pay-test-<n>`)는 `normalizePaymentIds` 로 고른다. 시계 값은 담지 않는다.
 * `PurchaseRecord` 에는 결제 확인 칸 체크 시각 칸이 없다. 그래서 `consent_checked` 는 누를 때 확인 칸이 체크돼 있었는지를 담는다.
 */

import { cleanup, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { PaymentWindowOpener, PaymentWindowResult } from "@/components/global-launch/payment-window";
import { checkoutFlowScreenElement } from "@/components/global-launch/__tests__/sale-screens";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { installBrowserStubs, mountElement, payButtonOf, removeBrowserStubs } from "../../global-launch/support/b13-15-flow";
import { FIXTURE_SUBJECTS, GL_KEYS, OTU_KEYS, byKey, checkConsent, found, restoreEnv, stubGlobalLaunchEnv } from "../../global-launch/support/widget";
import { foldSpaces, normalizePaymentIds } from "./golden-text";
import { writeGolden } from "./golden-write";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("../../../../integration_test/acceptance/global-launch/support/switch")).globalLaunchOnConfig(await importOriginal()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../../integration_test/acceptance/open-to-unlock/support/page-env")).libDbModule,
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../../integration_test/acceptance/global-launch/support/render")).nextServerConnection,
}));

vi.setConfig({ testTimeout: 120_000 });

beforeEach(() => {
  stubGlobalLaunchEnv();
  installBrowserStubs();
});
afterEach(removeBrowserStubs);
afterEach(restoreEnv);

const PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];

interface RecordingOpener extends PaymentWindowOpener {
  calls: unknown[];
}

/** 첫 호출은 `first`, 그다음 호출은 성공으로 닫히는 결제창 대역이다. */
function openerResolving(first: PaymentWindowResult): RecordingOpener {
  const calls: unknown[] = [];
  return {
    calls,
    open: async (params) => {
      calls.push(params);
      return calls.length === 1 ? first : { kind: "paid", paymentId: "pay-test-opened" };
    },
  };
}

function textOfKey(root: ParentNode, key: string): Element {
  return found(root.querySelector(`[data-ux-key="${key}"]`), key);
}

/** 확인 칸 라벨부터 결제 버튼과 그 뒤 형제까지의 글이다. */
function payAreaText(root: ParentNode): string {
  const label = textOfKey(root, "ux.open_to_unlock.04.consent_label");
  const button = payButtonOf(root);
  const range = document.createRange();
  range.setStartBefore(label);
  range.setEndAfter(button.parentElement?.lastChild ?? button);
  return foldSpaces(range.toString());
}

interface FlowRun {
  root: HTMLElement;
  store: ReturnType<typeof createMemoryPurchaseStore>;
  opener: RecordingOpener;
  startCalls: { count: number };
}

async function mountFlow(product: PremiumProduct, first: PaymentWindowResult): Promise<FlowRun> {
  const store = createMemoryPurchaseStore([]);
  const opener = openerResolving(first);
  const startCalls = { count: 0 };
  const root = await mountElement(
    () =>
      checkoutFlowScreenElement({
        product,
        subjectId: FIXTURE_SUBJECTS[product][0],
        locale: "ko",
        renderCountry: "KR",
        store,
        opener,
        startCalls,
      }),
    "결제 화면",
  );
  return { root, store, opener, startCalls };
}

function consentChecked(root: ParentNode): boolean {
  return (textOfKey(root, OTU_KEYS.consentCheckbox) as HTMLInputElement).checked;
}

function snapshot(run: FlowRun) {
  const button = payButtonOf(run.root);
  return {
    start_calls: run.startCalls.count,
    opener_calls: run.opener.calls.length,
    store_count: run.store.all().length,
    consent_valid: consentChecked(run.root),
    pay_area_text: payAreaText(run.root),
    pay_disabled: button.disabled,
    pay_aria_busy: button.getAttribute("aria-busy"),
  };
}

/** 열린 결제창에 넘어간 인자다. 결제 아이디는 카운터 값을 지운다. */
function openerArgs(run: FlowRun): unknown {
  return JSON.parse(normalizePaymentIds(JSON.stringify(run.opener.calls)));
}

async function settleTicks(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 100));
}

describe("결제 흐름 골든", () => {
  for (const product of PRODUCTS) {
    it(`checkout-flow.${product}.ko`, async () => {
      const empty = snapshot(await mountFlow(product, { kind: "paid", paymentId: "pay-test-opened" }));
      cleanup();

      const paidRun = await mountFlow(product, { kind: "paid", paymentId: "pay-test-opened" });
      checkConsent(paidRun.root);
      const consentCheckedAtPay = consentChecked(paidRun.root);
      fireEvent.click(payButtonOf(paidRun.root));
      await waitFor(() => expect(paidRun.opener.calls).toHaveLength(1));
      await settleTicks();
      const paidRecord = found(paidRun.store.all()[0], "구매 기록");
      const paid = {
        ...snapshot(paidRun),
        opener_args: openerArgs(paidRun),
        purchase: {
          product: paidRecord.product,
          amount: paidRecord.amount,
          subject_id: paidRecord.subjectId,
          consent_checked: consentCheckedAtPay,
        },
      };
      cleanup();

      const failedRun = await mountFlow(product, { kind: "failed", code: "X" });
      checkConsent(failedRun.root);
      fireEvent.click(payButtonOf(failedRun.root));
      await waitFor(() => expect(byKey(failedRun.root, GL_KEYS["04.pay_error"])).not.toBeNull());
      await settleTicks();
      const errorNode = textOfKey(failedRun.root, GL_KEYS["04.pay_error"]);
      const failedShot = snapshot(failedRun);
      const payErrorRole = errorNode.getAttribute("role");
      fireEvent.click(payButtonOf(failedRun.root));
      await waitFor(() => expect(failedRun.opener.calls).toHaveLength(2));
      const failed = { ...failedShot, pay_error_role: payErrorRole, reopen_opener_calls: failedRun.opener.calls.length };

      writeGolden(`checkout-flow.${product}.ko.json`, { product, subject_id: FIXTURE_SUBJECTS[product][0], empty, paid, failed });
    });
  }
});
