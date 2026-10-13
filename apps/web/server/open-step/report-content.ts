/**
 * 앱 코드가 리포트 내용을 받는 유일한 모듈이다 (ADR-0001 6절 `loadReportOutline` 외).
 *
 * `loadReportOutline` 과 `loadReportSectionTitles` 는 제목과 섹션 제목만 돌려주고 본문은 이 함수 밖으로 내보내지 않는다.
 * 본문은 `loadReportSections` 만 돌려준다.
 * `report-view.ts`·`open-report.ts` 가 이 모듈의 export 를 부르므로 시험이 호출 수를 셀 수 있다.
 * 제목 읽기는 본문 읽기를 거치지 않는다. 호출 수 감시가 목차 읽기를 본문 읽기로 세지 않게 하려는 것이다.
 */

import "server-only";

import type { PremiumProduct } from "@/server/purchases/purchase-store";

import type { MatchPaidItems } from "./match-paid-items-source";
import { getReportContentSource } from "./report-content-source";
import type { ReportContent, ReportSection } from "./report-content-source";

export type { ReportSection, ReportContent, ReportContentSource } from "./report-content-source";
export type { MatchCard, MatchPaidItems } from "./match-paid-items-source";

/** 원천에 그 리포트가 없을 때 던진다. 결과나 궁합이 없거나 성별이 없어 리포트를 못 만드는 경우다. */
export class ReportUnavailableError extends Error {
  readonly product: PremiumProduct;
  readonly subjectId: string;

  constructor(product: PremiumProduct, subjectId: string) {
    super(`리포트가 없습니다: ${product} ${subjectId}`);
    this.name = "ReportUnavailableError";
    this.product = product;
    this.subjectId = subjectId;
  }
}

async function readReport(product: PremiumProduct, subjectId: string): Promise<ReportContent> {
  const report = await getReportContentSource().report(product, subjectId);
  if (report === null) throw new ReportUnavailableError(product, subjectId);
  return report;
}

export async function loadReportOutline(product: PremiumProduct, subjectId: string): Promise<{ title: string; toc: string[] }> {
  const report = await readReport(product, subjectId);
  return { title: report.title, toc: report.sections.map((section) => section.title) };
}

export async function loadReportSectionTitles(product: PremiumProduct, subjectId: string): Promise<string[]> {
  return (await loadReportOutline(product, subjectId)).toc;
}

export async function loadReportSections(product: PremiumProduct, subjectId: string): Promise<ReportSection[]> {
  const report = await readReport(product, subjectId);
  return report.sections.map(({ title, body }) => ({ title, body }));
}

/**
 * 궁합 한 건의 유료 항목(점수·카드·조언)을 돌려준다. 유료 항목이 없으면 null 이다.
 * 지금은 스텁이라 늘 null 이다. 구현 task 가 `getMatchPaidItemsSource()` 로 읽게 채운다.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- 스텁이라 subjectId 를 아직 읽지 않는다. 구현 task 가 포트를 부르게 만들면서 이 줄을 지운다.
export async function loadMatchPaidItems(subjectId: string): Promise<MatchPaidItems | null> {
  return null;
}
