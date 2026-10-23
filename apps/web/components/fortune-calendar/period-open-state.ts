/**
 * 기간 상세 열어보기 버튼의 상태와 전이의 스텁이다 (ADR-0006 6절 `periodOpenReducer`). TASK-4 이후 채운다.
 * 스텁은 입력 상태를 그대로 돌려준다. 채울 때는 `openStepReducer` 와 같은 전이를 쓴다. `loading` 중 `press` 는 상태를 바꾸지 않는다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

export type PeriodOpenState<B> =
  | { phase: "idle" }
  | { phase: "loading" }
  | { phase: "error" }
  | { phase: "offline" }
  | { phase: "opened"; body: B };

export type PeriodOpenEvent<B> =
  | { type: "press" }
  | { type: "succeeded"; body: B }
  | { type: "server_failed" }
  | { type: "network_failed" };

export function periodOpenReducer<B>(state: PeriodOpenState<B>, _event: PeriodOpenEvent<B>): PeriodOpenState<B> {
  return state;
}
