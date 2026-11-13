// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
// 부르는 시험이 server-only·next/headers·next/cache 와 `@/lib/db`(fixtures.ts 의 대역 값)를 vi.mock 으로 바꾼다.
import { createElement, type JSX } from "react";
import { vi } from "vitest";

import { checkoutPageContent } from "@/components/checkout/checkout-page";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import type { AppLocale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { encodeCustomData } from "@/lib/payment/verify";
import * as purchase from "@/lib/purchase";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { unlockReportFormForTest } from "../locale-flows";

/** 바꾸기 전 커밋에서 뽑은 상품별 결제 대행 요청 매개변수(JSON)다. 파일은 기준값을 뽑는 task 가 만든다. */
export const CHECKOUT_REQUEST_BASELINE_PATH = "test/acceptance/epic-20261104/__golden__/checkout-request.json";

/**
 * 결제 화면 route 의 본문을 그린다. route 와 같은 `checkoutPageContent` 를 같은 `<main>` 틀로 감싼다.
 * 레이아웃(머리·바닥)은 감싸지 않는다. 바닥의 환불 정책 링크가 결제 덩어리 안 링크와 섞이지 않게 하려는 것이다(impl 판정 5).
 * `phase` 를 넘기면 판매 제안 없이 대기·실패 표시를 처음부터 띄우는 옛 폼을 그린다(impl A4).
 */
export async function checkoutPageElement(input: {
  product: PremiumProduct;
  subjectId: string;
  locale: AppLocale;
  now?: Date;
  phase?: "idle" | "pending" | "failed";
}): Promise<JSX.Element> {
  const content = await checkoutPageContent({
    product: input.product,
    id: input.subjectId,
    locale: input.locale,
    now: input.now ?? new Date(),
    phase: input.phase,
  });
  return withI18nProvider(
    input.locale,
    createElement("main", { className: "mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20" }, content),
  );
}

export interface GuideEntryObservation {
  href: string;
  opensScreen: { product: PremiumProduct; subjectId: string } | null;
  gatewayRequests: number;
}

/** 스텁이라 빈 주소와 0 을 낸다. */
export async function observeGuideEntryForTest(input: {
  screen: "result" | "match";
  entry: "guide" | "sticky";
  locale: AppLocale;
  subjectId: string;
}): Promise<GuideEntryObservation> {
  void input;
  return { href: "", opensScreen: null, gatewayRequests: 0 };
}

export interface CheckoutSubmitObservation {
  gatewayRequests: readonly Record<string, unknown>[];
  shown: "consent_required" | "failed" | "opened";
}

/**
 * 운영 결제 시작 폼과 같은 칸으로 운영 unlockReport 를 한 번 부른다. consentChecked 가 거짓이면 동의 칸을 뺀다.
 * 결제 대행 대역은 gateway 가 'ok' 면 결제창 요청 값을, 'fail' 이면 준비 실패를 돌려준다.
 * gatewayRequests 는 unlockReport 가 브라우저에 돌려준 결제창 요청 값이다.
 */
export async function submitCheckoutForTest(input: {
  product: PremiumProduct;
  subjectId: string;
  locale: AppLocale;
  consentChecked: boolean;
  gateway: "ok" | "fail";
}): Promise<CheckoutSubmitObservation> {
  const { unlockReport } = await import("@/app/actions");
  const formData = unlockReportFormForTest({ product: input.product, subjectId: input.subjectId, locale: input.locale });
  if (!input.consentChecked) formData.delete("consent");

  const adapterSpy = vi.spyOn(purchase, "paymentAdapter").mockImplementation(
    () =>
      ({
        live: false,
        notice: "devNotice",
        prepare: async ({ productId, targetId, orderName, amount }) =>
          input.gateway === "fail"
            ? { ok: false }
            : {
                ok: true,
                mode: "window",
                checkout: {
                  storeId: "store-test",
                  channelKey: "channel-test",
                  paymentId: "payment-test-1",
                  orderName,
                  totalAmount: amount,
                  customData: encodeCustomData(productId, targetId),
                },
              },
        confirm: async () => ({ ok: false, retryable: false }),
      }) as ReturnType<typeof purchase.paymentAdapter>,
  );

  try {
    const result = await unlockReport({}, formData);
    if (result.checkout) return { gatewayRequests: [{ ...result.checkout }], shown: "opened" };
    const needConsent = result.error === getMessages(input.locale).ui.errors.needConsent;
    return { gatewayRequests: [], shown: needConsent ? "consent_required" : "failed" };
  } finally {
    adapterSpy.mockRestore();
  }
}
