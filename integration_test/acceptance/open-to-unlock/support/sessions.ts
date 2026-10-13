/**
 * 결제한 브라우저(세션 P)와 결제하지 않은 브라우저(세션 O)를 시험 안에서 흉내 내는 도우미다.
 * 세션 P 는 결과마다 소유자 쿠키 `own_<결과 아이디>` 를 갖고 세션 O 는 쿠키가 없다.
 *
 * 쿠키 값은 TASK-0a PR #71 「Source 대응표」 R12 대로 `base64url(HMAC-SHA256(결과 아이디, 열쇠))` 를 시험 안에서 직접 계산한다.
 * `grantOwnership` 은 부르지 않는다. 그 모듈이 vitest 에서 서는지 구현 몸체를 읽지 않고는 알 수 없기 때문이다.
 * 기존 소유자 판정이 이 값을 받아들이는지는 support-owner-cookie.test.ts 가 확인한다.
 * 열쇠는 시험 값(OWNER_SECRET_FOR_TESTS)이고 환경 변수 OWNER_SECRET 은 읽지도 쓰지도 않는다.
 * `getReportAccess().canView` 는 쿠키와 구매를 보지 않아 두 세션의 차이는 쿠키와 cookie 헤더가 있느냐뿐이다.
 *
 * `vi.mock` 은 호이스팅 때문에 지원 모듈이 대신 걸 수 없다. 세션을 고르는 시험 파일이 머리에 아래 줄을 복사한다.
 * page-env.ts 의 nextHeadersModule 줄 대신 쓴다. 상대 경로는 integration_test/acceptance/open-to-unlock/ 바로 아래 시험 파일 기준이다.
 *
 *   vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/sessions")).nextHeadersSessionModule);
 *
 * 시험은 beforeEach 에서 `useSession(sessionP())` 나 `useSession(SESSION_O)` 로 세션을 고른다. 고르지 않으면 세션 O 다.
 * 현재 세션은 이 모듈의 상태라 같은 시험 파일의 다음 시험으로 이어진다.
 */

import { createHmac } from "node:crypto";

import { FIXTURE_SUBJECTS } from "./fixtures";

/** 소유자 쿠키 값을 계산하는 시험용 열쇠다. 운영 열쇠가 아니다. */
export const OWNER_SECRET_FOR_TESTS = "open-to-unlock-test-owner-secret";

export interface BrowserSession {
  name: "O" | "P";
  cookies: Map<string, string>;
}

export function ownerCookieName(id: string): string {
  return `own_${id}`;
}

export function ownerCookieValue(id: string, secret: string = OWNER_SECRET_FOR_TESTS): string {
  return createHmac("sha256", secret).update(id).digest("base64url");
}

const FIXTURE_SUBJECT_IDS = Object.values(FIXTURE_SUBJECTS).flat();

/** 결제하지 않은 브라우저다. 쿠키가 없다. */
export const SESSION_O: BrowserSession = { name: "O", cookies: new Map() };

/** 결제한 브라우저다. 기본은 픽스처 subjectId 여섯 모두의 소유자 쿠키를 갖는다. */
export function sessionP(subjectIds: readonly string[] = FIXTURE_SUBJECT_IDS): BrowserSession {
  return { name: "P", cookies: new Map(subjectIds.map((id) => [ownerCookieName(id), ownerCookieValue(id)])) };
}

/** `이름=값` 을 `; ` 로 이은 cookie 헤더 값이다. 쿠키가 없으면 null 이다. */
export function cookieHeaderOf(session: BrowserSession): string | null {
  if (session.cookies.size === 0) return null;
  return [...session.cookies].map(([name, value]) => `${name}=${value}`).join("; ");
}

/** `init.headers` 에 세션의 cookie 헤더를 합쳐 `Request` 를 만든다. 쿠키가 있을 때만 헤더를 단다. */
export function requestOf(session: BrowserSession, url: string, init: RequestInit = {}): Request {
  const headers = new Headers(init.headers);
  const cookie = cookieHeaderOf(session);
  if (cookie !== null) headers.set("cookie", cookie);
  return new Request(url, { ...init, headers });
}

let current: BrowserSession = SESSION_O;

/** 이후 `next/headers` 대체가 낼 세션을 바꾼다. */
export function useSession(session: BrowserSession): void {
  current = session;
}

/** `vi.mock` 의 factory 가 돌려줄 모듈 값이다. `cookies()` 와 `headers()` 가 현재 세션의 쿠키를 낸다. 쿠키 쓰기와 지우기는 아무것도 하지 않는다. */
export const nextHeadersSessionModule = {
  cookies: async () => {
    const jar = current.cookies;
    return {
      get: (name: string) => (jar.has(name) ? { name, value: jar.get(name) } : undefined),
      getAll: () => [...jar].map(([name, value]) => ({ name, value })),
      has: (name: string) => jar.has(name),
      set: () => undefined,
      delete: () => undefined,
    };
  },
  headers: async () => {
    const headers = new Headers();
    const cookie = cookieHeaderOf(current);
    if (cookie !== null) headers.set("cookie", cookie);
    return headers;
  },
};
