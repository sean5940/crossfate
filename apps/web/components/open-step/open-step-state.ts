/**
 * 열어보기 버튼의 상태와 전이를 정하는 모듈이다 (ADR-0001 6절 `openStepReducer`).
 *
 * 버튼을 누르면(`press`) 처음 상태(`idle`)와 오류·오프라인 상태에서 `loading` 으로 넘어가고, `loading` 중에 또 눌러도 상태를 그대로 둔다.
 * 응답 결과(`succeeded`·`server_failed`·`network_failed`)는 `loading` 일 때만 받는다. 요청을 보내지 않은 상태에 늦게 온 응답이 화면을 바꾸지 못하게 한다.
 * 서버가 실패로 답하면 `error`, 요청이 서버에 닿지 못하면 `offline` 이다. 둘 다 다시 누를 수 있다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

import type { MatchPaidItems, ReportSection } from "@/server/open-step/report-content";

// `paidItems` 는 궁합 유료 항목이다. 구현 task 가 응답에서 읽어 채우고, 그 전에는 null 이라 기존 동작과 같다.
export type OpenStepState =
  | { phase: "idle" }
  | { phase: "loading" }
  | { phase: "error" }
  | { phase: "offline" }
  | { phase: "opened"; sections: ReportSection[]; paidItems: MatchPaidItems | null };

export type OpenStepEvent =
  | { type: "press" }
  | { type: "succeeded"; sections: ReportSection[]; paidItems: MatchPaidItems | null }
  | { type: "server_failed" }
  | { type: "network_failed" };

export function openStepReducer(state: OpenStepState, event: OpenStepEvent): OpenStepState {
  switch (event.type) {
    case "press":
      return state.phase === "idle" || state.phase === "error" || state.phase === "offline" ? { phase: "loading" } : state;
    case "succeeded":
      return state.phase === "loading" ? { phase: "opened", sections: event.sections, paidItems: event.paidItems } : state;
    case "server_failed":
      return state.phase === "loading" ? { phase: "error" } : state;
    case "network_failed":
      return state.phase === "loading" ? { phase: "offline" } : state;
  }
}
