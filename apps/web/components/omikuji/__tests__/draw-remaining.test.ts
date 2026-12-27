/** 미리 받아 둔 산통 화면이 뽑기 전 횟수를 들고 있어도 마지막 응답의 값을 보이는지 본다. */
import { beforeEach, describe, expect, it, vi } from "vitest";

const TODAY = "2026-12-31";
const BEFORE = { remaining: 3, lastResultPath: null };

let client: typeof import("../draw-client");

beforeEach(async () => {
  vi.resetModules();
  client = await import("../draw-client");
});

describe("latestRemaining", () => {
  it("이 탭에서 뽑은 적이 없으면 화면이 받은 값 그대로다", () => {
    expect(client.latestRemaining(BEFORE, TODAY, "ko")).toEqual(BEFORE);
  });

  it("뽑은 뒤에는 응답이 알려 준 횟수를 쓴다", () => {
    client.rememberRemaining({ kstDay: TODAY, remaining: 2, lastResultPath: null });
    expect(client.latestRemaining(BEFORE, TODAY, "ko")).toEqual({ remaining: 2, lastResultPath: null });
  });

  it("다 뽑았으면 마지막 결과 주소를 보는 언어로 준다", () => {
    client.rememberRemaining({ kstDay: TODAY, remaining: 0, lastResultPath: "/santong/result/2026-12-31/3" });
    expect(client.latestRemaining(BEFORE, TODAY, "ko").lastResultPath).toBe("/santong/result/2026-12-31/3");
    expect(client.latestRemaining(BEFORE, TODAY, "en")).toEqual({ remaining: 0, lastResultPath: "/en/santong/result/2026-12-31/3" });
  });

  it("다른 탭에서 더 뽑아 화면 쪽이 더 적으면 화면 값을 쓴다", () => {
    client.rememberRemaining({ kstDay: TODAY, remaining: 2, lastResultPath: null });
    expect(client.latestRemaining({ remaining: 1, lastResultPath: null }, TODAY, "ko").remaining).toBe(1);
  });

  it("날이 바뀌면 어제 응답을 쓰지 않는다", () => {
    client.rememberRemaining({ kstDay: TODAY, remaining: 0, lastResultPath: "/santong/result/2026-12-31/3" });
    expect(client.latestRemaining(BEFORE, "2027-01-01", "ko")).toEqual(BEFORE);
  });
});
