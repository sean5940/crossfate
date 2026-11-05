// 시험 진입점이라 운영 코드가 import 하지 않는다.
//
// 결과 페이지의 luck-deep 진입(시기 블록 아래 또는 유료 안내 자리)을 따라가 결제가 무엇을 여는지 본다(ADR-0027 6절).
// 구현 전 스텁이다. 관찰 꼴은 paid-entry-flow.ts 의 PaidEntryCheckoutObservation 과 칸이 하나씩 맞는다.
import type { Locale as AppLocale } from "@crossfate/narrate";

export interface CheckoutScreenObservation {
  opened: boolean;
  product: string | null;
  subjectId: string | null;
}

export async function followLuckDeepEntryForTest(input: {
  locale: AppLocale;
  resultId: string;
  entry: "timing" | "paid_slot";
}): Promise<CheckoutScreenObservation> {
  void input;
  return { opened: false, product: null, subjectId: null };
}
