/**
 * 세 상품 결제 화면의 시험 진입점이다 (ADR-0006 6절 `periodCheckoutScreenElement`).
 * 결제 화면 route 가 그리는 `PeriodCheckoutSection` 을 구매자 정보 칸 없이(`live=false`) 그려서 돌려주고 결제 대행사를 부르지 않는다.
 * 위치 규칙은 `components/open-step/__tests__/premium-screens.tsx` 와 같다.
 *
 * 시험 도움 모듈이라 운영 코드가 불러서는 안 된다.
 * 부르는 시험은 `next/navigation`(결제 폼의 `useSearchParams`)과 `@/app/actions`(결제 폼이 값으로 불러오는 서버 액션 모듈)를 대체해야 한다.
 */

import { PeriodCheckoutSection } from "@/components/fortune-calendar/PeriodCheckoutSection";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import type { PeriodProduct } from "@/server/purchases/purchase-store";

export interface PeriodCheckoutScreenInput {
  product: PeriodProduct;
  subjectId: string;
  locale: string;
  now: Date;
  cookieHeader?: string;
}

// 서버 렌더에서는 폼을 제출할 일이 없어 이 액션은 호출되지 않는다.
const unusedAction = async () => ({});

export async function periodCheckoutScreenElement(input: PeriodCheckoutScreenInput) {
  return withI18nProvider(
    input.locale,
    <PeriodCheckoutSection
      product={input.product}
      subjectId={input.subjectId}
      locale={input.locale}
      now={input.now}
      live={false}
      action={unusedAction}
    />,
  );
}
