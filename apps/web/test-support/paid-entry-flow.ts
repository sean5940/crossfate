// 시험 진입점이라 운영 코드가 import 하지 않는다.
//
// 사지 않은 결과의 결제 진입이 결제창을 열 때 무엇을 보내는지 본다 (ADR-0016 6절).
//
// 결과 id 를 얻은 길: (가) 렌더 트리 탐색.
//   결과 화면의 결제 구획은 안내 카드와 결제 화면(`/result/<id>/checkout`)으로 옮겨 갔다(ADR-0029).
//   그래서 결제 화면 본문 checkoutPageContent({ product: "luck-deep", id: resultId, locale }) 가 그린 요소 트리에서
//   CheckoutForm 요소를 찾고, 그 prop 으로 SaleCheckoutForm.baseStart()(components/premium/SaleCheckoutForm.tsx 76~96행)와
//   같은 칸의 FormData 를 만든다.
//   대상 id 는 CheckoutForm.props.targetId 에서만 얻는다. 시험 입력 resultId 는 결제 화면을 그리는 데만 쓰고 FormData 에 넣지 않는다.
// 모으는 FormData 칸:
//   CheckoutForm 이 SaleCheckoutForm 갈래를 타면(sale.kind === "sell" 이고 initialPhase 없음)
//     locale, productId, targetId, consent("on"), offerCurrency(sale.currency), offerAmount(String(sale.amount))
//   그 밖은 LegacyCheckoutForm 갈래로 locale, productId, targetId, consent("on")
// 결제창 요청 값에서 상품 id·대상 id 를 읽는 칸은 checkout-target.ts 가 정한다(customData, 비면 redirectUrl 경로).
//
// 시험 파일이 먼저 가려야 하는 모듈: server-only, next/headers, next/navigation, next/cache,
//   @/lib/db(저장소), @/server/purchases/purchase-store(구매 저장소).
import { isValidElement, type ComponentProps, type ReactNode } from "react";

import { checkoutPageContent } from "@/components/checkout/checkout-page";
import { CheckoutForm } from "@/components/premium/CheckoutForm";
import type { SupportedLocale } from "@/i18n/config";

import { readCheckoutTarget } from "./checkout-target";
import { runUnlockReportForTest } from "./locale-flows";

export interface PaidEntryCheckoutObservation {
  checkoutOpened: boolean;
  productId: string | null;
  targetId: string | null;
  error: string | null;
}

type CheckoutFormProps = ComponentProps<typeof CheckoutForm>;

function findCheckoutFormProps(node: ReactNode): CheckoutFormProps | null {
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findCheckoutFormProps(child);
      if (found) return found;
    }
    return null;
  }
  if (!isValidElement<{ children?: ReactNode }>(node)) return null;
  if (node.type === CheckoutForm) return node.props as CheckoutFormProps;
  // 결제 폼은 결제 화면 덩어리(CheckoutScreen)의 자식으로 넘어간다.
  return findCheckoutFormProps(node.props.children);
}

function checkoutFormData(locale: SupportedLocale, props: CheckoutFormProps): FormData {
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
  // 결제 화면은 ko·en 만 그린다. 다른 언어 판은 판매하지 않아 결제 화면이 없다.
  const locale = input.locale;
  if (locale !== "ko" && locale !== "en") {
    throw new Error(`결과 ${input.resultId} 의 결제 화면은 ko·en 만 그립니다(${locale})`);
  }
  // 이미 산 결과는 결제 화면이 결과 화면으로 되돌려 보내 던지고 판매 불가 접속은 결제 불가 안내만 그려 결제 폼이 없다.
  let content: ReactNode;
  try {
    content = await checkoutPageContent({ product: "luck-deep", id: input.resultId, locale, now: new Date() });
  } catch (error) {
    throw new Error(`결과 ${input.resultId} 의 결제 화면을 열지 못했습니다: ${error instanceof Error ? error.message : String(error)}`);
  }
  const checkoutForm = findCheckoutFormProps(content);
  if (!checkoutForm) {
    throw new Error(`결과 ${input.resultId} 의 결제 화면에서 결제 폼(CheckoutForm)을 찾지 못했습니다`);
  }
  const { unlockReport } = await import("@/app/actions");
  if (checkoutForm.action !== unlockReport) {
    throw new Error(`결과 ${input.resultId} 의 결제 진입이 운영 unlockReport 를 부르지 않습니다`);
  }

  const { result } = await runUnlockReportForTest({
    formData: checkoutFormData(input.locale, checkoutForm),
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
