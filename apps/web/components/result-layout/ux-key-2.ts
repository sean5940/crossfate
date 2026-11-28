/**
 * 에픽 result-expectation-gap-2 가 새로 정한 UX Key 문자열을 한 자리에 둔다(ADR-0054 6절, keys.md 2절).
 * 앞 에픽 Key(`ux.result_expectation_gap.*`)는 `ux-key.ts` 가 그대로 만든다.
 */

/** 결과 페이지 배치 틀(`ResultPageFrame` 뿌리)이다. 불러오는 중 표시는 이 Key 를 달지 않는다. */
export const RESULT_LAYOUT_UX_KEY = "ux.result_expectation_gap_2.01.result_layout" as const;

/** 결과 페이지 머리 칸 맨 앞 서비스 이름 줄이다. */
export const RESULT_SERVICE_NAME_LINE_UX_KEY = "ux.result_expectation_gap_2.01.service_name_line" as const;

/** 불러오는 중 표시 머리 칸 맨 앞 서비스 이름 줄이다. */
export const LOADING_SERVICE_NAME_LINE_UX_KEY = "ux.result_expectation_gap_2.02.service_name_line" as const;
