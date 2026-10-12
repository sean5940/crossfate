/**
 * 앱 코드가 리포트 내용을 받는 유일한 모듈이다 (ADR-0001 6절 `loadReportOutline` 외).
 *
 * 지금은 스텁이다. 빈 제목과 빈 목록만 돌려준다.
 * 구현이 들어오면 `loadReportOutline` 은 제목과 섹션 제목만 남기고 본문은 이 함수 밖으로 내보내지 않는다.
 * `report-view.ts`·`open-report.ts` 가 이 모듈의 export 를 부르므로 시험이 호출 수를 셀 수 있다.
 */

/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이다. 구현 task 가 인자를 쓰면 이 줄을 지운다 */

import "server-only";

import type { PremiumProduct } from "@/server/purchases/purchase-store";

import type { ReportSection } from "./report-content-source";

export type { ReportSection, ReportContent, ReportContentSource } from "./report-content-source";

export function loadReportOutline(product: PremiumProduct, subjectId: string): Promise<{ title: string; toc: string[] }> {
  return Promise.resolve({ title: "", toc: [] });
}

export function loadReportSectionTitles(product: PremiumProduct, subjectId: string): Promise<string[]> {
  return Promise.resolve([]);
}

export function loadReportSections(product: PremiumProduct, subjectId: string): Promise<ReportSection[]> {
  return Promise.resolve([]);
}
