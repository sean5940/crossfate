/**
 * 기간 상세 열어보기 버튼의 상태와 전이를 정하는 모듈이다 (ADR-0006 6절 `periodOpenReducer`).
 * `openStepReducer` 와 같은 전이다. `loading` 중 `press` 는 상태를 바꾸지 않는다.
 * 응답 결과는 `loading` 일 때만 받는다.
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

export function periodOpenReducer<B>(state: PeriodOpenState<B>, event: PeriodOpenEvent<B>): PeriodOpenState<B> {
  switch (event.type) {
    case "press":
      return state.phase === "idle" || state.phase === "error" || state.phase === "offline" ? { phase: "loading" } : state;
    case "succeeded":
      return state.phase === "loading" ? { phase: "opened", body: event.body } : state;
    case "server_failed":
      return state.phase === "loading" ? { phase: "error" } : state;
    case "network_failed":
      return state.phase === "loading" ? { phase: "offline" } : state;
  }
}
