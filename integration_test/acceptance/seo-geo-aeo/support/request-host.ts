/**
 * `next/headers` 의 호스트 대체. 요청의 `Host`·`X-Forwarded-Host` 를 시험이 정한 주소로 낸다.
 *
 * `vi.mock` 은 호이스팅 때문에 지원 모듈이 대신 걸 수 없다. 시험 파일이 머리에 아래 줄을 복사한다.
 *
 *   vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/request-host")).nextHeadersHostModule);
 *
 * 보관 모듈 방식이라 `setRequestHost` 로 정한 값을 대체 모듈이 매번 읽는다.
 */

let currentHost: string | null = null;
let currentCookie = "";

/** 이후 `headers()` 와 `cookies()` 가 이 Cookie 머리글을 낸다. 빈 문자열이면 쿠키 없는 새 브라우저다. */
export function setRequestCookie(cookie: string): void {
  currentCookie = cookie;
}

/** 이후 `headers()` 가 이 주소의 호스트를 낸다. */
export function setRequestHost(origin: string): void {
  currentHost = new URL(origin).host;
}

/** 호스트와 쿠키를 비워 `headers()` 가 빈 헤더를 내게 한다. */
export function resetRequestHost(): void {
  currentHost = null;
  currentCookie = "";
}

function requestCookies(): { name: string; value: string }[] {
  return currentCookie
    .split("; ")
    .filter((part) => part !== "")
    .map((part) => ({ name: part.slice(0, part.indexOf("=")), value: part.slice(part.indexOf("=") + 1) }));
}

export const nextHeadersHostModule = {
  cookies: async () => ({
    get: (name: string) => requestCookies().find((cookie) => cookie.name === name),
    getAll: () => requestCookies(),
    has: (name: string) => requestCookies().some((cookie) => cookie.name === name),
    set: () => undefined,
    delete: () => undefined,
  }),
  headers: async () =>
    new Headers({
      ...(currentHost !== null && { host: currentHost, "x-forwarded-host": currentHost }),
      ...(currentCookie !== "" && { cookie: currentCookie }),
    }),
};
