/**
 * 결제 화면과 계약 내용 화면의 시험 진입점이다 (ADR 6절 `checkoutScreenElement`·`contractScreenElement`).
 *
 * 운영 결제 화면이 쓰는 `CheckoutForm`·`CheckoutUnavailable` 과 계약 내용 카드 `PurchaseReceipt` 를 운영과 같은 props 로 그린다.
 * 결제 폼 위에는 상품 글을 붙인다. 시험은 이 요소를 렌더해 화면 어디에도 낡은 문구가 없는지 본다.
 * route 전체를 그려야 하면 `test-support/epic-20261104/checkout.ts` 의 `checkoutPageElement` 를 쓴다.
 *
 * 시험 도움 모듈이라 운영 코드가 불러서는 안 된다.
 * 부르는 시험은 `next/navigation`(결제 폼의 `useSearchParams`)과 `@/app/actions`(결제 폼이 값으로 불러오는 서버 액션 모듈)를 대체해야 한다.
 */

import type { ComponentProps, JSX } from "react";

import { products, type Locale, type Product } from "@crossfate/narrate";

import { CheckoutUnavailable } from "@/components/global-launch/CheckoutUnavailable";
import { getSaleMessages } from "@/components/global-launch/sale-messages";
import { uxKeyGL } from "@/components/global-launch/ux-key";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import { CheckoutForm } from "@/components/premium/CheckoutForm";
import { saleLegalHref, toAppLocale, type PayFlowDeps } from "@/components/premium/sale-checkout";
import { PurchaseReceipt } from "@/components/premium/PurchaseReceipt";
import { isLocaleClosedOffer, resolveSaleOffer, saleContextFor } from "@/server/global-launch/sale-offer";
import { isEnabledLocale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import type { Purchase } from "@/lib/db";
import { receiptBusiness, receiptFields } from "@/lib/receipt";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

/** 결제 화면을 어느 상태로 그릴지 고른다. `CheckoutForm` 의 시험용 `initialPhase` 와 값이 같다. */
export type CheckoutScreenPhase = "idle" | "pending" | "failed";

export interface CheckoutScreenInput {
  product: PremiumProduct;
  subjectId: string;
  locale: string;
  /** 비우면 `idle` 이다. */
  phase?: CheckoutScreenPhase;
  /** 접속 나라 코드다. 비우면 한국(`KR`)이다. `phase` 를 넘기면 판매 제안을 만들지 않아 읽지 않는다. */
  country?: string | null;
  /** 해외 판매 스위치다. 비우면 켠 것으로 본다. `phase` 를 넘기면 읽지 않는다. */
  salesOpen?: boolean;
  /** 해외 결제 스위치(OVERSEAS_SALES)다. 비우면 켠 것으로 본다. `phase` 를 넘기면 읽지 않는다. */
  overseasSales?: boolean;
  /** 결제 시작과 결제창 대역이다. 판매 제안 흐름을 시험이 이끌 때만 넘긴다. */
  payFlowDeps?: PayFlowDeps;
  /** 구매자 정보 검증이 결제 시작을 막지 않게 하려면 false 로 그린다. 비우면 true 다. */
  live?: boolean;
}

export interface ContractScreenInput {
  product: PremiumProduct;
  subjectId: string;
  locale: string;
  /** 구매 기록의 통화와 금액(최소 단위)이다. 비우면 국내 원화 결제(상품 가격표 값)다. */
  payment?: { currency: "KRW" | "USD"; amount: number };
}

// 켜지 않은 언어는 실제 라우트가 404 로 보내는 언어라서 그리지 않고 던진다. `withI18nProvider` 와 같은 기준이다.
function enabledLocale(locale: string): Locale {
  if (!isEnabledLocale(locale)) throw new Error(`켜지 않은 언어입니다: ${locale}`);
  return locale;
}

// 서버 렌더에서는 폼을 제출할 일이 없어 이 액션은 호출되지 않는다.
const unusedAction = async () => ({});

/**
 * 상품 글과 결제 폼을 한 구획에 그리는 시험용 틀이다. 판매 제안 판정은 운영 결제 화면(`checkoutRoute`)과 같다.
 * 판매가 닫힌 언어면 아무것도 그리지 않고 판매 불가 접속이면 결제 불가 안내만 그린다.
 */
function CheckoutSection({
  locale,
  ...form
}: Omit<ComponentProps<typeof CheckoutForm>, "product"> & { locale: Locale; product: Product }) {
  const { product, sale } = form;
  const t = getMessages(locale).ui.paywall;
  if (sale !== undefined && isLocaleClosedOffer(sale)) return null;
  if (sale?.kind === "unavailable") {
    const appLocale = toAppLocale(locale);
    return (
      <section>
        <CheckoutUnavailable
          product={sale.product}
          messages={getSaleMessages(appLocale)}
          termsHref={saleLegalHref(appLocale, "terms")}
          refundHref={saleLegalHref(appLocale, "refund")}
          termsLabel={t.termsLink}
          refundLabel={t.refundLink}
        />
      </section>
    );
  }
  return (
    <section>
      <p>{product.eyebrow}</p>
      <h2 {...(sale ? { "data-ux-key": uxKeyGL("04", "product_name") } : {})}>{product.name}</h2>
      <p>{product.tagline}</p>
      <ul>
        {product.includes.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <details>
        <summary>{t.freeAlready}</summary>
        <ul>
          {product.freeAlready.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </details>
      <CheckoutForm {...form} />
    </section>
  );
}

/** 결제 화면이다. 결제 폼을 포트원 결제(`live`)와 같은 props 로 그리고 결제자 이름은 비운다. */
export async function checkoutScreenElement(input: CheckoutScreenInput): Promise<JSX.Element> {
  const locale = enabledLocale(input.locale);
  // 상태를 고른 시험(`phase`)은 이 에픽 전 마크업을 본다. 판매 제안은 상태를 고르지 않은 화면에만 단다.
  const sale =
    input.phase === undefined
      ? resolveSaleOffer(
          saleContextFor({
            country: input.country === undefined ? "KR" : input.country,
            locale: toAppLocale(locale),
            salesOpen: input.salesOpen ?? true,
            overseasSales: input.overseasSales ?? true,
          }),
          input.product,
        )
      : undefined;
  return withI18nProvider(
    locale,
    <CheckoutSection
      locale={locale}
      product={products(locale)[input.product]}
      targetId={input.subjectId}
      action={unusedAction}
      live={input.live ?? true}
      payerName=""
      initialPhase={input.phase}
      sale={sale}
      payFlowDeps={input.payFlowDeps}
    />,
  );
}

// 결제를 끝낸 구매 기록의 고정 시각이다. `receiptFields` 가 이 시각을 한국 시각으로 바꿔 계약 내용 줄에 적는다.
const PAID_AT = "2026-11-02T01:00:00.000Z";

/**
 * 계약 내용 화면이다. 결제가 끝난 구매 기록 하나로 `receiptFields` 가 만든 줄을 운영과 같이 `PurchaseReceipt` 에 넘겨 그린다.
 */
export async function contractScreenElement(input: ContractScreenInput): Promise<JSX.Element> {
  const locale = enabledLocale(input.locale);
  const product = products(locale)[input.product];
  const purchase: Purchase = {
    id: `purchase-${input.subjectId}`,
    productId: input.product,
    targetId: input.subjectId,
    transactionId: "tx-test-contract",
    paidAt: PAID_AT,
    settled: true,
    amount: input.payment?.amount ?? product.price,
    currency: input.payment?.currency ?? "KRW",
    paymentId: "pay-test-contract",
    refundedAt: null,
    consentedAt: PAID_AT,
  };
  const fields = receiptFields(purchase, product, receiptBusiness(locale), locale);
  if (fields === null) throw new Error("계약 내용 줄을 만들지 못했습니다. 구매 기록 고정값을 확인하세요.");
  return withI18nProvider(locale, <PurchaseReceipt fields={fields} t={getMessages(locale).ui.receipt} />);
}
