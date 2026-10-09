/**
 * 환경 값으로 결제 방식을 고른다.
 *
 * 포트원 값 네 개가 모두 있으면 포트원이다. 일부만 있으면 막는다. 값이 하나도 없을 때
 * 개발용(돈을 받지 않고 열어 줌)으로 가는 경우는 둘뿐이다. Worker 밖(로컬 `next dev`)이거나,
 * Worker 안이어도 바인딩에 `PAYMENT_MODE=dev` 를 명시한 때다. 그 밖에 값이 없으면
 * 비밀을 빠뜨린 배포로 보고 막는다. 운영·개발 서버에서 리포트가 공짜로 열리는 사고를
 * 막으려는 규칙이다.
 */

export interface PaymentEnv {
  PORTONE_API_SECRET?: string;
  PORTONE_WEBHOOK_SECRET?: string;
  PORTONE_STORE_ID?: string;
  PORTONE_CHANNEL_KEY?: string;
  PORTONE_CHANNEL_TYPE?: string;
  /** `dev` 만 뜻이 있다. Worker 에서 개발용 결제를 켤 때 쓴다. */
  PAYMENT_MODE?: string;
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

export function resolvePaymentConfig(
  env: PaymentEnv,
  runtime: { inWorker: boolean },
): PaymentConfig {
  const missing = REQUIRED.filter((name) => !env[name]);
  if (missing.length === REQUIRED.length) {
    const devAllowed = !runtime.inWorker || env.PAYMENT_MODE === "dev";
    return devAllowed ? { mode: "dev" } : { mode: "misconfigured", missing };
  }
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

/**
 * Worker 바인딩과 프로세스 환경 변수를 합친다. `bound` 가 null 이면 Worker 밖이다.
 *
 * `PAYMENT_MODE` 는 바인딩에서만 읽는다. `.env.production` 은 빌드 때 번들에 구워져
 * process.env 로 들어오므로, 거기에 잘못 섞인 값이 운영을 개발용으로 열면 안 된다.
 */
export function pickPaymentEnv(
  bound: PaymentEnv | null,
  processEnv: Record<string, string | undefined>,
): PaymentEnv {
  const pick = (name: Exclude<keyof PaymentEnv, "PAYMENT_MODE">) =>
    bound?.[name] || processEnv[name];
  return {
    PORTONE_API_SECRET: pick("PORTONE_API_SECRET"),
    PORTONE_WEBHOOK_SECRET: pick("PORTONE_WEBHOOK_SECRET"),
    PORTONE_STORE_ID: pick("PORTONE_STORE_ID"),
    PORTONE_CHANNEL_KEY: pick("PORTONE_CHANNEL_KEY"),
    PORTONE_CHANNEL_TYPE: pick("PORTONE_CHANNEL_TYPE"),
    PAYMENT_MODE: bound ? bound.PAYMENT_MODE : processEnv.PAYMENT_MODE,
  };
}
