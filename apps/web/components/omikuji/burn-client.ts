/**
 * 불태우기 요청과 확정 기다리기다 (ADR-0041 6절). 클라이언트 컴포넌트에서만 쓴다. TASK-3 이 채운다.
 * 지금은 연결 끊김으로 답한다.
 *
 * `server/omikuji/burn.ts` 는 값으로 가져오지 않는다. 그 파일이 저장소와 `node:fs` 로 이어져 브라우저 번들이 깨진다
 * (`draw-client.ts` 와 같은 규칙). 엔드포인트 글자는 채울 때 이 파일에 둔다.
 */

import type { DateKey } from "../../server/fortune-calendar/kst-period";
import type { OmikujiDrawIndex } from "../../server/omikuji/grades";

export type PostBurnResult =
  | { kind: "created"; requestId: string }
  | { kind: "already_burned" }
  | { kind: "server_failed" }
  | { kind: "network_failed" };

export function postBurnRequest(
  input: { kstDay: DateKey; drawIndex: OmikujiDrawIndex },
  fetchImpl?: typeof fetch,
): Promise<PostBurnResult> {
  void input;
  void fetchImpl;
  return Promise.resolve({ kind: "network_failed" });
}

export function waitForBurnGrant(
  requestId: string,
  deps?: {
    fetchImpl?: typeof fetch;
    sleep?: (ms: number) => Promise<void>;
    now?: () => number;
    timeoutMs?: number;
    intervalMs?: number;
  },
): Promise<"granted" | "not_confirmed" | "offline"> {
  void requestId;
  void deps;
  return Promise.resolve("offline");
}
