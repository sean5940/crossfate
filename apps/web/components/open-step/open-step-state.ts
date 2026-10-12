/**
 * 열어보기 버튼의 상태와 전이를 정하는 모듈이다 (ADR-0001 6절 `openStepReducer`).
 *
 * 지금은 스텁이다. 이벤트를 받아도 받은 상태를 그대로 돌려준다.
 * 구현 task 는 loading 중의 press 를 무시하고 error·offline 에서의 press 를 loading 으로 바꾸는 전이를 채운다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이다. 구현 task 가 인자를 쓰면 이 줄을 지운다 */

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

export function openStepReducer(state: OpenStepState, event: OpenStepEvent): OpenStepState {
  return state;
}
