/**
 * 리포트를 볼 수 있는지 판정하는 포트다 (ADR-0001 6절 `ReportAccess`).
 *
 * 지금은 스텁이다. 실수로 연결돼도 본문이 열리지 않도록 `canView` 는 늘 false 를 돌려준다.
 * 구현 task 는 기존 페이지 접근 규칙을 따른다. 그 리포트의 대상(결과이거나 궁합과 두 결과)이 저장소에 있으면 true 다.
 * 쿠키·소유자·구매 여부는 보지 않는다. 구매 여부는 `PurchaseStore` 쪽이 404·409 로 나눠 답한다.
 */

import type { PremiumProduct } from "@/server/purchases/purchase-store";

export interface ReportAccess {
  canView(product: PremiumProduct, subjectId: string, request: Request): Promise<boolean>;
}

export function getReportAccess(): ReportAccess {
  return {
    canView: async () => false,
  };
}
