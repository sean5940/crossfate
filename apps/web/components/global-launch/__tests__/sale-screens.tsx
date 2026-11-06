// 결과·궁합·초대 엘리먼트와 안내 자리 연결은 채웠다. 결제 화면(TASK-10)은 남았다. 시그니처는 ADR-0012 6절 그대로.
/**
 * 판매 화면과 결제 시작의 시험 진입점이다 (ADR-0012 6절).
 *
 * 운영 결과·궁합·초대 페이지와 결제 화면을 운영 route 가 지금 렌더하는 컴포넌트 그대로 그려서 돌려준다.
 * 페이지가 읽는 `SaleContext` 는 `country`·`locale`·`salesOpen` 입력으로 만들어 끼운다.
 *
 * 시험 도움 모듈이라 운영 코드가 불러서는 안 된다.
 * 부르는 시험은 `next/headers`·`next/navigation`(페이지와 결제 폼이 쓴다)과
 * `@/app/actions`(결제 폼이 값으로 불러오는 서버 액션 모듈)를 `vi.mock` 으로 대체해야 렌더된다.
 */

import type { JSX } from "react";
import { vi } from "vitest";

import RootLayout from "@/app/[locale]/layout";
import InvitePage from "@/app/[locale]/invite/[id]/page";
import MatchPage from "@/app/[locale]/match/[id]/page";
import ResultPage from "@/app/[locale]/result/[id]/page";
import { checkoutStartOutcomeOfResult } from "@/components/global-launch/checkout-start-outcome";
import type { PaymentWindowOpener } from "@/components/global-launch/payment-window";
import { checkoutScreenElement } from "@/components/open-step/__tests__/premium-screens";
import type { AppLocale } from "@/i18n/config";
import { saleContextFor, type SaleContext } from "@/server/global-launch/sale-offer";
import { startCheckout } from "@/server/global-launch/start-checkout";
import type { StartCheckoutResult } from "@/server/global-launch/start-checkout";
import { TEST_PORTONE_CONFIG } from "@/server/payment/portone-config";
import type { PremiumProduct, PurchaseStore } from "@/server/purchases/purchase-store";

export interface SaleScreenInput {
  locale: AppLocale;
  country: string | null;
  salesOpen?: boolean;
  /** 해외 결제 스위치(OVERSEAS_SALES)다. 비우면 켠 것으로 본다. */
  overseasSales?: boolean;
  store?: PurchaseStore;
}

// 루트 레이아웃(<html lang>)까지 감싼다.
async function inRootLayout(locale: AppLocale, page: JSX.Element): Promise<JSX.Element> {
  return RootLayout({ children: page, params: Promise.resolve({ locale }) });
}

// 페이지가 요청 헤더 대신 읽는 SaleContext 를 시험 입력으로 바꿔 끼운다.
// vi.mock 은 이 파일 맨 위로 올라가 페이지 import 보다 먼저 등록된다.
const currentSale = vi.hoisted(() => ({ ctx: null as SaleContext | null }));

vi.mock("@/server/global-launch/access-country-source", () => ({
  getSaleContext: async () => {
    if (currentSale.ctx === null) throw new Error("sale-screens: 시험 진입점을 거치지 않고 getSaleContext 를 불렀다");
    return currentSale.ctx;
  },
  getAccessCountry: async () => currentSale.ctx?.country ?? null,
}));

// 켜진 언어는 localePageElement 처럼 직접 켠다. ENABLED_LOCALES 에 en 이 없으면 en 이 꺼진 언어라 페이지가 404 를 던진다. 각 시험 파일의 afterEach 가 되돌린다.
// store 는 페이지가 읽지 않는다(구매 기록은 페이지 환경 대체가 정한다).
function applySaleInput(input: SaleScreenInput): void {
  void input.store;
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  if (input.salesOpen !== false) vi.stubEnv("GLOBAL_LAUNCH", "on");
  currentSale.ctx = saleContextFor({
    country: input.country,
    locale: input.locale,
    salesOpen: input.salesOpen ?? true,
    overseasSales: input.overseasSales ?? true,
  });
}

export async function resultPageElement(input: SaleScreenInput & { id: string }): Promise<JSX.Element> {
  applySaleInput(input);
  const locale = input.locale;
  return inRootLayout(input.locale, await ResultPage({ params: Promise.resolve({ locale, id: input.id }) }));
}

export async function matchPageElement(input: SaleScreenInput & { id: string }): Promise<JSX.Element> {
  applySaleInput(input);
  const locale = input.locale;
  return inRootLayout(input.locale, await MatchPage({ params: Promise.resolve({ locale, id: input.id }) }));
}

export async function invitePageElement(input: SaleScreenInput & { id: string }): Promise<JSX.Element> {
  applySaleInput(input);
  const locale = input.locale;
  return inRootLayout(input.locale, await InvitePage({ params: Promise.resolve({ locale, id: input.id }) }));
}

let paymentSeq = 0;

export function startCheckoutForTest(
  input: {
    product: PremiumProduct;
    subjectId: string;
    locale: AppLocale;
    country: string | null;
    salesOpen?: boolean;
    overseasSales?: boolean;
  },
  store: PurchaseStore,
): Promise<StartCheckoutResult> {
  const ctx = saleContextFor({
    country: input.country,
    locale: input.locale,
    salesOpen: input.salesOpen ?? true,
    overseasSales: input.overseasSales ?? true,
  });
  return startCheckout({ product: input.product, subjectId: input.subjectId, locale: input.locale }, ctx, {
    store,
    config: TEST_PORTONE_CONFIG,
    newPaymentId: () => `pay-test-${++paymentSeq}`,
  });
}

export function payButtonCount(root: ParentNode): number {
  return (
    root.querySelectorAll('[data-ux-key="ux.open_to_unlock.04.pay_button"]').length +
    root.querySelectorAll('[data-ux-key$=".buy_button"]').length
  );
}

export interface CheckoutFlowScreenInput {
  product: PremiumProduct;
  subjectId: string;
  locale: AppLocale;
  renderCountry: string | null;
  startCountry?: string | null;
  store: PurchaseStore;
  opener: PaymentWindowOpener;
  startCalls?: { count: number };
  salesOpen?: boolean;
  overseasSales?: boolean;
}

export function checkoutFlowScreenElement(input: CheckoutFlowScreenInput): Promise<JSX.Element> {
  // 결제 시작은 접속 나라를 다시 판정하므로 그릴 때의 나라(renderCountry)와 달라도 서버 판정(startCountry)이 이긴다.
  const start = async () => {
    if (input.startCalls) input.startCalls.count += 1;
    const result = await startCheckoutForTest(
      {
        product: input.product,
        subjectId: input.subjectId,
        locale: input.locale,
        country: input.startCountry === undefined ? input.renderCountry : input.startCountry,
        salesOpen: input.salesOpen,
        overseasSales: input.overseasSales,
      },
      input.store,
    );
    return checkoutStartOutcomeOfResult(result);
  };
  return checkoutScreenElement({
    product: input.product,
    subjectId: input.subjectId,
    locale: input.locale,
    country: input.renderCountry,
    salesOpen: input.salesOpen,
    overseasSales: input.overseasSales,
    live: false,
    payFlowDeps: { start, opener: input.opener },
  });
}
