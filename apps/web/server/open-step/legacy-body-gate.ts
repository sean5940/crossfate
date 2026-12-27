/**
 * 결과·궁합 페이지가 기존 렌더로 본문을 보여도 되는지, 궁합 페이지가 어느 갈래로 그릴지,
 * 궁합 공유 이미지가 무엇을 보일지 정하는 판정이다.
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
 * 궁합 페이지가 어느 갈래로 그릴지 정한다. 갈래는 세 가지다.
 * - `locked`: `unchanged` 이면서 무료 기간 기록이 아닌 경우(구매 없음·결제 확인 전·환불됨·리포트 원천이 없는 결제 확인 구매). 기존 잠긴 레이아웃을 그린다.
 * - `legacy`: `unchanged` 이면서 무료 기간 기록인 경우. 기존 전체 렌더를 그대로 그린다.
 * - `open_step`: `pre_open`·`opened`. `ReportArea` 로 그리고 궁합 유료 항목은 연 뒤에만 나간다.
 */
export type MatchPageMode = "locked" | "legacy" | "open_step";

export function matchPageMode(view: ReportView, purchase: { settled: boolean } | null): MatchPageMode {
  if (view.kind !== "unchanged") return "open_step";
  return legacyBodyOpen(view, purchase) ? "legacy" : "locked";
}

/**
 * 궁합 공유 이미지가 무엇을 보일지 정한다. 값은 세 가지이고 `matchPageMode` 에서 나온다.
 * - `full`: 점수·등급·카드 두 줄을 모두 보인다. 연 뒤(`opened`)와 무료 기간 기록이다.
 * - `grade`: 등급만 보인다. 점수 숫자와 카드 두 줄은 가린다. 열기 전(`pre_open`)이며 등급은 페이지와 같게 보인다.
 * - `none`: 아무것도 보이지 않는다. 구매 없음·결제 확인 전·환불됨·리포트 원천이 없는 결제 확인 구매·결제 미확인(`unconfirmed`)이다.
 */
export type MatchOgReveal = "full" | "grade" | "none";

export function matchOgReveal(view: ReportView, purchase: { settled: boolean } | null): MatchOgReveal {
  if (view.kind === "unconfirmed") return "none";
  const mode = matchPageMode(view, purchase);
  if (mode === "locked") return "none";
  if (mode === "legacy") return "full";
  return view.kind === "opened" ? "full" : "grade";
}
