// 시험 진입점이라 운영 코드가 import 하지 않는다.
//
// 사지 않은 결과의 결제 진입이 결제창을 열 때 무엇을 보내는지 본다 (ADR-0016 6절).
//
// 결과 id 를 얻은 길: (가) 렌더 트리 탐색.
//   resultPageElement(locale, resultId) 가 그린 요소 트리에서 Paywall 요소를 찾고, 그 prop 으로
//   SaleCheckoutForm.baseStart()(components/premium/SaleCheckoutForm.tsx 76~96행)와 같은 칸의 FormData 를 만든다.
//   대상 id 는 Paywall.props.targetId 에서만 얻는다. 시험 입력 resultId 는 페이지를 그리는 데만 쓰고 FormData 에 넣지 않는다.
// 모으는 FormData 칸:
//   CheckoutForm 이 SaleCheckoutForm 갈래를 타면(sale.kind === "sell" 이고 initialPhase 없음)
//     locale, productId, targetId, consent("on"), offerCurrency(sale.currency), offerAmount(String(sale.amount))
//   그 밖은 LegacyCheckoutForm 갈래로 locale, productId, targetId, consent("on")
// 결제창 요청 값에서 상품 id·대상 id 를 읽는 칸은 checkout-target.ts 가 정한다(customData, 비면 redirectUrl 경로).
//
// 시험 파일이 먼저 가려야 하는 모듈: server-only, next/headers, next/navigation, next/cache,
//   @/lib/db(저장소), @/server/purchases/purchase-store(구매 저장소).
import { isValidElement, type ComponentProps, type ReactNode } from "react";

import { Paywall } from "@/components/Paywall";
import { resultPageElement } from "@/components/result-layout/result-page-element";
import type { SupportedLocale } from "@/i18n/config";

import { readCheckoutTarget } from "./checkout-target";
import { runUnlockReportForTest } from "./locale-flows";

export interface PaidEntryCheckoutObservation {
  checkoutOpened: boolean;
  productId: string | null;
  targetId: string | null;
  error: string | null;
}

type PaywallProps = ComponentProps<typeof Paywall>;

function findPaywallProps(node: ReactNode): PaywallProps | null {
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findPaywallProps(child);
      if (found) return found;
    }
    return null;
  }
  if (!isValidElement<{ children?: ReactNode; paidSlot?: ReactNode }>(node)) return null;
  if (node.type === Paywall) return node.props as PaywallProps;
  // 결제 진입은 결과 본문(ResultBody)의 paidSlot prop 안에 넘어간다(ADR-0016 2절 유료 안내 자리).
  return findPaywallProps(node.props.children) ?? findPaywallProps(node.props.paidSlot ?? null);
}

function paywallFormData(locale: SupportedLocale, props: PaywallProps): FormData {
  const formData = new FormData();
  formData.set("locale", locale);
  formData.set("productId", props.product.id);
  formData.set("targetId", props.targetId);
  formData.set("consent", "on");
  if (props.sale?.kind === "sell" && props.initialPhase === undefined) {
    formData.set("offerCurrency", props.sale.currency);
    formData.set("offerAmount", String(props.sale.amount));
  }
  return formData;
}

export async function submitPaidCheckoutEntryForTest(input: {
  locale: SupportedLocale;
  resultId: string;
  /** 시험 파일이 `@/app/actions` 를 대체했을 때 실제 서버 액션을 넘긴다. 결제 진입이 부르는 액션과의 일치는 대체된 모듈 값으로 본다. */
  unlockReport?: (typeof import("@/app/actions"))["unlockReport"];
}): Promise<PaidEntryCheckoutObservation> {
  const paywall = findPaywallProps(await resultPageElement(input.locale, input.resultId));
  if (!paywall) {
    throw new Error(`결과 ${input.resultId} 에서 결제 진입(Paywall)을 찾지 못했습니다`);
  }
  // 판매 불가 접속이면 Paywall 이 결제 불가 안내만 그리고 결제 폼이 없다.
  if (paywall.sale?.kind === "unavailable") {
    throw new Error(`결과 ${input.resultId} 의 결제 진입이 판매 불가 안내라 결제 폼이 없습니다`);
  }
  const { unlockReport } = await import("@/app/actions");
  if (paywall.action !== unlockReport) {
    throw new Error(`결과 ${input.resultId} 의 결제 진입이 운영 unlockReport 를 부르지 않습니다`);
  }

  const { result } = await runUnlockReportForTest({
    formData: paywallFormData(input.locale, paywall),
    prepare: "window",
    unlockReport: input.unlockReport,
  });
  const target = result.checkout ? readCheckoutTarget(result.checkout) : { productId: null, targetId: null };
  return {
    checkoutOpened: result.checkout !== undefined,
    productId: target.productId,
    targetId: target.targetId,
    error: result.error ?? null,
  };
}
