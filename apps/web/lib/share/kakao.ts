/**
 * 카카오톡 공유에 쓰는 상수와 서버 쪽 키 읽기 (ADR-0060 6절).
 *
 * SDK 판과 무결성 값은 함께 바꾼다. 판만 올리면 브라우저가 무결성 검사에서 스크립트를 막는다.
 * `kakaoShareArgs` 는 아직 스텁이다. 카카오 버튼을 그리는 task 가 채운다.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";

/** `https://t1.kakaocdn.net/kakao_js_sdk/<판>/kakao.min.js` 의 판이다. */
export const KAKAO_SDK_VERSION: string = "2.7.9";

/** 위 판 `kakao.min.js` 의 SRI 값이다. 출처와 확인 범위는 구현 기록(impl/TASK-0a.md) 확인 3 에 적었다. */
export const KAKAO_SDK_INTEGRITY: string = "sha384-JpLApTkB8lPskhVMhT+m5Ln8aHlnS0bsIexhaak0jOhAkMYedQoVghPfSpjNi9K1";

/** SDK 스크립트를 이 시간 안에 못 받으면 카카오 버튼을 그리지 않는다. */
export const KAKAO_SDK_TIMEOUT_MS = 5000;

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

export type KakaoShareArgs = {
  objectType: "feed";
  content: { title: string; imageUrl: string; link: { mobileWebUrl: string; webUrl: string } };
};

/** 스텁: 타입 기본값 꼴만 돌려준다. */
export function kakaoShareArgs(input: { url: string; title: string; imageUrl: string }): KakaoShareArgs {
  void input;
  return { objectType: "feed", content: { title: "", imageUrl: "", link: { mobileWebUrl: "", webUrl: "" } } };
}
