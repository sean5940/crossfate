/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁: 구현이 인자를 쓰면 이 줄을 지운다 */
/**
 * 열어보기 버튼의 상태와 이벤트.
 *
 * 상태는 대기(`idle`) / 여는 중(`loading`) / 서버 오류(`error`) / 네트워크 오류
 * (`offline`) / 연 뒤(`opened`, 섹션 본문을 가진다)다. 이벤트는 버튼 누름(`press`)과
 * 성공(`succeeded`)과 서버 실패(`server_failed`)와 네트워크 실패(`network_failed`)다.
 *
 * 이 파일은 클라이언트 번들에 들어가므로 서버 모듈은 `import type` 으로만 가져온다.
 *
 * 이 파일은 스텁이다. `openStepReducer` 는 어떤 입력에도 `{ phase: 'idle' }` 을 돌려준다.
 */

import type { ReportSection } from "@/server/open-step/report-content";

export type OpenStepState =
  | { phase: "idle" }
  | { phase: "loading" }
  | { phase: "error" }
  | { phase: "offline" }
  | { phase: "opened"; sections: ReportSection[] };

export type OpenStepEvent =
  | { type: "press" }
  | { type: "succeeded"; sections: ReportSection[] }
  | { type: "server_failed" }
  | { type: "network_failed" };

/** 여는 중에 누르면 상태를 바꾸지 않고 오류 상태에서 누르면 여는 중이 되어야 한다. */
export function openStepReducer(state: OpenStepState, event: OpenStepEvent): OpenStepState {
  return { phase: "idle" };
}
