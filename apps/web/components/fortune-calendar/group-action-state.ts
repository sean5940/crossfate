/**
 * 그룹 만들기·들어오기·나가기·지우기 버튼의 상태와 전이다 (ADR-0007 6절 `groupActionReducer`).
 * 나가기·지우기의 `press` 는 `confirm`, `confirm` 은 `loading`, `cancel` 은 `idle` 로 가고,
 * 만들기·들어오기의 `press` 는 바로 `loading` 으로 간다. `loading` 중 `press` 는 상태를 바꾸지 않는다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

import { useReducer, useRef, type Dispatch } from "react";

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

export function groupActionReducer(state: GroupActionState, event: GroupActionEvent): GroupActionState {
  switch (state.phase) {
    case "idle":
    case "error":
    case "offline":
      if (event.type !== "press") return state;
      return event.action === "leave" || event.action === "delete"
        ? { phase: "confirm", action: event.action }
        : { phase: "loading", action: event.action };
    case "confirm":
      if (event.type === "confirm") return { phase: "loading", action: state.action };
      if (event.type === "cancel") return { phase: "idle" };
      return state;
    case "loading":
      switch (event.type) {
        case "succeeded":
          return { phase: "done", action: state.action };
        case "full":
          return { phase: "full" };
        case "no_group":
          return { phase: "no_group" };
        case "server_failed":
          return { phase: "error", action: state.action };
        case "network_failed":
          return { phase: "offline", action: state.action };
        default:
          return state;
      }
    default:
      return state;
  }
}

/** 서버 응답을 리듀서 이벤트로 바꾼다. 2xx 이고 본문 `status` 가 `okStatuses` 안이면 성공, 409 와 `full` 은 가득 참, 404 와 `no_group` 은 그룹 없음, 그 밖은 서버 실패다. */
export async function classifyGroupResponse(
  response: Response,
  okStatuses: readonly string[],
): Promise<GroupActionResult> {
  let json: Record<string, unknown> | null = null;
  try {
    const parsed: unknown = await response.json();
    if (typeof parsed === "object" && parsed !== null) json = parsed as Record<string, unknown>;
  } catch {
    // 본문이 JSON 이 아니면 json 은 null 로 두고 상태 코드만으로 가른다.
  }
  const status = json?.status;
  if (response.status === 409 || status === "full") return { event: { type: "full" }, json };
  if (response.status === 404 || status === "no_group") return { event: { type: "no_group" }, json };
  if (response.ok && typeof status === "string" && okStatuses.includes(status)) return { event: { type: "succeeded" }, json };
  return { event: { type: "server_failed" }, json };
}

export interface GroupActionResult {
  event: GroupActionEvent;
  json: Record<string, unknown> | null;
}

/**
 * 네 동작이 함께 쓰는 요청 흐름이다. `start` 는 `trigger` 이벤트로 처리 중이 된 뒤 요청을 한 번 보내고 응답을 이벤트로 바꿔 리듀서에 넘긴다.
 * 화면이 다시 그려지기 전에 연달아 눌러도 요청이 하나만 나가도록 `useRef` 잠금을 둔다. 이미 요청이 나가 있으면 null 을 돌려준다.
 * `fetch` 가 거부되면 끊김으로 다루고 null 을 돌려준다. 자동 재전송은 하지 않는다.
 */
export function useGroupAction(okStatuses: readonly string[]): {
  state: GroupActionState;
  dispatch: Dispatch<GroupActionEvent>;
  start: (trigger: GroupActionEvent, request: () => Promise<Response>) => Promise<GroupActionResult | null>;
} {
  const [state, dispatch] = useReducer(groupActionReducer, { phase: "idle" });
  const requesting = useRef(false);

  async function start(trigger: GroupActionEvent, request: () => Promise<Response>): Promise<GroupActionResult | null> {
    if (requesting.current) return null;
    requesting.current = true;
    dispatch(trigger);
    try {
      let response: Response;
      try {
        response = await request();
      } catch {
        dispatch({ type: "network_failed" });
        return null;
      }
      const result = await classifyGroupResponse(response, okStatuses);
      dispatch(result.event);
      return result;
    } finally {
      requesting.current = false;
    }
  }

  return { state, dispatch, start };
}
