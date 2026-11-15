/**
 * 분석 이벤트 매개변수에 나이를 드러내는 키가 섞이지 않게 막는 목록이다 (ADR-0036 2.7). 순수 값뿐이다.
 */
export const AGE_SIGNAL_PARAM_DENYLIST: readonly string[] = [
  "birth_date",
  "birth_year",
  "age",
  "age_band",
  "under_age",
  "min_age",
];

/** 뼈대라 항상 빈 목록을 돌려준다. */
export function ageSignalParamKeys(params: Readonly<Record<string, readonly string[]>>): readonly string[] {
  void params;
  return [];
}
