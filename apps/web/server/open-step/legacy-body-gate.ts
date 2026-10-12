/**
 * 결과·궁합 페이지가 기존 렌더로 본문을 보여도 되는지 정하는 판정 둘이다.
 *
 * 열어보기 단계가 붙은 뒤에는 `getReportView` 가 `pre_open`·`opened` 를 내면 본문을 `ReportArea` 로 그린다.
 * 기존 렌더(`LuckReportView`·`MatchReportView`)는 `unchanged` 일 때만 남고 그 안에서도 무료 기간 기록(`settled` 거짓)만 본문을 그린다.
 * 결제가 확인된 구매가 `unchanged` 로 떨어져도(리포트 원천이 없을 때) 기존 렌더로는 본문을 그리지 않는다.
 *
 * `ReportView` 는 타입으로만 가져온다. 값으로 가져오면 구매 저장소를 끌어와 단위 시험이 무거워진다.
 */

import type { ReportView } from "./report-view";

/**
 * 기존 렌더로 본문을 그려도 되는지 정한다.
 * `unchanged` 이면서 구매 기록이 있고 결제가 확인되지 않은 무료 기간 기록일 때만 참이다.
 * `pre_open`·`opened` 는 `ReportArea` 로 그리므로 기존 렌더와 한꺼번에 열리지 않게 항상 거짓이다.
 */
export function legacyBodyOpen(view: ReportView, purchase: { settled: boolean } | null): boolean {
  return view.kind === "unchanged" && purchase !== null && !purchase.settled;
}

/**
 * 궁합 페이지의 구매 레이아웃과 궁합 공유 이미지의 점수·등급을 보일지 정한다.
 * 열기 전(`pre_open`)과 연 뒤(`opened`)에는 보인다.
 * `unchanged` 에서는 `legacyBodyOpen` 이 참일 때만 보인다.
 */
export function paidSummaryVisible(view: ReportView, purchase: { settled: boolean } | null): boolean {
  return view.kind !== "unchanged" || legacyBodyOpen(view, purchase);
}
