/**
 * 리포트 내용 포트다 (ADR-0001 6절 `ReportContentSource`). 시험이 이 모듈을 대역으로 바꾸는 지점이다.
 *
 * 지금은 스텁이다. `report` 는 리포트가 없다는 뜻의 null 만 돌려준다.
 * 기존 리포트 생성에 붙이는 일은 구현 task 가 한다.
 * 앱 코드는 이 모듈을 직접 부르지 않고 `report-content.ts` 만 import 한다.
 * 시험은 `vi.mock` 으로 이 모듈을 바꿔 픽스처 리포트를 낸다.
 */

import "server-only";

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
  /** 리포트가 없으면 null 이다. */
  report(product: PremiumProduct, subjectId: string): Promise<ReportContent | null>;
}

export function getReportContentSource(): ReportContentSource {
  return {
    report: async () => null,
  };
}
