/**
 * 세 상품 결제 화면의 시험 진입점 스텁이다 (ADR-0006 6절 `periodCheckoutScreenElement`). TASK-4 이후 채운다.
 * 스텁은 빈 요소를 돌려준다. 채울 때는 기존 결제 화면을 이 상품으로 렌더한 요소를 돌려주고 결제 대행사를 부르지 않는다.
 * 위치 규칙은 `components/open-step/__tests__/premium-screens.tsx` 와 같다.
 */

import type { PeriodProduct } from "@/server/purchases/purchase-store";

export interface PeriodCheckoutScreenInput {
  product: PeriodProduct;
  subjectId: string;
  locale: string;
  now: Date;
  cookieHeader?: string;
}

export async function periodCheckoutScreenElement(_input: PeriodCheckoutScreenInput) {
  return <div />;
}
