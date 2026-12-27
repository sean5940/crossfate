import { afterEach, describe, expect, it, vi } from "vitest";

import { snapKeyOf } from "../snap-key";

const bound = vi.hoisted(() => ({ env: null as Record<string, unknown> | null }));
vi.mock("@/lib/payment/env", () => ({ readBoundEnv: () => bound.env }));

const ENV = { OWNER_SECRET: "front-test-secret", AGE_GATE_KO: "on", ENABLED_LOCALES: "ko,en" };

afterEach(() => {
  vi.unstubAllEnvs();
  bound.env = null;
});

describe("저장본 열쇠", () => {
  it("빌드 번호나 운영 값이 하나라도 바뀌면 달라진다", async () => {
    const base = await snapKeyOf("build-a", ENV);
    expect(base).toMatch(/^[0-9a-f]{32}$/);
    const others = await Promise.all([
      snapKeyOf("build-b", ENV),
      snapKeyOf("build-a", { ...ENV, AGE_GATE_KO: "off" }),
      snapKeyOf("build-a", { ...ENV, NEW_SWITCH: "on" }),
      snapKeyOf("build-a", { ...ENV, NEW_SWITCH: "" }),
      snapKeyOf("build-a", { OWNER_SECRET: ENV.OWNER_SECRET, ENABLED_LOCALES: ENV.ENABLED_LOCALES }),
      snapKeyOf("build-a", { ...ENV, OWNER_SECRET: "other" }),
    ]);
    expect(new Set([base, ...others]).size).toBe(7);
  });

  it("값이 놓인 차례와 글자가 아닌 바인딩은 열쇠를 바꾸지 않는다", async () => {
    const shuffled = { ENABLED_LOCALES: "ko,en", DB: { prepare() {} }, AGE_GATE_KO: "on", OWNER_SECRET: "front-test-secret" };
    expect(await snapKeyOf("build-a", shuffled)).toBe(await snapKeyOf("build-a", ENV));
  });

  it("빌드 번호나 서명 값이 없으면 열쇠를 만들지 않는다", async () => {
    expect(await snapKeyOf(undefined, ENV)).toBeNull();
    expect(await snapKeyOf("", ENV)).toBeNull();
    expect(await snapKeyOf("build-a", { AGE_GATE_KO: "on" })).toBeNull();
    expect(await snapKeyOf("build-a", null)).toBeNull();
  });

  it("주소는 빌드 번호와 열쇠만 내고 운영 값은 내지 않는다", async () => {
    const { GET } = await import("@/app/api/snap-key/route");
    vi.stubEnv("NEXT_BUILD_ID", "build-a");
    bound.env = ENV;
    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    const text = await response.text();
    expect(JSON.parse(text)).toEqual({ build: "build-a", key: await snapKeyOf("build-a", ENV) });
    for (const value of [ENV.OWNER_SECRET, "AGE_GATE_KO"]) expect(text).not.toContain(value);

    bound.env = {};
    expect((await GET()).status).toBe(503);
  });
});
