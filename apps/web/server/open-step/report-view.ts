/**
 * 결과·궁합 페이지의 리포트 영역에 무엇을 그릴지 정하는 서비스다 (ADR-0001 6절 `getReportView`).
 *
 * 지금은 스텁이다. 실수로 연결돼도 기존 렌더가 그대로 나가도록 늘 `unchanged` 를 돌려준다.
 * 구현 task 는 열기 전이면 `loadReportOutline` 만, 연 뒤면 `loadReportSections` 를 불러 `pre_open`·`opened` 를 낸다.
 * `deps` 를 빼면 `getPurchaseStore()` 를 쓴다.
 */

/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이다. 구현 task 가 인자를 쓰면 이 줄을 지운다 */

import type { PremiumProduct, PurchaseStore } from "@/server/purchases/purchase-store";

import type { ReportSection } from "./report-content";

export type ReportView =
  | { kind: "pre_open"; product: PremiumProduct; subjectId: string; title: string; toc: string[] }
  | { kind: "opened"; product: PremiumProduct; subjectId: string; title: string; sections: ReportSection[] }
  | { kind: "unchanged" };

export interface ReportViewDeps {
  store: PurchaseStore;
}

export async function getReportView(
  product: PremiumProduct,
  subjectId: string,
  deps?: ReportViewDeps,
): Promise<ReportView> {
  return { kind: "unchanged" };
}
