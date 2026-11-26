/**
 * 유형 그림 묶음의 해시. 손으로 고치지 않는다.
 *
 * `scripts/import-type-art.mjs` 가 그림을 넣을 때 public/types 의 webp·jpg
 * 내용으로 다시 계산해 이 파일을 쓴다.
 *
 * 그림 주소 뒤에 `?v=` 로 붙인다. public/_headers 가 그림을 1년 동안
 * 캐시하게 하므로, 그림이 바뀌면 이 값이 바뀌어 주소가 달라져야 브라우저가
 * 새 그림을 받는다. 해시가 파일과 맞는지는 lib/design/__tests__/type-art.test.ts 가
 * 지킨다.
 */
export const ART_VERSION = "1f5307ed7f";
