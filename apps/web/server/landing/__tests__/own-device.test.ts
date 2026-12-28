// @vitest-environment node
import { describe, expect, it } from "vitest";

import { GET } from "@/app/api/visit/mine/route";

import { isOwnDevice } from "../visit";

const ask = (query = "") => GET(new Request(`https://crossfate.app/api/visit/mine${query}`));

describe("운영자 기기를 방문 수에서 빼는 주소", () => {
  it("열면 1년짜리 쿠키를 두고 짧은 글 화면을 낸다", async () => {
    const response = ask();
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/html; charset=utf-8");
    expect(response.headers.get("set-cookie")).toBe("visit_mine=1; Max-Age=31536000; Path=/; HttpOnly; Secure; SameSite=Lax");
    expect(await response.text()).toContain("이 기기는 방문 수에서 빼요");
  });

  it("?off=1 이면 쿠키를 지운다", async () => {
    const response = ask("?off=1");
    expect(response.headers.get("set-cookie")).toBe("visit_mine=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Lax");
    expect(await response.text()).toContain("다시 세요");
  });

  it("둔 쿠키를 기록하는 쪽이 알아본다", () => {
    expect(isOwnDevice(ask().headers.get("set-cookie")!.split(";")[0]!)).toBe(true);
    expect(isOwnDevice(ask("?off=1").headers.get("set-cookie")!.split(";")[0]!)).toBe(false);
  });

  it.each(["", "?off=1"])("저장되지도 검색에 잡히지도 않는다(%j)", async (query) => {
    const response = ask(query);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(await response.text()).toContain('<meta name="robots" content="noindex,nofollow">');
  });
});
