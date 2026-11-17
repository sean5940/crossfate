/**
 * 뽑기 요청과 방금 뽑은 결과 표시다 (ADR-0035 6절). 클라이언트 컴포넌트에서만 쓴다.
 *
 * 함수 셋은 TASK-2 가 채운다. 지금은 타입이 허용하는 중립값을 돌려주고 던지지 않는다.
 */

import type { DateKey } from "../../server/fortune-calendar/kst-period";
import type { OmikujiDrawIndex, OmikujiInput, OmikujiVisit } from "../../server/omikuji/grades";
import type { DrawResponse } from "../../server/omikuji/handle-draw";

export type PostDrawResult =
  | { kind: "issued"; body: Extract<DrawResponse, { status: "issued" }> }
  | { kind: "exhausted"; body: Extract<DrawResponse, { status: "exhausted" }> }
  | { kind: "server_failed" }
  | { kind: "network_failed" };

/** 본문은 { requestKey } 하나다. reject 는 network_failed, 409 는 exhausted, 그 밖 2xx 밖은 server_failed 다. */
export async function postDraw(requestKey: string, fetchImpl?: typeof fetch): Promise<PostDrawResult> {
  void requestKey;
  void fetchImpl;
  return { kind: "server_failed" };
}

export const FRESH_DRAW_KEY = "omikuji:fresh";

/** sessionStorage 에 둔다. 실패해도 던지지 않는다. */
export function rememberFreshDraw(
  entry: { kstDay: DateKey; drawIndex: OmikujiDrawIndex; input: OmikujiInput; visit: OmikujiVisit },
  storage?: Storage,
): void {
  void entry;
  void storage;
}

/** 꺼내며 지운다. 날짜·회차가 다르거나 값이 허용 셋 밖이면 null 이다. */
export function takeFreshDraw(
  kstDay: DateKey,
  drawIndex: OmikujiDrawIndex,
  storage?: Storage,
): { input: OmikujiInput; visit: OmikujiVisit } | null {
  void kstDay;
  void drawIndex;
  void storage;
  return null;
}
