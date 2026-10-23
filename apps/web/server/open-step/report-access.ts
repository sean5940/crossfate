/**
 * 리포트를 볼 수 있는지 판정하는 포트다 (ADR-0001 6절 `ReportAccess`).
 *
 * 기존 결과·궁합 페이지의 접근 규칙을 따른다. 그 리포트의 대상(결과이거나 궁합과 두 결과)이 저장소에 있으면 true 다.
 * 쿠키·소유자·구매 여부는 보지 않는다. 구매 여부는 `PurchaseStore` 쪽이 404·409 로 나눠 답한다.
 */

import { getMatch, getReading } from "@/lib/store";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

export interface ReportAccess {
  canView(product: PremiumProduct, subjectId: string, request: Request): Promise<boolean>;
}

export function getReportAccess(): ReportAccess {
  return {
    canView: async (product, subjectId) => {
      if (product === "luck-deep") return (await getReading(subjectId)) !== null;

      const match = await getMatch(subjectId);
      if (!match) return false;
      const [a, b] = await Promise.all([getReading(match.a), getReading(match.b)]);
      return a !== null && b !== null;
    },
  };
}
