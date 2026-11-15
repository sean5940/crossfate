/**
 * 개인 결과 행을 쓰는 서버 액션·route 의 호출부 목록이다 (ADR-0031 6절).
 *
 * 항목은 `<저장소 뿌리 기준 경로>#<함수>` 꼴이다. `birth-submit.ts` 처럼 한 모듈에 호출부가 둘이면
 * 모듈 경로만으로는 가를 수 없어 함수 이름까지 적는다. 첫 항목이 시험 어댑터의 기본 호출부다.
 * 각 호출부는 `getRequestSmokeMarker()` 값을 결과 저장에 넘긴다(TASK-1).
 */
export const RESULT_ROW_WRITERS: readonly string[] = [
  "apps/web/lib/birth-submit.ts#submitReading",
  "apps/web/lib/birth-submit.ts#submitMatch",
  "apps/web/app/actions.ts#pickGender",
  "apps/web/server/groups/result-creator.ts#getResultCreator",
];
