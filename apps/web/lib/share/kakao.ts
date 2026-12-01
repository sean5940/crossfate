/**
 * 카카오톡 공유의 서버 쪽 키 읽기 (ADR-0060 6절).
 *
 * 상수와 카드 값은 브라우저도 쓰므로 `kakao-sdk.ts` 에 두고 여기서 다시 내보낸다.
 * 이 파일은 `@opennextjs/cloudflare` 를 가져오니 브라우저 코드에서 가져오지 않는다.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";

export { KAKAO_SDK_INTEGRITY, KAKAO_SDK_TIMEOUT_MS, KAKAO_SDK_VERSION, kakaoShareArgs, type KakaoShareArgs } from "./kakao-sdk";

/** Worker 바인딩을 먼저 보고 Worker 밖이면(던지면) 환경 변수를 본다(`lib/payment/env.ts` 와 같은 방식). */
function runtimeEnv(): Record<string, string | undefined> {
  try {
    return getCloudflareContext().env as unknown as Record<string, string | undefined>;
  } catch {
    // Worker 밖이다(로컬 `next dev`·시험).
    return process.env;
  }
}

/** 서버 전용. 카카오 JavaScript 키를 읽는다. 없거나 빈 값이면 null 이다. */
export function kakaoJsKey(env?: Record<string, string | undefined>): string | null {
  const value = (env ?? runtimeEnv()).KAKAO_JS_KEY;
  return value === undefined || value === "" ? null : value;
}
