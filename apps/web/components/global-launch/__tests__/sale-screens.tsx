// 결과·궁합·초대 엘리먼트와 안내 자리 연결은 채웠다. 결제 화면(TASK-10)은 남았다. 시그니처는 ADR-0012 6절 그대로.
/**
 * 판매 화면과 결제 시작의 시험 진입점이다 (ADR-0012 6절).
 *
 * 운영 결과·궁합·초대 페이지와 결제 화면을 운영 route 가 지금 렌더하는 컴포넌트 그대로 그려서 돌려준다.
 * 페이지가 읽는 `SaleContext` 는 `country`·`locale`·`globalLaunch` 입력으로 만들어 끼운다.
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
import { DEFAULT_LOCALE, type AppLocale } from "@/i18n/config";
import { saleContextFor, type SaleContext } from "@/server/global-launch/sale-offer";
import { startCheckout } from "@/server/global-launch/start-checkout";
import type { StartCheckoutResult } from "@/server/global-launch/start-checkout";
import { TEST_PORTONE_CONFIG } from "@/server/payment/portone-config";
import type { PremiumProduct, PurchaseStore } from "@/server/purchases/purchase-store";

export interface SaleScreenInput {
  locale: AppLocale;
  country: string | null;
  globalLaunch?: boolean;
  /** 해외 결제 스위치(OVERSEAS_SALES)다. 비우면 켠 것으로 본다. */
  overseasSales?: boolean;
  /**
   * 그 언어 판의 유료 판매가 열렸는가(ADR-0012 `locale_closed`). 비우면 지금 동작 그대로다.
   * 거짓이면 페이지는 켜진 언어로 그리되(404 를 던지지 않는다) 판매 문맥의 `globalLaunch` 를 꺼
   * `isPaidSaleOpen(ctx.locale, ctx.globalLaunch)` 가 거짓인 문맥을 끼운다. 유료 안내 자리가 없다.
   * 한국어 판은 늘 판매가 열려 있어 거짓을 넘기면 던진다.
   * 참은 비운 것과 같다. `globalLaunch` 값을 그대로 쓰고 스위치를 켜지 않는다.
   * 언어 스위치는 켜고 판매만 닫은 조합은 운영에서 나오지 않는다(운영은 한 스위치가 영어 화면과 판매를 함께 연다).
   */
  salesOpen?: boolean;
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

// 스위치는 localePageElement 처럼 직접 켠다. 꺼 두면 en 이 꺼진 언어라 페이지가 404 를 던진다. 각 시험 파일의 afterEach 가 되돌린다.
// store 는 페이지가 읽지 않는다(구매 기록은 페이지 환경 대체가 정한다).
function applySaleInput(input: SaleScreenInput): void {
  void input.store;
  if (input.globalLaunch !== false) vi.stubEnv("GLOBAL_LAUNCH", "on");
  currentSale.ctx = saleContextOfInput(input);
}

/**
 * 시험 입력으로 페이지가 읽을 판매 문맥을 만든다. 페이지 진입점이 끼우는 문맥과 같다.
 * `salesOpen: false` 는 언어 스위치(환경값)는 그대로 두고 문맥의 `globalLaunch` 만 꺼서 판매가 닫힌 언어 판을 만든다.
 */
export function saleContextOfInput(input: SaleScreenInput): SaleContext {
  if (input.salesOpen === false && input.locale === DEFAULT_LOCALE) {
    throw new Error("sale-screens: 한국어 판은 늘 판매가 열려 있어 salesOpen: false 로 그릴 수 없다");
  }
  return saleContextFor({
    country: input.country,
    locale: input.locale,
    globalLaunch: input.salesOpen === false ? false : (input.globalLaunch ?? true),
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
    globalLaunch?: boolean;
    overseasSales?: boolean;
  },
  store: PurchaseStore,
): Promise<StartCheckoutResult> {
  const ctx = saleContextFor({
    country: input.country,
    locale: input.locale,
    globalLaunch: input.globalLaunch ?? true,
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
  globalLaunch?: boolean;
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
        globalLaunch: input.globalLaunch,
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
    globalLaunch: input.globalLaunch,
    overseasSales: input.overseasSales,
    live: false,
    payFlowDeps: { start, opener: input.opener },
  });
}
