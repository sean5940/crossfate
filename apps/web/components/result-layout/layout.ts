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

/** 짧은 안내(offer·pre_open)는 두 단이고 자리가 없거나 본문이 열린 결과(null·opened)는 한 단이다. 화면 폭은 읽지 않는다. */
export function resultBodyLayout(state: PaidSlotState | null): ResultBodyLayout {
  return state === "offer" || state === "pre_open" ? "split" : "single";
}
