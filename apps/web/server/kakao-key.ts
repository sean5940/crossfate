import { readBoundEnv } from "@/lib/payment/env";

/**
 * 카카오 JavaScript 키를 읽는 곳이다(ADR-0077 2.6·6절). 브라우저에 공개되는 키라 화면에 넘겨도 된다.
 * Worker 바인딩 `KAKAO_JS_KEY` 를 먼저 보고 없으면 같은 이름의 환경값을 본다. 둘 다 없거나 비었으면 null 이다.
 */
export function kakaoJsKey(): string | null {
  return readBoundEnv()?.KAKAO_JS_KEY?.trim() || process.env.KAKAO_JS_KEY?.trim() || null;
}
