// @vitest-environment node
import { createHmac } from "node:crypto";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// 루트 node_modules 에는 server-only 가 없고 apps/web 에만 있다. 실제 파일 경로로 대체한다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));

import { creatorCookieHeader, getCreatorCheck } from "../creator-check";

const KEY = "creator-check-test-key";
const ID = "r-main";

/** 구현을 거치지 않고 node:crypto 로 직접 계산한 소유 쿠키 한 항목이다. */
const cookieOf = (id: string): string => `own_${id}=${createHmac("sha256", KEY).update(id).digest("base64url")}`;

let savedSecret: string | undefined;
beforeEach(() => {
  savedSecret = process.env.OWNER_SECRET;
  process.env.OWNER_SECRET = KEY;
});
afterEach(() => {
  if (savedSecret === undefined) delete process.env.OWNER_SECRET;
  else process.env.OWNER_SECRET = savedSecret;
});

describe("창작자 판정", () => {
  const isCreator = (header: string | null) => getCreatorCheck().isCreator(ID, header);

  it("그 결과의 서명이 맞는 쿠키가 있으면 창작자다", async () => {
    expect(await isCreator(`theme=dark; ${cookieOf(ID)}`)).toBe(true);
  });

  it("쿠키 헤더가 없으면 창작자가 아니다", async () => {
    expect(await isCreator(null)).toBe(false);
  });

  it("다른 결과의 소유 쿠키만 있으면 창작자가 아니다", async () => {
    expect(await isCreator(cookieOf("r-other"))).toBe(false);
  });

  it("서명 마지막 글자가 한 글자 바뀐 쿠키는 창작자가 아니다", async () => {
    const cookie = cookieOf(ID);
    const tampered = `${cookie.slice(0, -1)}${cookie.endsWith("A") ? "Q" : "A"}`;
    expect(await isCreator(tampered)).toBe(false);
  });

  it("맞는 서명 뒤에 base64url 밖 글자를 붙인 쿠키는 창작자가 아니다", async () => {
    expect(await isCreator(`${cookieOf(ID)}!`)).toBe(false);
  });

  it("이름이 같은 쿠키가 둘이면 서명이 맞는 쪽이 하나라도 있을 때 창작자다", async () => {
    expect(await isCreator(`own_${ID}=틀린값; ${cookieOf(ID)}`)).toBe(true);
  });
});

describe("창작자 Cookie 헤더 만들기", () => {
  it("결과 둘의 소유 쿠키를 독립 계산한 값과 같은 순서로 이어 붙인다", async () => {
    expect(await creatorCookieHeader([ID, "r-other"])).toBe(`${cookieOf(ID)}; ${cookieOf("r-other")}`);
  });
});
