/**
 * 환경 값으로 결제 방식을 고른다.
 *
 * 포트원 값 네 개가 모두 없으면 개발용, 모두 있으면 포트원이다. 일부만 있으면
 * 개발용으로 물러서지 않고 막는다. 값 하나를 빠뜨린 운영에서 리포트가 공짜로
 * 열리는 사고를 막으려는 규칙이다.
 */

export interface PaymentEnv {
  PORTONE_API_SECRET?: string;
  PORTONE_WEBHOOK_SECRET?: string;
  PORTONE_STORE_ID?: string;
  PORTONE_CHANNEL_KEY?: string;
  PORTONE_CHANNEL_TYPE?: string;
}

export type PaymentConfig =
  | { mode: "dev" }
  | {
      mode: "portone";
      apiSecret: string;
      webhookSecret: string;
      storeId: string;
      channelKey: string;
      channelType: "LIVE" | "TEST";
    }
  | { mode: "misconfigured"; missing: string[] };

const REQUIRED = [
  "PORTONE_API_SECRET",
  "PORTONE_WEBHOOK_SECRET",
  "PORTONE_STORE_ID",
  "PORTONE_CHANNEL_KEY",
] as const;

export function resolvePaymentConfig(env: PaymentEnv): PaymentConfig {
  const missing = REQUIRED.filter((name) => !env[name]);
  if (missing.length === REQUIRED.length) return { mode: "dev" };
  if (missing.length > 0) return { mode: "misconfigured", missing };

  return {
    mode: "portone",
    apiSecret: env.PORTONE_API_SECRET!,
    webhookSecret: env.PORTONE_WEBHOOK_SECRET!,
    storeId: env.PORTONE_STORE_ID!,
    channelKey: env.PORTONE_CHANNEL_KEY!,
    channelType: env.PORTONE_CHANNEL_TYPE === "TEST" ? "TEST" : "LIVE",
  };
}
