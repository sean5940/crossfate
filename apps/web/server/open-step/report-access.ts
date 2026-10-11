/**
 * 리포트 본문을 볼 수 있는 사람을 판정하는 포트.
 *
 * 열어보기 요청의 접근 판정은 기존에 그 리포트 본문을 볼 수 있던 사람과 같게 둔다.
 * 지금 결과·궁합 페이지의 규칙은 대상이 있고 환불하지 않은 구매 행이 있으면 링크를
 * 가진 누구나 본문을 본다는 것이다. 소유 쿠키도 로그인도 보지 않고 `request` 는 아직
 * 판정에 쓰이지 않는다. 이 규칙을 그대로 둘지는 상류가 정한다.
 *
 * 이 파일은 스텁이다. `canView` 는 항상 false 를 돌려준다. 구현이 채워지기 전에
 * 페이지에 걸면 본문이 열리지 않는다.
 */

import type { PremiumProduct } from "@/server/purchases/purchase-store";

export interface ReportAccess {
  canView(product: PremiumProduct, subjectId: string, request: Request): Promise<boolean>;
}

export function getReportAccess(): ReportAccess {
  return { canView: async () => false };
}
