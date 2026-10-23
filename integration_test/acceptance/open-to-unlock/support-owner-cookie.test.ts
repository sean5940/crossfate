// @vitest-environment node
/**
 * 세션 P 도우미(sessions.ts)가 만든 소유자 쿠키를 기존 소유자 판정(@/lib/ownership 의 isOwner)이 받아들이는지 확인하는 파일이다.
 * 쿠키 값은 도우미가 시험 안에서 직접 계산하므로, 이 파일이 통과해야 세션 P 쿠키가 운영 쿠키와 같은 모양이라고 말할 수 있다.
 * 세션 O 와 다른 열쇠로 만든 쿠키를 거절하는 시험은, 판정이 쿠키 값을 실제로 검사한다는 대조다.
 * 열쇠는 따로 넣지 않는다. useSession 이 OWNER_SECRET 환경 변수를 도우미의 시험 열쇠(OWNER_SECRET_FOR_TESTS)로 두므로
 * 세 시험이 useSession 만으로 서는 것이 그 증거다. 열쇠가 없으면 세션 P 도 소유자로 읽히지 않는다는 대조 시험이 하나 더 있다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { ownerCookieName, ownerCookieValue, resetSession, SESSION_O, sessionP, useSession, type BrowserSession } from "./support/sessions";

// 루트 node_modules 에는 server-only 가 없고 apps/web 에만 있다. env.test.ts 와 같은 이유로 실제 파일 경로로 대체한다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/sessions")).nextHeadersSessionModule);

const RESULT_ID = "luck-subject-a";

afterEach(resetSession);

describe("env: 세션 P 쿠키와 기존 소유자 판정", () => {
  it("env: 세션 P 로 소유자 쿠키를 보내면 isOwner 가 그 결과 아이디에 true 를 돌려준다", async () => {
    useSession(sessionP([RESULT_ID]));
    const { isOwner } = await import("@/lib/ownership");

    expect(await isOwner(RESULT_ID)).toBe(true);
  });

  it("env: 세션 O 는 쿠키가 없어 isOwner 가 false 를 돌려준다", async () => {
    useSession(SESSION_O);
    const { isOwner } = await import("@/lib/ownership");

    expect(await isOwner(RESULT_ID)).toBe(false);
  });

  it("env: 다른 열쇠로 만든 쿠키를 보내면 isOwner 가 false 를 돌려준다", async () => {
    const forged: BrowserSession = {
      name: "P",
      cookies: new Map([[ownerCookieName(RESULT_ID), ownerCookieValue(RESULT_ID, "운영과 다른 열쇠")]]),
    };
    useSession(forged);
    const { isOwner } = await import("@/lib/ownership");

    expect(await isOwner(RESULT_ID)).toBe(false);
  });

  // useSession 이 둔 열쇠를 지운다. resetSession 이 afterEach 에서 처음 값으로 되돌리므로 다음 시험에 새지 않는다.
  it("env: OWNER_SECRET 이 없으면 세션 P 로 소유자 쿠키를 보내도 isOwner 가 false 를 돌려준다", async () => {
    useSession(sessionP([RESULT_ID]));
    delete process.env.OWNER_SECRET;
    const { isOwner } = await import("@/lib/ownership");

    expect(await isOwner(RESULT_ID)).toBe(false);
  });
});
