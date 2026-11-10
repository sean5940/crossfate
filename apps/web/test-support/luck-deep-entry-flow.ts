// 시험 진입점이라 운영 코드가 import 하지 않는다.
//
// 결과 페이지의 luck-deep 진입을 그 렌더의 판매 자리 앵커 주소와 견주고 앵커를 따라가 결제가 무엇을 여는지 본다(ADR-0027 6절).
// 구현 전 스텁이다(TASK-21 이 채운다). 스텁 값은 새 판 인수 시험이 assertion 으로 실패하게 하는 값이다.
import type { Locale as AppLocale } from "@crossfate/narrate";

import type { LuckDeepCheckoutAnchor, LuckDeepSaleSpot } from "@/components/result-layout/luck-deep-checkout-href";
import type { PaidEntryCheckoutObservation } from "@/test-support/paid-entry-flow";

/**
 * 앞 판 관측 꼴이다. 지금 인수 시험(TC-018·028·029 앞 판)이 읽어서 남겼다.
 * TASK-20 이 시험을 새 꼴로 고친 뒤 TASK-21 이 지운다.
 */
export interface CheckoutScreenObservation {
  opened: boolean;
  product: string | null;
  subjectId: string | null;
}

export interface LuckDeepEntryObservation {
  /** `[data-ux-key="ux.e2_e3_54_23.01.luck_deep_entry"]` 수. */
  entryCount: number;
  /** 진입 a 의 href. */
  entryHref: string | null;
  /** 그 렌더가 그린 luck-deep 판매 자리. 없으면 null. */
  saleSpot: LuckDeepSaleSpot | null;
  /** 그 렌더의 판매 자리 앵커 주소(같은 입력의 luckDeepCheckoutHref 값). saleSpot 이 null 이면 null. */
  saleSpotHref: string | null;
  /** 같은 페이지 유료 안내 자리 구매 버튼 a 의 href. 구매 버튼이 없으면 null. */
  buyButtonHref: string | null;
  /** 진입 글 안의 금액 글(`{price}` 자리). 진입이 없거나 틀에 `{price}` 가 없으면(en) null. */
  entryPriceLabel: string | null;
  /** 같은 접속 문맥(locale·country·salesOpen)의 결제 화면 가격 칸이 보이는 금액 글. 판매 제안이 sell 이 아니면 null. */
  salePriceLabel: string | null;
  /** 진입 안이나 진입 자체에 form·input[type=hidden]·button[type=submit] 이 있는가. */
  entryHasForm: boolean;
  /** entryHref 가 가리키는 자리. */
  anchor: LuckDeepCheckoutAnchor | null;
  /** 같은 페이지 앵커면 그 앵커 id 가 같은 렌더 안에 있는가. 다른 페이지 주소면 null. */
  targetFound: boolean | null;
  /** anchor 가 checkout_section 이면 결제 진입 결과, 아니면 null. */
  checkout: PaidEntryCheckoutObservation | null;
  /** 앞 판 칸. TASK-21 이 지운다. */
  opened?: CheckoutScreenObservation["opened"];
  /** 앞 판 칸. TASK-21 이 지운다. */
  product?: CheckoutScreenObservation["product"];
  /** 앞 판 칸. TASK-21 이 지운다. */
  subjectId?: CheckoutScreenObservation["subjectId"];
}

export async function followLuckDeepEntryForTest(input: {
  locale: AppLocale;
  resultId: string;
  country?: string | null;
  salesOpen?: boolean;
  /** 앞 판 입력. TASK-21 이 지운다. */
  entry?: "timing" | "paid_slot";
}): Promise<LuckDeepEntryObservation> {
  void input;
  return {
    entryCount: 0,
    entryHref: null,
    saleSpot: null,
    saleSpotHref: null,
    buyButtonHref: null,
    entryPriceLabel: null,
    salePriceLabel: null,
    entryHasForm: false,
    anchor: null,
    targetFound: null,
    checkout: null,
  };
}
