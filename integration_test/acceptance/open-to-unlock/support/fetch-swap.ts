/**
 * 시험에서 전역 `fetch` 를 바꿔 끼우는 도우미다.
 *
 * 전역을 바꾸는 시험은 `afterEach(() => vi.unstubAllGlobals())` 로 되돌린다. 이 파일은 되돌리지 않는다.
 * 전역을 바꾸는 도우미는 바꿔 끼운 `vi.fn` 을 돌려줘서 시험이 호출 횟수와 인자를 볼 수 있다.
 * 돌려주는 값의 모양은 도우미마다 다르니 아래 목록에서 확인한다.
 *
 * - `stubFetch(handler)`: 전역 `fetch` 를 handler 로 바꾸고 바꿔 끼운 `vi.fn` 을 돌려준다.
 * - `stubFetchOffline()`: 브라우저가 오프라인일 때처럼 `TypeError('Failed to fetch')` 로 거부한다.
 *   `stubFetch` 와 같은 `vi.fn` 을 돌려준다.
 * - `stubFetchPending()`: `{ fn, release }` 를 돌려준다. `release(response)` 를 부르기 전까지 요청이 끝나지 않는다.
 * - `fetchFromOpenReport(openReport, httpStatusOf)`: 전역 `fetch` 를 바꾸지 않고 handler 만 만들어 돌려준다.
 *   시험이 `stubFetch(handler)` 로 끼운다. 열어보기 요청을 `openReport` 로 처리하는 handler 다.
 *   `deps` 는 시험이 클로저로 넘긴다(`(input, request) => openReport(input, request, deps)`).
 * - `stubFetchBlockExternal()`: `{ fn, blocked }` 를 돌려준다. localhost 와 127.0.0.1 이 아닌 주소는 거부하고
 *   그 주소를 `blocked` 에 남긴다. 나머지는 바꾸기 직전의 `fetch` 로 보내며 상대 주소는 푼 절대 주소로 보낸다.
 *
 * 앱의 `'/api/open-step/open'` 처럼 상대 주소로 부른 요청은 `http://localhost` 를 기준으로 푼다.
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import { vi } from "vitest";

import type { httpStatusOf, openReport } from "@/server/open-step/open-report";

type FetchHandler = (...args: Parameters<typeof fetch>) => Promise<Response>;

const LOCAL_ORIGIN = "http://localhost";
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

function urlOf(input: Parameters<typeof fetch>[0]): URL {
  return new URL(input instanceof Request ? input.url : String(input), LOCAL_ORIGIN);
}

function requestOf(input: Parameters<typeof fetch>[0], init?: RequestInit): Request {
  return input instanceof Request ? new Request(input, init) : new Request(urlOf(input), init);
}

export function stubFetch(handler: FetchHandler) {
  const fn = vi.fn(handler);
  vi.stubGlobal("fetch", fn);
  return fn;
}

export function stubFetchOffline() {
  return stubFetch(async () => {
    throw new TypeError("Failed to fetch");
  });
}

export function stubFetchPending() {
  const waiting: Array<(response: Response) => void> = [];
  const fn = stubFetch(() => new Promise<Response>((resolve) => waiting.push(resolve)));
  return {
    fn,
    release: (response: Response) => {
      for (const resolve of waiting.splice(0)) resolve(response.clone());
    },
  };
}

export function fetchFromOpenReport(openReportFn: typeof openReport, httpStatusOfFn: typeof httpStatusOf): FetchHandler {
  return async (input, init) => {
    const request = requestOf(input, init);
    const body = await request.clone().json();
    const result = await openReportFn(body, request);
    return Response.json(result, { status: httpStatusOfFn(result) });
  };
}

export function stubFetchBlockExternal() {
  const original = globalThis.fetch;
  const blocked: string[] = [];
  const fn = stubFetch(async (input, init) => {
    const url = urlOf(input);
    if (!LOCAL_HOSTS.has(url.hostname)) {
      blocked.push(url.href);
      throw new TypeError(`외부 주소로는 보내지 않는다: ${url.href}`);
    }
    return original(input instanceof Request ? input : url.href, init);
  });
  return { fn, blocked };
}
