/**
 * 에픽 result-expectation-gap-2 인수 시험이 쓰는 UX Key 상수다(테스트 계획 1절 「Key」).
 * 이 에픽 Key 셋은 시험 안 상수로 두고 각 파일 머리에서 `ux-key-2.ts` 의 값과 같은지 단언한다(`expectEpicKeysMatch`).
 * 기존 요소는 keys.md N절 표의 Key 를 그대로 쓴다.
 */
import { expect } from "vitest";

export const RESULT_LAYOUT = "ux.result_expectation_gap_2.01.result_layout";
export const RESULT_SERVICE_NAME_LINE = "ux.result_expectation_gap_2.01.service_name_line";
export const LOADING_SERVICE_NAME_LINE = "ux.result_expectation_gap_2.02.service_name_line";

export const RESULT_BODY = "ux.result_expectation_gap.01.result_body";
export const FORTUNE_SUMMARY = "ux.result_expectation_gap.01.fortune_summary";
export const PAID_SLOT = "ux.result_expectation_gap.01.paid_slot";
export const TYPE_BLOCK = "ux.result_expectation_gap.01.type_block";
export const TYPE_NAME = "ux.result_expectation_gap.01.type_name";
export const TYPE_IMAGE = "ux.result_expectation_gap.01.type_image";
export const LOADING_INDICATOR = "ux.result_expectation_gap.01.loading_indicator";
export const SECTION_LIST = "ux.result_expectation_gap.02.section_list";
export const SECTION_TOGGLE = "ux.result_expectation_gap.02.section_toggle";
export const SECTION_BODY = "ux.result_expectation_gap.02.section_body";
export const REACTION_LIST = "ux.result_expectation_gap.03.reaction_list";
export const TIMING_BLOCK = "ux.e2_e3_54_23.01.timing_block";
export const GUIDE_CARD = "ux.epic_20261104.03.guide_card";
export const GUIDE_BUTTON = "ux.epic_20261104.03.guide_button";
export const RESULT_TITLE = "ux.epic_20261104.03.result_title";
export const REPORT_AREA = "ux.open_to_unlock.01.report_area";
export const CONSENT_CHECKBOX = "ux.open_to_unlock.04.consent_checkbox";
export const PAY_BUTTON = "ux.open_to_unlock.04.pay_button";

/** 산 뒤 열기 전 리포트 자리의 목차·열기 전 안내·열어보기 버튼 Key 다(open-to-unlock 01 레지스트리, TASK-0a 확인 10). */
export const REPORT_TOC = "ux.open_to_unlock.01.toc";
export const REPORT_PRE_OPEN_NOTICE = "ux.open_to_unlock.01.pre_open_notice";
export const REPORT_OPEN_BUTTON = "ux.open_to_unlock.01.open_button";
export const REPORT_SECTION_BODY = "ux.open_to_unlock.01.section_body";

/** 파일 머리 단언: 이 에픽 Key 상수가 ADR-0054 6절 심볼과 같다. 다른 task 몫 값은 보지 않는다. */
export async function expectEpicKeysMatch(): Promise<void> {
  const keys = await import("@/components/result-layout/ux-key-2");
  expect(keys.RESULT_LAYOUT_UX_KEY, "RESULT_LAYOUT_UX_KEY").toBe(RESULT_LAYOUT);
  expect(keys.RESULT_SERVICE_NAME_LINE_UX_KEY, "RESULT_SERVICE_NAME_LINE_UX_KEY").toBe(RESULT_SERVICE_NAME_LINE);
  expect(keys.LOADING_SERVICE_NAME_LINE_UX_KEY, "LOADING_SERVICE_NAME_LINE_UX_KEY").toBe(LOADING_SERVICE_NAME_LINE);
}

/** 화면 명세 3절이 정한 ko 판 서비스 이름이다. */
export const SERVICE_NAME_KO = "교차운세";
