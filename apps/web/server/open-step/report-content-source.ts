import "server-only";

/**
 * 리포트 내용의 원천 포트.
 *
 * 테스트가 모듈을 통째로 대체하는 지점이다. 앱 코드는 이 모듈을 직접 부르지 않고
 * `report-content.ts` 만 import 해서 `getReportContentSource()` 를 부른다. 호출하는
 * 쪽과 대체되는 쪽이 다른 모듈이라야 모듈 대체가 페이지와 공유 이미지 렌더까지 닿는다.
 *
 * `server-only` 모듈이라 클라이언트 번들에서 import 하면 `next build` 가 깨진다.
 *
 * 이 파일은 스텁이다. `getReportContentSource()` 는 항상 리포트가 없다(null)고 답한다.
 */

import type { PremiumProduct } from "@/server/purchases/purchase-store";

export interface ReportSection {
  title: string;
  body: string;
}

export interface ReportContent {
  title: string;
  sections: ReportSection[];
}

export interface ReportContentSource {
  /** 기존 리포트 생성에 붙인다. 리포트가 없으면 null 이다. */
  report(product: PremiumProduct, subjectId: string): Promise<ReportContent | null>;
}

export function getReportContentSource(): ReportContentSource {
  return { report: async () => null };
}
