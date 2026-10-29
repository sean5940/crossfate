import { beforeEach, describe, expect, it, vi } from "vitest";

import { parseBirthFields } from "@/lib/parse";

import { fixtureJoinForm, ownershipCookieHeader } from "./fixtures";

// isOwner 는 next/headers 의 cookies() 로 Cookie 헤더를 읽는다. 시험이 헤더 문자열을 직접 넣는다.
const request = vi.hoisted(() => ({ cookieHeader: "" }));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const pair = request.cookieHeader.split("; ").find((item) => item.startsWith(`${name}=`));
      return pair ? { name, value: pair.slice(name.length + 1) } : undefined;
    },
  }),
}));

// Worker 밖이라 바인딩을 읽지 못하고 process.env.OWNER_SECRET 으로 넘어가야 한다.
vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: () => {
    throw new Error("Worker 밖");
  },
}));

// vi.mock 이 먼저 적용된 뒤 불러온다.
const { isOwner } = await import("@/lib/ownership");

beforeEach(() => {
  process.env.OWNER_SECRET = "OWNER_SECRET_FOR_TESTS";
  request.cookieHeader = "";
});

describe("소유 쿠키 시험 도우미", () => {
  it("r-a 의 헤더를 보내면 r-a 는 내 결과로 읽히고 r-b 는 내 결과가 아니다", async () => {
    request.cookieHeader = await ownershipCookieHeader(["r-a"]);

    expect(await isOwner("r-a")).toBe(true);
    expect(await isOwner("r-b")).toBe(false);
  });

  it("결과 id 둘로 만든 헤더를 보내면 두 결과가 모두 내 결과로 읽힌다", async () => {
    request.cookieHeader = await ownershipCookieHeader(["r-a", "r-b"]);

    expect(await isOwner("r-a")).toBe(true);
    expect(await isOwner("r-b")).toBe(true);
  });

  it("초대 폼 도우미가 채운 칸을 출생 입력으로 읽으면 성공한다", () => {
    const form = fixtureJoinForm({ requestId: "req-1", locale: "ko", birth: { year: 1990, month: 5, day: 7 } });

    const parsed = parseBirthFields({
      date: String(form.get("date")),
      time: "",
      unknownTime: form.get("unknownTime") === "on",
    });

    expect(parsed.ok).toBe(true);
  });
});
