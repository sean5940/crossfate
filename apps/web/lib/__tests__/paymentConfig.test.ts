import { describe, expect, it } from "vitest";

import { pickPaymentEnv, resolvePaymentConfig } from "../payment/config";

// 테스트용 가짜 값. 실제 비밀이 아니다.
const FULL = {
  PORTONE_API_SECRET: "api-secret",
  PORTONE_WEBHOOK_SECRET: "whsec_abc",
  PORTONE_STORE_ID: "store-1",
  PORTONE_CHANNEL_KEY: "channel-1",
};

const OUTSIDE = { inWorker: false };
const WORKER = { inWorker: true };

const ALL_MISSING = [
  "PORTONE_API_SECRET",
  "PORTONE_WEBHOOK_SECRET",
  "PORTONE_STORE_ID",
  "PORTONE_CHANNEL_KEY",
];

describe("resolvePaymentConfig", () => {
  it("Worker 밖에서 포트원 값이 하나도 없으면 개발용으로 간다", () => {
    expect(resolvePaymentConfig({}, OUTSIDE)).toEqual({ mode: "dev" });
  });

  it("Worker 밖에서 빈 문자열만 있는 값은 없는 값으로 보고 개발용으로 간다", () => {
    const blank = {
      PORTONE_API_SECRET: "",
      PORTONE_WEBHOOK_SECRET: "",
      PORTONE_STORE_ID: "",
      PORTONE_CHANNEL_KEY: "",
    };
    expect(resolvePaymentConfig(blank, OUTSIDE)).toEqual({ mode: "dev" });
  });

  // 운영 비밀을 빠뜨린 채 배포하면 리포트가 공짜로 열리던 구멍이다.
  it("Worker 에서 포트원 값이 하나도 없고 PAYMENT_MODE 도 없으면 개발용으로 물러서지 않고 네 값 모두 빠졌다고 막는다", () => {
    expect(resolvePaymentConfig({}, WORKER)).toEqual({
      mode: "misconfigured",
      missing: ALL_MISSING,
    });
  });

  it("Worker 에서 PAYMENT_MODE 가 dev 가 아니면 개발용으로 가지 않는다", () => {
    expect(resolvePaymentConfig({ PAYMENT_MODE: "DEV" }, WORKER).mode).toBe("misconfigured");
    expect(resolvePaymentConfig({ PAYMENT_MODE: "" }, WORKER).mode).toBe("misconfigured");
  });

  it("Worker 에서도 PAYMENT_MODE 가 dev 이고 포트원 값이 하나도 없으면 개발용으로 간다", () => {
    expect(resolvePaymentConfig({ PAYMENT_MODE: "dev" }, WORKER)).toEqual({ mode: "dev" });
  });

  it("PAYMENT_MODE 가 dev 여도 포트원 값이 일부 있으면 개발용으로 가지 않고 막는다", () => {
    expect(
      resolvePaymentConfig({ ...FULL, PORTONE_CHANNEL_KEY: undefined, PAYMENT_MODE: "dev" }, WORKER),
    ).toEqual({ mode: "misconfigured", missing: ["PORTONE_CHANNEL_KEY"] });
  });

  it("PAYMENT_MODE 가 dev 여도 포트원 값이 모두 있으면 포트원으로 간다", () => {
    expect(resolvePaymentConfig({ ...FULL, PAYMENT_MODE: "dev" }, WORKER).mode).toBe("portone");
  });

  it("네 값이 모두 있으면 포트원이고 채널 종류는 LIVE 다", () => {
    const config = resolvePaymentConfig(FULL, WORKER);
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
    expect(resolvePaymentConfig({ ...FULL, PORTONE_CHANNEL_KEY: undefined }, OUTSIDE)).toEqual({
      mode: "misconfigured",
      missing: ["PORTONE_CHANNEL_KEY"],
    });
  });

  it("값 하나가 빈 문자열이면 빠진 것으로 보고 막는다", () => {
    expect(resolvePaymentConfig({ ...FULL, PORTONE_API_SECRET: "" }, OUTSIDE)).toEqual({
      mode: "misconfigured",
      missing: ["PORTONE_API_SECRET"],
    });
  });

  it("채널 종류가 정확히 TEST 일 때만 TEST 로 받는다", () => {
    const test = resolvePaymentConfig({ ...FULL, PORTONE_CHANNEL_TYPE: "TEST" }, OUTSIDE);
    const lower = resolvePaymentConfig({ ...FULL, PORTONE_CHANNEL_TYPE: "test" }, OUTSIDE);
    expect(test).toMatchObject({ mode: "portone", channelType: "TEST" });
    expect(lower).toMatchObject({ mode: "portone", channelType: "LIVE" });
  });

  it("Worker 밖에서 채널 종류만 있고 네 값이 없으면 개발용으로 간다", () => {
    expect(resolvePaymentConfig({ PORTONE_CHANNEL_TYPE: "TEST" }, OUTSIDE)).toEqual({
      mode: "dev",
    });
  });
});

describe("pickPaymentEnv", () => {
  // .env.production 은 빌드 때 Worker 번들에 구워져 process.env 로 들어온다.
  // 거기에 PAYMENT_MODE=dev 가 섞여도 운영이 개발용으로 열리면 안 된다.
  it("Worker 에서는 process.env 의 PAYMENT_MODE 를 무시하고 바인딩 값만 본다", () => {
    const env = pickPaymentEnv({}, { PAYMENT_MODE: "dev" });
    expect(env.PAYMENT_MODE).toBeUndefined();
    expect(pickPaymentEnv({ PAYMENT_MODE: "dev" }, {}).PAYMENT_MODE).toBe("dev");
  });

  it("바인딩이 비어 있으면 포트원 값은 process.env 에서 읽는다", () => {
    const env = pickPaymentEnv({ PORTONE_API_SECRET: "" }, { PORTONE_API_SECRET: "from-env" });
    expect(env.PORTONE_API_SECRET).toBe("from-env");
  });

  it("Worker 밖에서는 process.env 의 값을 그대로 읽는다", () => {
    const env = pickPaymentEnv(null, { PORTONE_STORE_ID: "store-env", PAYMENT_MODE: "dev" });
    expect(env.PORTONE_STORE_ID).toBe("store-env");
  });
});
