/**
 * 분석을 허용한 뒤에만 브라우저 저장소에 쓰는 값의 이름이다. 거부를 고르면 `consent-client.ts` 가 모두 지운다.
 * 동의 띠는 모든 화면에 실리므로 다른 모듈을 가져오지 않는다.
 */
export const ANALYTICS_STORAGE_KEYS = {
  /** localStorage. 본 결과의 유형 이력이다(`type-change.ts`). */
  typeSeen: "cf.resultTypeSeen",
  /** sessionStorage. 들어온 길 이벤트를 이미 보냈다는 표시다(`entry-source.ts`). */
  entryView: "cf_entry_view",
} as const;
