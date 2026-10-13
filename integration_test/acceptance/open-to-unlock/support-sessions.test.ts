// @vitest-environment node
/**
 * 세션 도우미(sessions.ts)가 약속한 대로 동작하는지 확인하는 파일이다.
 * 소유자 쿠키 값의 계산 방식, 세션 P 가 갖는 쿠키, 세션을 고르지 않았을 때의 기본 세션을 본다.
 */

import { describe, expect, it, vi } from "vitest";

import { ownerCookieValue, sessionP } from "./support/sessions";

describe("env: 소유자 쿠키 값", () => {
  it("env: 결과 아이디가 다르면 쿠키 값이 다르다", () => {
    expect(ownerCookieValue("luck-subject-a")).not.toBe(ownerCookieValue("luck-subject-b"));
  });

  it("env: 열쇠가 다르면 같은 결과 아이디라도 쿠키 값이 다르다", () => {
    expect(ownerCookieValue("luck-subject-a", "열쇠 하나")).not.toBe(ownerCookieValue("luck-subject-a", "열쇠 둘"));
  });

  // HMAC-SHA256(열쇠 "key", 메시지 "The quick brown fox jumps over the lazy dog") 의 알려진 값을 base64url 로 옮긴 문자열이다. 일반 base64 라면 + 와 = 가 든다.
  it("env: 알려진 HMAC-SHA256 예시의 쿠키 값은 패딩 없는 base64url 문자열이다", () => {
    const value = ownerCookieValue("The quick brown fox jumps over the lazy dog", "key");

    expect(value).toBe("97yD9DBThCSxMpjmqm-xQ-9NWaFJRhdZl0edvC0aPNg");
  });
});

describe("env: 세션 P·O 기본값", () => {
  it("env: sessionP() 를 인자 없이 부르면 픽스처 subjectId 여섯 모두의 소유자 쿠키를 갖는다", () => {
    const names = [...sessionP().cookies.keys()];

    expect(names).toEqual([
      "own_luck-subject-a",
      "own_luck-subject-b",
      "own_luck-subject-c",
      "own_match-subject-a",
      "own_match-subject-b",
      "own_match-subject-c",
    ]);
  });

  it("env: sessionP 에 subjectId 를 넘기면 그 결과의 쿠키만 갖는다", () => {
    const names = [...sessionP(["match-subject-b"]).cookies.keys()];

    expect(names).toEqual(["own_match-subject-b"]);
  });

  it("env: 세션을 고르지 않으면 cookies() 와 headers() 에 소유자 쿠키가 없다", async () => {
    vi.resetModules();
    const { nextHeadersSessionModule } = await import("./support/sessions");

    const cookie = (await nextHeadersSessionModule.cookies()).get("own_luck-subject-a");
    const header = (await nextHeadersSessionModule.headers()).get("cookie");

    expect(cookie).toBeUndefined();
    expect(header).toBeNull();
  });
});
