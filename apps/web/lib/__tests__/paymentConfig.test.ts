import { describe, expect, it } from "vitest";

import { resolvePaymentConfig } from "../payment/config";

// 테스트용 가짜 값. 실제 비밀이 아니다.
const FULL = {
  PORTONE_API_SECRET: "api-secret",
  PORTONE_WEBHOOK_SECRET: "whsec_abc",
  PORTONE_STORE_ID: "store-1",
  PORTONE_CHANNEL_KEY: "channel-1",
};

describe("resolvePaymentConfig", () => {
  it("포트원 값이 하나도 없으면 개발용으로 간다", () => {
    expect(resolvePaymentConfig({})).toEqual({ mode: "dev" });
  });

  it("빈 문자열만 있는 값은 없는 값으로 보고 개발용으로 간다", () => {
    const blank = {
      PORTONE_API_SECRET: "",
      PORTONE_WEBHOOK_SECRET: "",
      PORTONE_STORE_ID: "",
      PORTONE_CHANNEL_KEY: "",
    };
    expect(resolvePaymentConfig(blank)).toEqual({ mode: "dev" });
  });

  it("네 값이 모두 있으면 포트원이고 채널 종류는 LIVE 다", () => {
    const config = resolvePaymentConfig(FULL);
    expect(config).toEqual({
      mode: "portone",
      apiSecret: "api-secret",
      webhookSecret: "whsec_abc",
      storeId: "store-1",
      channelKey: "channel-1",
      channelType: "LIVE",
    });
  });

  it("값 하나가 빠지면 개발용으로 물러서지 않고 빠진 값 이름을 낸다", () => {
    expect(resolvePaymentConfig({ ...FULL, PORTONE_CHANNEL_KEY: undefined })).toEqual({
      mode: "misconfigured",
      missing: ["PORTONE_CHANNEL_KEY"],
    });
  });

  it("값 하나가 빈 문자열이면 빠진 것으로 보고 막는다", () => {
    expect(resolvePaymentConfig({ ...FULL, PORTONE_API_SECRET: "" })).toEqual({
      mode: "misconfigured",
      missing: ["PORTONE_API_SECRET"],
    });
  });

  it("채널 종류가 정확히 TEST 일 때만 TEST 로 받는다", () => {
    const test = resolvePaymentConfig({ ...FULL, PORTONE_CHANNEL_TYPE: "TEST" });
    const lower = resolvePaymentConfig({ ...FULL, PORTONE_CHANNEL_TYPE: "test" });
    expect(test).toMatchObject({ mode: "portone", channelType: "TEST" });
    expect(lower).toMatchObject({ mode: "portone", channelType: "LIVE" });
  });

  it("채널 종류만 있고 네 값이 없으면 개발용으로 간다", () => {
    expect(resolvePaymentConfig({ PORTONE_CHANNEL_TYPE: "TEST" })).toEqual({ mode: "dev" });
  });
});
