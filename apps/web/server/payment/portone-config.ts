import { readBoundEnv } from "@/lib/payment/env";

// 시그니처는 ADR-0013 6절 그대로.
export interface PortOneConfig {
  storeId: string;
  channelKeys: { domestic: string; eximbay: string | null };
}

/**
 * 포트원 설정을 읽는다. 요청을 처리하는 함수 안에서만 부른다(모듈 최상위에서 부르면 키 없이 하는 빌드가 던진다).
 * `env` 를 넘기면 그 값만 보고(시험용), 빼면 Worker 바인딩을 먼저 보고 없으면 `process.env` 를 본다.
 * 국내 채널 키가 비었으면 던지고 엑심베이 채널 키가 비었으면 null 이다.
 */
export function getPortOneConfig(env?: Record<string, string | undefined>): PortOneConfig {
  const bound = env ? null : readBoundEnv();
  const read = (name: string): string =>
    env ? (env[name] ?? "") : bound?.[name] || process.env[name] || "";

  const domestic = read("PORTONE_CHANNEL_KEY");
  if (!domestic) {
    throw new Error("PORTONE_CHANNEL_KEY 가 비어 있습니다");
  }
  return {
    storeId: read("PORTONE_STORE_ID"),
    channelKeys: { domestic, eximbay: read("PORTONE_EXIMBAY_CHANNEL_KEY") || null },
  };
}

export const TEST_PORTONE_CONFIG: PortOneConfig = {
  storeId: "store-test",
  channelKeys: { domestic: "channel-domestic-test", eximbay: "channel-eximbay-test" },
};

export const TEST_PORTONE_CONFIG_NO_EXIMBAY: PortOneConfig = {
  storeId: "store-test",
  channelKeys: { domestic: "channel-domestic-test", eximbay: null },
};
