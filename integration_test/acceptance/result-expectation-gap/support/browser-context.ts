/**
 * 결과를 만든 브라우저(창작자)와 다른 브라우저 문맥을 시험 안에서 흉내 내는 도우미다.
 *
 * 창작자 Cookie 헤더는 `creatorCookieHeader` 를 부르지 않고 직접 계산한다. 앞 에픽 sessions.ts 와 같은 방식이다.
 * 결과 id 마다 `own_<id>=base64url(HMAC-SHA256(id, 시험 열쇠))` 를 `; ` 로 잇는다.
 * 구현된 `creatorCookieHeader([id])` 와 같은 값인지는 TC 한 곳에서 견준다.
 * `getCreatorCheck` 는 대체하지 않으므로 실제 검증이 `useOwnerSecret()` 로 둔 시험 열쇠로 돈다.
 *
 * 다른 브라우저 문맥은 셋이다.
 * (가) none: 쿠키 없음. (나) other-result: 다른 결과 `r-other` 의 소유 쿠키. (다) tampered: 창작자 쿠키 값의 마지막 글자 하나를 바꾼 값.
 *
 * `vi.mock` 은 호이스팅 때문에 factory 가 시험 파일 변수를 못 본다. 시험 파일은 머리에 아래 줄을 복사한다.
 * 상대 경로는 integration_test/acceptance/result-expectation-gap/ 바로 아래 시험 파일 기준이다.
 *
 *   vi.mock("@/server/result-view/request-cookie", async () => (await import("./support/browser-context")).requestCookieModule);
 *
 * 시험은 beforeEach 에서 `useBrowserContext(ctx)` 로 문맥을 고르고 `useOwnerSecret()` 로 열쇠를 둔다.
 * 고르지 않으면 쿠키는 null 이다. 열쇠는 `afterEach(restoreOwnerSecret)` 로 되돌린다.
 */

import { OWNER_SECRET_FOR_TESTS, ownerCookieName, ownerCookieValue } from "../../open-to-unlock/support/sessions";

export type BrowserContext = { name: "creator" | "none" | "other-result" | "tampered"; cookie: string | null };

/** 결과 id 마다 소유 쿠키를 `; ` 로 이은 cookie 헤더 값이다. */
export function creatorCookieHeaderFor(ids: readonly string[]): string {
  return ids.map((id) => `${ownerCookieName(id)}=${ownerCookieValue(id, OWNER_SECRET_FOR_TESTS)}`).join("; ");
}

/**
 * 마지막 글자 하나만 다른 글자로 바꾼다(`A` 면 `Q`, 아니면 `A`). base64url 문자라 꼴은 유효하다.
 * 32바이트 HMAC 의 base64url 43번째 글자는 아래 2비트가 버려지는 채움 비트다.
 * `A`(000000)를 `B`(000001)로 바꾸면 디코드한 바이트가 같아 바이트 비교 검증을 통과해 버리므로
 * 위쪽 비트가 다른 `Q`(010000)를 쓴다. `A` 와 다른 마지막 글자는 위쪽 4비트 중 하나가 서 있어 `A` 로 바꾸면 바이트가 달라진다.
 */
export function tamperLastChar(header: string): string {
  const last = header.slice(-1);
  return `${header.slice(0, -1)}${last === "A" ? "Q" : "A"}`;
}

export function creatorContext(resultId: string): BrowserContext {
  return { name: "creator", cookie: creatorCookieHeaderFor([resultId]) };
}

export function otherBrowserContexts(resultId: string): BrowserContext[] {
  return [
    { name: "none", cookie: null },
    { name: "other-result", cookie: creatorCookieHeaderFor(["r-other"]) },
    { name: "tampered", cookie: tamperLastChar(creatorCookieHeaderFor([resultId])) },
  ];
}

let current: BrowserContext | null = null;

/** 이후 `readRequestCookieHeader()` 가 낼 문맥을 바꾼다. */
export function useBrowserContext(context: BrowserContext | null): void {
  current = context;
}

/** `vi.mock` 의 factory 가 돌려줄 모듈 값이다. */
export const requestCookieModule = {
  readRequestCookieHeader: async (): Promise<string | null> => current?.cookie ?? null,
};

/** useOwnerSecret 이 OWNER_SECRET 을 처음 바꾸기 직전의 값이다. 바꾼 적이 없으면 null 이다. */
let savedOwnerSecret: { value: string | undefined } | null = null;

/** OWNER_SECRET 을 시험 열쇠로 둔다. 되돌리는 것은 restoreOwnerSecret 이다. */
export function useOwnerSecret(): void {
  if (savedOwnerSecret === null) savedOwnerSecret = { value: process.env.OWNER_SECRET };
  process.env.OWNER_SECRET = OWNER_SECRET_FOR_TESTS;
}

/** OWNER_SECRET 과 현재 문맥을 처음으로 되돌린다. 처음에 없었으면 키를 지운다. */
export function restoreOwnerSecret(): void {
  current = null;
  if (savedOwnerSecret === null) return;
  if (savedOwnerSecret.value === undefined) delete process.env.OWNER_SECRET;
  else process.env.OWNER_SECRET = savedOwnerSecret.value;
  savedOwnerSecret = null;
}
