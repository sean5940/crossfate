/**
 * 카카오 SDK 상수와 공유 카드 값 (ADR-0060 6절).
 *
 * 브라우저 훅과 공유 상자가 이 파일을 쓴다. 서버 쪽 키 읽기(`kakao.ts`)는 `@opennextjs/cloudflare` 를
 * 가져오므로 브라우저 번들에 딸려 가지 않게 이 파일과 나눴다.
 * SDK 판과 무결성 값은 함께 바꾼다. 판만 올리면 브라우저가 무결성 검사에서 스크립트를 막는다.
 */

/** `https://t1.kakaocdn.net/kakao_js_sdk/<판>/kakao.min.js` 의 판이다. */
export const KAKAO_SDK_VERSION: string = "2.7.9";

/** 위 판 `kakao.min.js` 의 SRI 값이다. 출처와 확인 범위는 구현 기록(impl/TASK-0a.md) 확인 3 에 적었다. */
export const KAKAO_SDK_INTEGRITY: string = "sha384-JpLApTkB8lPskhVMhT+m5Ln8aHlnS0bsIexhaak0jOhAkMYedQoVghPfSpjNi9K1";

/** SDK 스크립트를 이 시간 안에 못 받으면 카카오 버튼을 그리지 않는다. */
export const KAKAO_SDK_TIMEOUT_MS = 5000;

/** SDK 스크립트 주소다. */
export function kakaoSdkSrc(): string {
  return `https://t1.kakaocdn.net/kakao_js_sdk/${KAKAO_SDK_VERSION}/kakao.min.js`;
}

export type KakaoShareArgs = {
  objectType: "feed";
  content: { title: string; imageUrl: string; link: { mobileWebUrl: string; webUrl: string } };
};

/**
 * 카카오톡으로 보낼 feed 카드다. 버튼 목록은 두지 않아 카드를 누르면 링크로 간다.
 * 주소는 받은 그대로 싣는다. 유입 표지를 붙이거나 떼는 일은 부르는 쪽이 정한다.
 */
export function kakaoShareArgs(input: { url: string; title: string; imageUrl: string }): KakaoShareArgs {
  return {
    objectType: "feed",
    content: { title: input.title, imageUrl: input.imageUrl, link: { mobileWebUrl: input.url, webUrl: input.url } },
  };
}
