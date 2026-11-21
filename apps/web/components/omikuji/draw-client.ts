/**
 * 뽑기 요청과 방금 뽑은 결과 표시다 (ADR-0035 6절). 클라이언트 컴포넌트에서만 쓴다.
 *
 * 처리기 모듈(`handle-draw.ts`)에서는 타입만 가져온다. 값을 가져오면 문구 풀이 클라이언트 번들에 딸려 온다.
 */

import type { DateKey } from "../../server/fortune-calendar/kst-period";
import { OMIKUJI_VISITS, type OmikujiDrawIndex, type OmikujiInput, type OmikujiVisit } from "../../server/omikuji/grades";
import type { DrawResponse } from "../../server/omikuji/handle-draw";

export type PostDrawResult =
  | { kind: "issued"; body: Extract<DrawResponse, { status: "issued" }> }
  | { kind: "exhausted"; body: Extract<DrawResponse, { status: "exhausted" }> }
  | { kind: "server_failed" }
  | { kind: "network_failed" };

/** `OMIKUJI_DRAWS_ENDPOINT` 와 같은 값이다. 시험이 둘이 같은지 본다. */
const DRAWS_ENDPOINT = "/api/omikuji/draws";

const DRAW_INDEXES: readonly unknown[] = [1, 2, 3];
const INPUTS: readonly unknown[] = ["shake", "alt"];
const VISITS: readonly unknown[] = OMIKUJI_VISITS;

function isIssuedBody(body: Record<string, unknown>): body is Extract<DrawResponse, { status: "issued" }> {
  return (
    body.status === "issued" &&
    typeof body.kstDay === "string" &&
    DRAW_INDEXES.includes(body.drawIndex) &&
    typeof body.remaining === "number" &&
    typeof body.resultPath === "string" &&
    typeof body.replay === "boolean" &&
    VISITS.includes(body.visit)
  );
}

function isExhaustedBody(body: Record<string, unknown>): body is Extract<DrawResponse, { status: "exhausted" }> {
  return body.status === "exhausted" && typeof body.kstDay === "string" && typeof body.lastResultPath === "string";
}

/**
 * 본문은 { requestKey } 하나다. reject 는 network_failed, 409 는 exhausted, 그 밖 2xx 밖은 server_failed 다.
 * 응답 본문이 약속한 꼴이 아니면 server_failed 다. `fetchImpl` 이 없으면 부를 때마다 `globalThis.fetch` 를 읽는다.
 */
export async function postDraw(requestKey: string, fetchImpl?: typeof fetch, endpoint: string = DRAWS_ENDPOINT): Promise<PostDrawResult> {
  let response: Response;
  try {
    response = await (fetchImpl ?? globalThis.fetch)(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ requestKey }),
    });
  } catch {
    return { kind: "network_failed" };
  }
  if (response.status !== 409 && !response.ok) return { kind: "server_failed" };
  const body: unknown = await response.json().catch(() => null);
  if (typeof body !== "object" || body === null) return { kind: "server_failed" };
  const fields = body as Record<string, unknown>;
  if (response.status === 409) return isExhaustedBody(fields) ? { kind: "exhausted", body: fields } : { kind: "server_failed" };
  return isIssuedBody(fields) ? { kind: "issued", body: fields } : { kind: "server_failed" };
}

export const FRESH_DRAW_KEY = "omikuji:fresh";

/** sessionStorage 에 둔다. 실패해도 던지지 않는다. */
export function rememberFreshDraw(
  entry: { kstDay: DateKey; drawIndex: OmikujiDrawIndex; input: OmikujiInput; visit: OmikujiVisit },
  storage?: Storage,
): void {
  try {
    (storage ?? window.sessionStorage).setItem(FRESH_DRAW_KEY, JSON.stringify(entry));
  } catch {
    // 사생활 보호 모드처럼 저장소를 못 쓰면 새 발급 표시 없이 결과로 간다.
  }
}

/** 꺼내며 지운다. 날짜·회차가 다르거나 값이 허용 셋 밖이면 null 이다. */
export function takeFreshDraw(
  kstDay: DateKey,
  drawIndex: OmikujiDrawIndex,
  storage?: Storage,
): { input: OmikujiInput; visit: OmikujiVisit } | null {
  try {
    const store = storage ?? window.sessionStorage;
    const raw = store.getItem(FRESH_DRAW_KEY);
    if (raw === null) return null;
    store.removeItem(FRESH_DRAW_KEY);
    const entry: unknown = JSON.parse(raw);
    if (typeof entry !== "object" || entry === null) return null;
    const { kstDay: day, drawIndex: index, input, visit } = entry as Record<string, unknown>;
    if (day !== kstDay || index !== drawIndex || !INPUTS.includes(input) || !VISITS.includes(visit)) return null;
    return { input: input as OmikujiInput, visit: visit as OmikujiVisit };
  } catch {
    return null;
  }
}
