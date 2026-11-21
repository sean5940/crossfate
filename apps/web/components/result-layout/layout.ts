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

/** 스텁이다. 판정 규칙은 뒤 task 가 채운다. 지금은 자리가 있든 없든 null 을 돌려준다. */
export function paidSlotStateOf(input: {
  paidSlotShown: boolean;
  viewKind: ReportView["kind"];
}): PaidSlotState | null {
  void input;
  return null;
}

/** 스텁이다. 판정 규칙은 뒤 task 가 채운다. 지금은 늘 한 단이다. */
export function resultBodyLayout(state: PaidSlotState | null): ResultBodyLayout {
  void state;
  return "single";
}
