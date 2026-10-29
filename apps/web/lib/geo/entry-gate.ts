/**
 * Worker 진입점이 요청마다 거치는 순서: 막는 나라 -> 나라 헤더 -> 첫 진입 이동.
 *
 * worker.ts 는 tsconfig 밖이라 시험이 닿지 못한다. 순서를 이 함수로 빼서 시험과 Worker 가
 * 같은 코드를 부르게 한다. Worker 진입점이 쓰므로 `@/` 별칭 없이 상대 경로로만 가져온다.
 */
import { ENTRY_REDIRECT_HEADERS, entryRedirectLocation } from "../../i18n/entry-locale";
import { withAccessCountryHeader, type AccessCountryEnv } from "./access-country";
import { blockedResponse, isBlockedCountry } from "./blocked";

export interface EntryGateEnv extends AccessCountryEnv {
  GLOBAL_LAUNCH?: string;
}

export type EntryDecision =
  | { kind: "respond"; response: Response }
  | { kind: "forward"; request: Request };

/** 페이지 이동이 아닌 요청(RSC 조각·서버 액션·프리패치)을 가르는 머리. */
const NON_DOCUMENT_HEADERS = ["rsc", "next-action", "next-router-prefetch", "next-router-state-tree"];

function isDocumentRequest(request: Request): boolean {
  if (request.method !== "GET" && request.method !== "HEAD") return false;
  return NON_DOCUMENT_HEADERS.every((name) => !request.headers.has(name));
}

export function decideEntry(
  request: Request,
  cfCountry: string | undefined,
  env: EntryGateEnv,
): EntryDecision {
  if (isBlockedCountry(cfCountry)) return { kind: "respond", response: blockedResponse() };

  // Next 로 넘기는 요청에는 접속 나라 헤더를 늘 다시 써서 손님이 보낸 값을 버린다.
  const forwarded = withAccessCountryHeader(request, cfCountry, env);
  if (env.GLOBAL_LAUNCH === "on" && isDocumentRequest(request)) {
    const location = entryRedirectLocation(new URL(request.url), request.headers.get("accept-language"), true);
    if (location !== null) {
      const headers = new Headers(ENTRY_REDIRECT_HEADERS);
      headers.set("Location", new URL(location, request.url).toString());
      return { kind: "respond", response: new Response(null, { status: 307, headers }) };
    }
  }
  return { kind: "forward", request: forwarded };
}
