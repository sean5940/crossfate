import { afterEach, describe, expect, it, vi } from "vitest";

const { readBoundEnv } = vi.hoisted(() => ({ readBoundEnv: vi.fn() }));
vi.mock("@/lib/payment/env", () => ({ readBoundEnv }));

import { getPortOneConfig } from "@/server/payment/portone-config";

afterEach(() => {
  readBoundEnv.mockReset();
  vi.unstubAllEnvs();
});

describe("getPortOneConfig", () => {
  it("국내 키만 있으면 엑심베이 키는 null 이다", () => {
    const config = getPortOneConfig({ PORTONE_STORE_ID: "store-1", PORTONE_CHANNEL_KEY: "ch-kr" });
    expect(config).toEqual({
      storeId: "store-1",
      channelKeys: { domestic: "ch-kr", eximbay: null },
    });
  });

  it("엑심베이 키가 빈 문자열이면 null 이다", () => {
    const config = getPortOneConfig({ PORTONE_CHANNEL_KEY: "ch-kr", PORTONE_EXIMBAY_CHANNEL_KEY: "" });
    expect(config.channelKeys.eximbay).toBeNull();
  });

  it("두 키가 모두 있으면 둘 다 담긴다", () => {
    const config = getPortOneConfig({
      PORTONE_STORE_ID: "store-1",
      PORTONE_CHANNEL_KEY: "ch-kr",
      PORTONE_EXIMBAY_CHANNEL_KEY: "ch-ex",
    });
    expect(config.channelKeys).toEqual({ domestic: "ch-kr", eximbay: "ch-ex" });
  });

  it("국내 키가 없으면 엑심베이 키가 있어도 던진다", () => {
    expect(() => getPortOneConfig({ PORTONE_EXIMBAY_CHANNEL_KEY: "ch-ex" })).toThrow();
  });

  it("국내 키가 빈 문자열이면 던진다", () => {
    expect(() => getPortOneConfig({ PORTONE_CHANNEL_KEY: "" })).toThrow();
  });

  it("스토어 아이디가 없으면 빈 문자열이다", () => {
    expect(getPortOneConfig({ PORTONE_CHANNEL_KEY: "ch-kr" }).storeId).toBe("");
  });

  it("env 를 넘기면 process.env 와 바인딩을 보지 않는다", () => {
    vi.stubEnv("PORTONE_CHANNEL_KEY", "from-process");
    readBoundEnv.mockReturnValue({ PORTONE_CHANNEL_KEY: "from-bound" });
    expect(getPortOneConfig({ PORTONE_CHANNEL_KEY: "from-arg" }).channelKeys.domestic).toBe("from-arg");
    expect(readBoundEnv).not.toHaveBeenCalled();
  });

  it("env 를 빼면 바인딩 값이 process.env 보다 먼저다", () => {
    vi.stubEnv("PORTONE_CHANNEL_KEY", "from-process");
    vi.stubEnv("PORTONE_EXIMBAY_CHANNEL_KEY", "ex-process");
    readBoundEnv.mockReturnValue({ PORTONE_CHANNEL_KEY: "from-bound" });
    const config = getPortOneConfig();
    expect(config.channelKeys).toEqual({ domestic: "from-bound", eximbay: "ex-process" });
  });

  it("Worker 밖에서 env 를 빼면 process.env 를 본다", () => {
    vi.stubEnv("PORTONE_CHANNEL_KEY", "from-process");
    readBoundEnv.mockReturnValue(null);
    expect(getPortOneConfig().channelKeys.domestic).toBe("from-process");
  });
});
