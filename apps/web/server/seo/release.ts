// next.config.ts 가 불러오는 모듈이라 상대 import 만 쓰고 server-only 를 붙이지 않는다.

export const SEO_INDEXING_ENV = "SEO_GEO_AEO_INDEXING";

/**
 * 색인 표지. 값이 `on`(앞뒤 공백·대소문자 무시)일 때만 켜진다.
 * Next 가 빌드 때 `process.env.SEO_GEO_AEO_INDEXING` 글자를 값으로 치환한다.
 * 키를 변수로 바꿔 읽으면 치환이 안 되므로 글자 그대로 적고 호출마다 읽는다.
 */
export function isIndexingReleased(): boolean {
  return process.env.SEO_GEO_AEO_INDEXING?.trim().toLowerCase() === "on";
}
