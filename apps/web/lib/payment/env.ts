/**
 * 실행 환경에서 결제 설정을 읽는다.
 *
 * 구매 어댑터(`lib/purchase.ts`)와 웹훅 라우트가 같은 정책을 쓰도록 읽는 곳을 하나로 둔다.
 * Worker 에서는 바인딩을, Worker 밖(로컬 `next dev`)에서는 환경 변수를 본다.
 * `getCloudflareContext` 가 던지면 Worker 밖이다(`lib/db/index.ts` 가 같은 방식이다).
 */

import { getCloudflareContext } from "@opennextjs/cloudflare";

import {
  pickPaymentEnv,
  resolvePaymentConfig,
  type PaymentConfig,
  type PaymentEnv,
} from "./config";

/** Worker 바인딩만 돌려준다. Worker 밖이면 null 이다. */
export function readBoundEnv(): Record<string, string | undefined> | null {
  try {
    return getCloudflareContext().env as Record<string, string | undefined>;
  } catch {
    // Worker 밖이다. 호출한 쪽이 환경 변수를 본다.
    return null;
  }
}

export function readPaymentConfig(): PaymentConfig {
  const bound = readBoundEnv() as PaymentEnv | null;
  return resolvePaymentConfig(pickPaymentEnv(bound, process.env), { inWorker: bound !== null });
}
