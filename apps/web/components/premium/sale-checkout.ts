import { localePath, type CopyLocale } from "@/i18n/config";
import { legalHref } from "@/i18n/legal/editions";

import type { CheckoutStartOutcome } from "../global-launch/checkout-start-outcome";
import type { PaymentWindowOpener } from "../global-launch/payment-window";

/** 시험이 결제 시작과 결제창을 대신 꽂는 자리다. 운영 화면은 넘기지 않는다. */
export interface PayFlowDeps {
  start: () => Promise<CheckoutStartOutcome>;
  opener?: PaymentWindowOpener;
}

/** 판매 제안이 정해지는 언어는 ko·en 둘뿐이다. 그 밖의 언어는 ko 로 읽는다. */
export function toAppLocale(locale: string): CopyLocale {
  return locale === "en" ? "en" : "ko";
}

/** 약관·환불 링크 주소. en 은 공통 영어 판, 그 밖은 이 에픽 전 주소를 그대로 쓴다. */
export function saleLegalHref(locale: CopyLocale, slug: "terms" | "refund"): string {
  return locale === "en" ? legalHref("en", slug) : localePath(locale, `/legal/${slug}`);
}

interface DomesticOpenerInput {
  locale: string;
  productId: string;
  targetId: string;
  /** 구매자 정보 칸을 그리는 화면만 넘긴다. */
  customer?: { fullName: string; phoneNumber?: string; email: string };
}

/**
 * 해외 판매(엑심베이) 결제창 요청에 구매자 이름·이메일을 싣는다. 엑심베이는 둘이 없으면 결제창을 열지 않는다.
 * 서버가 만든 결제창 값에는 구매자 칸이 없고 브라우저만 이 값을 안다. 구매자 칸을 그리지 않는 화면은 `customer` 를 넘기지 않는다.
 */
export function withOverseasCustomer(
  baseOpener: PaymentWindowOpener,
  customer: { fullName: string; email: string } | undefined,
): PaymentWindowOpener {
  if (!customer) return baseOpener;
  return { open: (params) => baseOpener.open({ ...params, customer: { fullName: customer.fullName, email: customer.email } }) };
}

/** 국내 채널 결제창 요청에 이 에픽 전 결제창 값을 채운다. 서버가 칸을 채워 보냈으면 그 값이 그대로 간다. */
export function withDomesticDefaults(baseOpener: PaymentWindowOpener, input: DomesticOpenerInput): PaymentWindowOpener {
  const { locale, productId, targetId, customer } = input;
  return {
    open: (params) =>
      baseOpener.open({
        ...params,
        currency: params.currency ?? "KRW",
        payMethod: params.payMethod ?? "CARD",
        redirectUrl: params.redirectUrl ?? `/api/payment/return/${locale}/${productId}/${encodeURIComponent(targetId)}`,
        ...(customer ? { customer } : {}),
      }),
  };
}
