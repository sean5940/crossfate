// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0016 6절).
export type ResultScreen = "01" | "02" | "03";
export type ResultElement01 =
  | "result_body"
  | "fortune_summary"
  | "fortune_summary_title"
  | "fortune_summary_line"
  | "birth_time_notice"
  | "paid_slot"
  | "paid_checkout_entry"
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

export const RESULT_BODY_CHUNK_ELEMENTS = [
  "ux.result_expectation_gap.01.fortune_summary",
  "ux.result_expectation_gap.01.paid_slot",
  "ux.result_expectation_gap.01.type_block",
  "ux.result_expectation_gap.03.reaction_list",
] as const;
