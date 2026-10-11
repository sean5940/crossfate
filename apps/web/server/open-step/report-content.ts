import "server-only";

/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁: 구현이 인자를 쓰면 이 줄을 지운다 */
/**
 * 리포트의 윤곽과 섹션 제목과 본문을 읽는 모듈.
 *
 * `report-content-source.ts` 의 포트를 부르는 곳은 이 파일 하나다. 섹션 본문을 읽는
 * `loadReportSections` 는 `report-view.ts` 와 `open-report.ts` 두 곳에서만 부른다.
 * 그래서 테스트가 이 모듈의 export 를 감시해 본문을 읽은 횟수를 셀 수 있다.
 * `loadReportOutline` 은 제목과 섹션 제목만 남기고 본문은 이 함수 밖으로 내보내지 않는다.
 *
 * `server-only` 모듈이라 클라이언트 번들에서 import 하면 `next build` 가 깨진다.
 *
 * 이 파일은 스텁이다. 윤곽은 제목 없는 빈 목차를 돌려주고 섹션은 빈 배열을 돌려준다.
 */

import type { PremiumProduct } from "@/server/purchases/purchase-store";

import type { ReportSection } from "./report-content-source";

export type { ReportSection, ReportContent, ReportContentSource } from "./report-content-source";

export async function loadReportOutline(
  product: PremiumProduct,
  subjectId: string,
): Promise<{ title: string; toc: string[] }> {
  return { title: "", toc: [] };
}

/** `loadReportOutline(...).toc` 와 같은 값이다. */
export async function loadReportSectionTitles(
  product: PremiumProduct,
  subjectId: string,
): Promise<string[]> {
  return [];
}

export async function loadReportSections(
  product: PremiumProduct,
  subjectId: string,
): Promise<ReportSection[]> {
  return [];
}
