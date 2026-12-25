// @vitest-environment node
import { readFileSync, readdirSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import { tooMany, visitorNetwork, type RateLimiter } from "../guard";

vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: () => {
    throw new Error("Worker 밖입니다");
  },
}));

const from = (address?: string) =>
  new Request("https://crossfate.app/api/bell", { method: "POST", headers: address === undefined ? {} : { "cf-connecting-ip": address } });

afterEach(() => {
  vi.restoreAllMocks();
});

describe("접속 주소를 세는 열쇠", () => {
  it.each([
    ["203.0.113.7", "203.0.113.7"],
    ["2001:db8:1:2:3:4:5:6", "2001:db8:1:2"],
    ["2001:0DB8:0001:0002:ffff::1", "2001:db8:1:2"],
    ["2001:db8::1", "2001:db8:0:0"],
    ["2001:db8:1::", "2001:db8:1:0"],
    ["::1", "0:0:0:0"],
    ["::ffff:203.0.113.7", "203.0.113.7"],
  ])("%s 는 %s 로 센다", (address, key) => {
    expect(visitorNetwork(address)).toBe(key);
  });

  it("쓰는 자리마다 따로 센다", async () => {
    const limit = vi.fn<RateLimiter["limit"]>(async () => ({ success: true }));
    await tooMany(from("203.0.113.7"), "wish", { limit });
    await tooMany(from("2001:db8:1:2:3:4:5:6"), "room", { limit });
    expect(limit.mock.calls).toEqual([[{ key: "wish:203.0.113.7" }], [{ key: "room:2001:db8:1:2" }]]);
  });
});

describe("막기", () => {
  it("바인딩이 막으면 막고, 바인딩이나 주소가 없으면 통과시킨다", async () => {
    const full: RateLimiter = { limit: async () => ({ success: false }) };
    expect(await tooMany(from("203.0.113.7"), "wish", full)).toBe(true);
    expect(await tooMany(from(), "wish", full)).toBe(false);
    expect(await tooMany(from("203.0.113.7"), "wish")).toBe(false);
  });

  it("바인딩이 던지면 통과시키고 접속 주소를 로그에 남기지 않는다", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const broken: RateLimiter = { limit: async ({ key }) => Promise.reject(new Error(key)) };
    expect(await tooMany(from("203.0.113.7"), "wish", broken)).toBe(false);
    expect(warn).toHaveBeenCalledOnce();
    expect(JSON.stringify(warn.mock.calls)).not.toContain("203.0.113.7");
  });
});

/** 두 스위치가 꺼져 있는 동안의 약속이다. 배포 도구가 migrations 의 파일을 모두 운영 DB 에 적용하므로 표를 거기 두면 안 된다. 켜는 PR 이 이 시험을 바꾼다. */
it("승인 전에는 종의 표와 요청 수 바인딩이 배포에 실리지 않는다", () => {
  const web = new URL("../../../", import.meta.url);
  expect(readFileSync(new URL("wrangler.jsonc", web), "utf8")).not.toMatch(/BELL_GUARD|BELL_WISH_LINE|BELL_TOGETHER/);
  const migrations = new URL("migrations/", web);
  const files = readdirSync(migrations);
  expect(files.length).toBeGreaterThan(0);
  expect(files.filter((file) => /bell/i.test(file + readFileSync(new URL(file, migrations), "utf8")))).toEqual([]);
});
