/**
 * 초대 입력 지문을 본다(ADR-0060 2.2 의 2).
 * 같은 값이면 키 순서와 상관없이 같은 지문이고 한 칸만 달라도 다른 지문이다. 지문에는 원문 값이 남지 않는다.
 */

import { describe, expect, it } from "vitest";

import { inviteInputKey } from "@/lib/invite/submission";

const P2 = { date: "1985-11-03", time: "", gender: "", nickname: "" };

describe("inviteInputKey", () => {
  it("v1: 뒤에 sha256 hex 64자가 붙는 꼴이다", async () => {
    expect(await inviteInputKey(P2)).toMatch(/^v1:[0-9a-f]{64}$/);
  });

  it("키 순서만 바꾼 값은 같은 지문이다", async () => {
    const reordered = Object.fromEntries(Object.entries(P2).reverse());
    expect(await inviteInputKey(reordered)).toBe(await inviteInputKey(P2));
  });

  it("생년월일 밖 한 칸만 달라도 다른 지문이다", async () => {
    const [plain, nick, time] = await Promise.all([
      inviteInputKey(P2),
      inviteInputKey({ ...P2, nickname: "QA세번째" }),
      inviteInputKey({ ...P2, time: "08:30" }),
    ]);
    expect(new Set([plain, nick, time]).size).toBe(3);
  });

  it("값을 바꾸지 않고 칸 이름만 바꿔도 다른 지문이다", async () => {
    expect(await inviteInputKey({ a: "1", b: "" })).not.toBe(await inviteInputKey({ a: "", b: "1" }));
  });

  it("지문 글에 생년월일 원문이 없다", async () => {
    const key = await inviteInputKey({ ...P2, time: "08:30", nickname: "별빛테스트" });
    for (const needle of ["1985-11-03", "19851103", "08:30", "별빛테스트"]) expect(key).not.toContain(needle);
  });
});
