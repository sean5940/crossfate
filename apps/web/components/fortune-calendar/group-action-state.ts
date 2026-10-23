/**
 * 그룹 만들기·들어오기·나가기·지우기 버튼의 상태와 전이의 스텁이다 (ADR-0007 6절 `groupActionReducer`). TASK-4 이후 채운다.
 * 스텁은 입력 상태를 그대로 돌려준다. 채울 때는 나가기·지우기의 `press` 가 `confirm`, `confirm` 이 `loading`, `cancel` 이 `idle` 로 가고,
 * 만들기·들어오기의 `press` 는 바로 `loading` 으로 간다. `loading` 중 `press` 는 상태를 바꾸지 않는다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

export type GroupActionKind = "create" | "join" | "leave" | "delete";

export type GroupActionState =
  | { phase: "idle" }
  | { phase: "confirm"; action: "leave" | "delete" }
  | { phase: "loading"; action: GroupActionKind }
  | { phase: "error"; action: GroupActionKind }
  | { phase: "offline"; action: GroupActionKind }
  | { phase: "full" }
  | { phase: "no_group" }
  | { phase: "done"; action: GroupActionKind };

export type GroupActionEvent =
  | { type: "press"; action: GroupActionKind }
  | { type: "confirm" }
  | { type: "cancel" }
  | { type: "succeeded" }
  | { type: "full" }
  | { type: "no_group" }
  | { type: "server_failed" }
  | { type: "network_failed" };

export function groupActionReducer(state: GroupActionState, _event: GroupActionEvent): GroupActionState {
  return state;
}
