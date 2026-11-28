import type { ReportView } from "@/server/open-step/report-view";

/** 폭 1024 이상 배치의 분기점이다. 시험이 값을 그대로 읽는다. */
export const RESULT_WIDE_BREAKPOINT_PX = 1024;

/** 틀·칸·여백 폭이다. 시험과 개발용 스크립트가 같은 값을 읽고 클래스는 이 값을 테마 토큰으로 쓴다. */
export const RESULT_LAYOUT_WIDTHS: {
  frameSplit: 1000;
  frameSingle: 640;
  columnLeft: 640;
  columnRight: 320;
  columnGap: 40;
  sideMargin: 32;
} = {
  frameSplit: 1000,
  frameSingle: 640,
  columnLeft: 640,
  columnRight: 320,
  columnGap: 40,
  sideMargin: 32,
};

/** 유료 안내 자리 안의 구매 상태 표시다. 자리가 없으면 null 이다. */
export type PaidSlotState = "offer" | "pre_open" | "opened";

export type ResultBodyLayout = "split" | "single";

/**
 * 유료 안내 자리가 없으면 구매 상태를 보지 않고 null 이다.
 * 자리가 있으면 열린 구매는 opened, 열기 전은 pre_open 이고 그 밖의 값은 모두 offer 다.
 */
export function paidSlotStateOf(input: {
  paidSlotShown: boolean;
  viewKind: ReportView["kind"];
}): PaidSlotState | null {
  if (!input.paidSlotShown) return null;
  if (input.viewKind === "opened") return "opened";
  if (input.viewKind === "pre_open") return "pre_open";
  return "offer";
}

/**
 * 페이지가 유료 안내 자리 요소를 실제로 그리는지로 `paidSlotStateOf` 의 `paidSlotShown` 을 고른다(UXDR-0043 「옆에 둘 자리가 없으면 한 단」).
 * 조립이 자리를 두기로 했어도 안에 그릴 것이 없으면 `ResultBody` 가 자리 요소를 만들지 않는다.
 * 성별 없이 만든 결과를 만든 브라우저가 아닌 곳에서 열 때가 그렇다. 그런 결과는 자리가 없는 결과로 읽는다.
 */
export function renderedPaidSlotShown(input: { paidSlotShown: boolean; slotRendered: boolean }): boolean {
  return input.paidSlotShown && input.slotRendered;
}

/** 두 단일 때 결과 본문에 다는 격자 클래스다. 규칙은 globals.css 의 `.result-split-body` 에 있다. */
export const RESULT_SPLIT_BODY_CLASS = "result-split-body" as const;

/** 두 단일 때 유료 안내 자리에 다는 오른쪽 칸 클래스다. 규칙은 globals.css 의 `.result-split-slot` 에 있다. */
export const RESULT_SPLIT_SLOT_CLASS = "result-split-slot" as const;

/**
 * 두 단 격자의 `grid-template-rows` 값이다(ADR-0054 6절). 왼쪽 자식 수만큼 `auto` 줄을 두고 마지막 줄이 남은 높이를 받는다.
 * `ResultBody` 가 결과 본문의 인라인 사용자 정의 속성 `--result-rows` 로 넘기고 유료 안내 자리는 `1 / -1` 줄에 걸친다.
 */
export function resultBodyGridRows(leftChildCount: number): string {
  return `repeat(${leftChildCount}, auto) 1fr`;
}

/**
 * 유료 안내 자리가 있으면 구매 상태와 상관없이 두 단이고 자리가 없으면(null) 한 단이다(ADR-0054 2.2).
 * 열람 결과(opened)도 두 단이다. 화면 폭은 읽지 않는다.
 */
export function resultBodyLayout(state: PaidSlotState | null): ResultBodyLayout {
  return state === null ? "single" : "split";
}
