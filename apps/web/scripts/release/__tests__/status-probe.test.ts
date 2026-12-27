import { afterEach, describe, expect, it, vi } from "vitest";

import { landingDecision } from "../../../server/landing/decide.ts";
import { statusProbe } from "../cli.ts";

afterEach(() => vi.unstubAllGlobals());

describe("배포 감시의 요청", () => {
  it("착지 기록에서 빠지는 표지를 달고 상태만 돌려준다", async () => {
    const seen: Request[] = [];
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      seen.push(new Request(url, init));
      return new Response("<html></html>", { status: 503, headers: { "content-type": "text/html" } });
    });

    expect(await statusProbe.get("https://crossfate.app/guides")).toBe(503);

    const page = new Response("<html></html>", { headers: { "content-type": "text/html; charset=utf-8" } });
    const decision = landingDecision(seen[0]!, page, { checkHost: true, isLandingHost: () => true });
    expect(decision).toEqual({ record: false, reason: "smoke" });
  });

  it("뒤를 볼 때만 저장본을 건너뛰는 표지를 달고 앞단이 낸 오류를 가려 준다", async () => {
    const seen: Request[] = [];
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      seen.push(new Request(url, init));
      return new Response("", { status: 502, headers: { "x-crossfate-front-error": "1" } });
    });
    const reply = { status: 502, frontError: true };
    expect(await statusProbe.get("https://crossfate.app/", { live: true })).toEqual(reply);
    expect(await statusProbe.get("https://crossfate.app/", { live: false })).toEqual(reply);
    expect(seen.map((request) => request.headers.get("x-crossfate-live"))).toEqual(["1", null]);
  });

  it("닿지 못하면 null 이다", async () => {
    vi.stubGlobal("fetch", async () => {
      throw new Error("끊김");
    });
    expect(await statusProbe.get("https://crossfate.app/")).toBeNull();
  });
});
