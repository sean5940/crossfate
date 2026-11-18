import type { FixedJudgmentGroup, SubtypeGroup } from "@/server/result-view/assemble";

// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0016 6절).
export type ResultScreen = "01" | "02" | "03";
export type ResultElement01 =
  | "result_body"
  | "fortune_summary"
  | "fortune_summary_title"
  | "fortune_summary_line"
  | "birth_time_notice"
  | "paid_slot"
  | "type_block"
  | "type_image"
  | "type_name"
  | "loading_indicator";
export type ResultElement02 = "section_list" | "section_toggle" | "section_body" | "section_sentence";
export type ResultElement03 =
  | "reaction_list"
  | "reaction_heading"
  | "reaction_item"
  | "reaction_text"
  | "reaction_yes"
  | "reaction_no"
  | "reaction_saved"
  | "reaction_clear_hint"
  | "reaction_progress"
  | "reaction_error";

interface ElementsByScreen {
  "01": ResultElement01;
  "02": ResultElement02;
  "03": ResultElement03;
}

export function resultUxKey<S extends ResultScreen>(screen: S, element: ElementsByScreen[S]): string {
  return `ux.result_expectation_gap.${screen}.${element}`;
}

// 시기 블록·시기 반응 항목 요소(ADR-0027 6절).
export type TimingElement01 = "timing_block" | "timing_text" | "luck_deep_entry";
export type TimingElement02 =
  | "timing_item"
  | "timing_item_text"
  | "timing_yes"
  | "timing_no"
  | "timing_saved"
  | "timing_clear_hint"
  | "timing_progress"
  | "timing_error";

export function timingUxKey(screen: "01", element: TimingElement01): string;
export function timingUxKey(screen: "02", element: TimingElement02): string;
export function timingUxKey(screen: "01" | "02", element: TimingElement01 | TimingElement02): string {
  return `ux.e2_e3_54_23.${screen}.${element}`;
}

/** 고친 판정 묶음 요소의 UX Key(ADR-0033 6절, 머리는 ADR-0040 6절이 바꿨다). */
export function fixedJudgmentUxKey(element: FixedJudgmentGroup): string {
  return `ux.epic_20261115_i2.01.${element}`;
}

export type SourceNoteElement =
  | "source_note"
  | "source_judgment"
  | "source_title"
  | "source_gist"
  | "self_interpretation";

/** 근거 보기 출처 줄 요소의 UX Key(ADR-0040 6절). */
export function sourceNoteUxKey(element: SourceNoteElement): string {
  return `ux.epic_20261115_i2.01.${element}`;
}

/** 세부형 문장 묶음 요소의 UX Key(ADR-0039 6절). */
export function subtypeUxKey(element: SubtypeGroup): string {
  return `ux.epic_20261116.01.${element}`;
}

/** 출처 줄 바깥 요소가 어느 판정의 줄인지 다는 속성 이름. */
export const AUDIT_SYSTEM_ATTR = "data-audit-system" as const;

// 다섯째 시기 덩어리는 다른 브라우저 문맥에만 있다(ADR-0027 6절).
export const RESULT_BODY_CHUNK_ELEMENTS = [
  "ux.result_expectation_gap.01.fortune_summary",
  "ux.result_expectation_gap.01.paid_slot",
  "ux.result_expectation_gap.01.type_block",
  "ux.result_expectation_gap.03.reaction_list",
  "ux.e2_e3_54_23.01.timing_block",
] as const;
