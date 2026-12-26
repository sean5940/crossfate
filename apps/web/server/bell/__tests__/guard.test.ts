// @vitest-environment node
import { readFileSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import { praysTooOften, tooMany, visitorNetwork, type RateLimiter } from "../guard";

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
    await praysTooOften(from("203.0.113.7"), "wishid000001", { limit });
    expect(limit.mock.calls).toEqual([[{ key: "wish:203.0.113.7" }], [{ key: "room:2001:db8:1:2" }], [{ key: "pray:203.0.113.7:wishid000001" }]]);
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

it("운영·개발·미리보기 Worker 가 같은 한도를 서로 다른 통에 센다", () => {
  // wrangler.jsonc 는 줄 머리 주석만 쓴다.
  const text = readFileSync(new URL("../../../wrangler.jsonc", import.meta.url), "utf8").replace(/^\s*\/\/.*$/gm, "");
  const { ratelimits, env, ...rest } = JSON.parse(text) as { ratelimits: unknown; env: Record<string, { ratelimits?: unknown }> };
  const guard = (bell: string, pray: string) => [
    { name: "BELL_GUARD", namespace_id: bell, simple: { limit: 60, period: 60 } },
    { name: "PRAY_GUARD", namespace_id: pray, simple: { limit: 5, period: 60 } },
  ];
  expect([ratelimits, env.dev?.ratelimits, env.preview?.ratelimits]).toEqual([guard("3301", "3304"), guard("3302", "3305"), guard("3303", "3306")]);
  // 두 스위치를 여기 적으면 배포할 때마다 비밀값과 부딪힌다. 켜고 끄는 일은 비밀값으로만 한다.
  expect(JSON.stringify([rest, env])).not.toMatch(/BELL_WISH_LINE|BELL_TOGETHER/);
});
