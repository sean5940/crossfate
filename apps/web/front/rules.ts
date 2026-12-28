/** 어떤 요청에 저장본을 내지 않고 뒤로 넘기는지 정하는 규칙이다. 판정만 하고 던지지 않는다. */
import type { FrontTable } from "./table";

/**
 * 하나라도 있으면 뒤로 넘기는 머리글이다. Next 의 화면 안 이동과 미리 받기, 서버 액션, 부분 요청,
 * 우리 점검(`x-crossfate-live`)이 여기 든다.
 */
export const PASS_HEADERS: readonly string[] = [
  "rsc",
  "next-router-state-tree",
  "next-router-prefetch",
  "next-router-segment-prefetch",
  "next-url",
  "next-action",
  "authorization",
  "range",
  "x-crossfate-live",
  "x-crossfate-test-country",
];

/** 화면을 바꾸지 않는 유입 표시다. 다른 질의가 하나라도 있으면 저장본을 내지 않는다. */
const QUERY_ALLOWED = /^(?:utm_[a-z_]+|fbclid|gclid|gad_[a-z_]+|gbraid|wbraid)$/;

/** 서버가 그리는 글을 바꾸지 않는 쿠키다. 만든 사람이나 나이 확인 쿠키가 있으면 뒤가 그린다. */
const COOKIE_ALLOWED = /^(?:cf_locale|visit_mine|_ga|_ga_[A-Za-z0-9]+)$/;

export function cookiesAllowed(header: string | null): boolean {
  return (header ?? "")
    .split(";")
    .map((pair) => pair.split("=")[0]!.trim())
    .every((name) => name === "" || COOKIE_ALLOWED.test(name));
}

export function queryAllowed(params: URLSearchParams): boolean {
  return [...params.keys()].every((name) => QUERY_ALLOWED.test(name));
}

export type PassReason = "relay" | "host" | "method" | "header" | "expired" | "key" | "page" | "day" | "query" | "cookie" | "asset" | "error";

/** 이동과 막는 나라를 판정하기 앞에서 본다. null 이면 앞단이 답해도 되는 요청이다. */
export function passReasonOf(request: Request, url: URL, table: FrontTable, nowMs: number, stopped: boolean): PassReason | null {
  // 뒤가 자기 주소를 부른 요청이다. 나라 서명은 뒤만 확인할 수 있다.
  if (request.headers.has("x-crossfate-access-country-relay")) return "relay";
  if (!table.hosts.includes(url.host)) return "host";
  if (request.method !== "GET") return "method";
  if (PASS_HEADERS.some((name) => request.headers.has(name)) || url.searchParams.has("_rsc")) return "header";
  if (stopped) return "key";
  if (nowMs >= table.expiresAt) return "expired";
  return null;
}
