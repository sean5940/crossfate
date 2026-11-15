// 연기 테스트의 표지 확인 요청을 받아 주는 fetch 대역이다.
// 운영 Worker 와 GA4 에는 닿지 않는다. 대역이 받은 주소와 요청을 시험이 읽는다.
import { tryJson } from "./shared";

export type CheckAnswer = { kind: "ok"; unmarked: string[] } | { kind: "not-found" };

export interface CheckRequest {
  method: string;
  url: string;
  /** 키는 소문자다. */
  headers: Record<string, string>;
  body: unknown;
}

/**
 * `POST <baseUrl>/api/smoke-markers/check` 에만 답한다. 다른 주소는 `attempted` 에 적은 뒤 던진다.
 * 연기 테스트가 던짐을 삼켜 표지 확인 실패로 처리해도 `attempted` 로 어디에 요청했는지 알 수 있다.
 */
export function markerCheckDouble(options: { baseUrl: string; answer: CheckAnswer }) {
  const attempted: string[] = [];
  const requests: CheckRequest[] = [];
  const checkUrl = `${options.baseUrl}/api/smoke-markers/check`;

  const fetchDouble = async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    attempted.push(url);
    const method = (init?.method ?? "GET").toUpperCase();
    if (method !== "POST" || url !== checkUrl) throw new Error(`표지 확인 주소가 아닌 요청: ${method} ${url}`);

    const headers: Record<string, string> = {};
    new Headers(init?.headers).forEach((value, key) => {
      headers[key] = value;
    });
    requests.push({ method, url, headers, body: tryJson(typeof init?.body === "string" ? init.body : undefined) });

    if (options.answer.kind === "not-found") return new Response("not found", { status: 404 });
    return new Response(JSON.stringify({ unmarked: options.answer.unmarked }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  };

  return { fetch: fetchDouble as typeof fetch, attempted, requests };
}

/** 부르면 수를 세고 reject 한다. 요청이 나가면 안 되는 경우에 쓴다. */
export function rejectingFetch() {
  let calls = 0;
  const fetchDouble = async (): Promise<Response> => {
    calls += 1;
    throw new Error("요청이 나가면 안 되는 경우의 fetch");
  };
  return { fetch: fetchDouble as typeof fetch, count: () => calls };
}
