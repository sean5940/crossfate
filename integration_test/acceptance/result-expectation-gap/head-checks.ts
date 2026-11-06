/**
 * 모든 TC 가 본문 맨 앞에서 부르는 공통 머리 단언이다.
 *
 * 파일 머리에서 최상위 `expect` 를 부르면 수집 오류가 되어 assertion 실패가 아니게 된다. 그래서 함수로 두고 TC 본문이 부른다.
 * 레지스트리 상수는 brief.md 5.1~5.4 의 `uxkey:` 값 30개를 글자 그대로 옮긴 것이다.
 * apps/web 은 동적 import 로만 읽는다.
 */

import { expect } from "vitest";

import type { Locale as AppLocale } from "@crossfate/narrate";

import { LAYOUT_EN, LAYOUT_KO, REACTION_KO, diffCopy } from "./support/copy";
import { loadReadings, pickRepresentatives } from "./support/reading-fixture";

export const RESULT_UX_REGISTRY: readonly string[] = [
  "ux.result_expectation_gap.01.result_body",
  "ux.result_expectation_gap.01.fortune_summary",
  "ux.result_expectation_gap.01.fortune_summary_title",
  "ux.result_expectation_gap.01.fortune_summary_line",
  "ux.result_expectation_gap.01.birth_time_notice",
  "ux.result_expectation_gap.01.paid_slot",
  "ux.result_expectation_gap.01.paid_checkout_entry",
  "ux.result_expectation_gap.01.type_block",
  "ux.result_expectation_gap.01.type_image",
  "ux.result_expectation_gap.01.type_name",
  "ux.result_expectation_gap.01.loading_indicator",
  "ux.result_expectation_gap.02.section_list",
  "ux.result_expectation_gap.02.section_toggle",
  "ux.result_expectation_gap.02.section_body",
  "ux.result_expectation_gap.02.section_sentence",
  "ux.result_expectation_gap.03.reaction_list",
  "ux.result_expectation_gap.03.reaction_heading",
  "ux.result_expectation_gap.03.reaction_item",
  "ux.result_expectation_gap.03.reaction_text",
  "ux.result_expectation_gap.03.reaction_yes",
  "ux.result_expectation_gap.03.reaction_no",
  "ux.result_expectation_gap.03.reaction_saved",
  "ux.result_expectation_gap.03.reaction_clear_hint",
  "ux.result_expectation_gap.03.reaction_progress",
  "ux.result_expectation_gap.03.reaction_error",
  "ux.result_expectation_gap.04.reaction_privacy_item",
  "ux.result_expectation_gap.04.reaction_privacy_heading",
  "ux.result_expectation_gap.04.reaction_privacy_fields",
  "ux.result_expectation_gap.04.reaction_privacy_purpose",
  "ux.result_expectation_gap.04.reaction_privacy_retention",
];

const ELEMENTS_01 = [
  "result_body",
  "fortune_summary",
  "fortune_summary_title",
  "fortune_summary_line",
  "birth_time_notice",
  "paid_slot",
  "paid_checkout_entry",
  "type_block",
  "type_image",
  "type_name",
  "loading_indicator",
] as const;
const ELEMENTS_02 = ["section_list", "section_toggle", "section_body", "section_sentence"] as const;
const ELEMENTS_03 = [
  "reaction_list",
  "reaction_heading",
  "reaction_item",
  "reaction_text",
  "reaction_yes",
  "reaction_no",
  "reaction_saved",
  "reaction_clear_hint",
  "reaction_progress",
  "reaction_error",
] as const;

/** Key 함수가 레지스트리와 같은 값을 내는지, 레지스트리가 30개인지, 덩어리 Key 넷이 레지스트리에 있는지 본다. */
export async function expectKeysMatchRegistry(): Promise<void> {
  const { RESULT_BODY_CHUNK_ELEMENTS, resultUxKey } = await import("@/components/result-layout/ux-key");
  const fromFunction = [
    ...ELEMENTS_01.map((element) => resultUxKey("01", element)),
    ...ELEMENTS_02.map((element) => resultUxKey("02", element)),
    ...ELEMENTS_03.map((element) => resultUxKey("03", element)),
  ];
  const registry = [...RESULT_UX_REGISTRY];

  expect(registry.length, "레지스트리 Key 수").toBe(30);
  expect(fromFunction.filter((key) => !registry.includes(key)), "레지스트리에 없는 Key").toEqual([]);
  expect(RESULT_BODY_CHUNK_ELEMENTS.length, "덩어리 Key 수").toBe(4);
  expect(RESULT_BODY_CHUNK_ELEMENTS.filter((key) => !registry.includes(key)), "레지스트리에 없는 덩어리 Key").toEqual([]);
}

/** 결과 화면 문구가 테스트 계획 값과 같은지 본다. 영어 판은 `LAYOUT_EN` 이다. */
export async function expectLayoutMessages(locale: AppLocale): Promise<void> {
  const { getResultLayoutMessages } = await import("@/components/result-layout/messages");
  const expected = locale === "ko" ? LAYOUT_KO : LAYOUT_EN;

  expect(diffCopy(expected, getResultLayoutMessages(locale) as unknown as Record<string, unknown>)).toEqual([]);
}

/** 반응 문구가 테스트 계획 값과 같은지 본다. 영어 판은 선택지 둘만 정해져 있어 ko 만 전부 견준다. */
export async function expectReactionMessages(locale: AppLocale): Promise<void> {
  const { getReactionMessages } = await import("@/components/reactions/messages");
  const actual = getReactionMessages(locale) as unknown as Record<string, unknown>;

  if (locale === "ko") {
    expect(diffCopy(REACTION_KO, actual)).toEqual([]);
    return;
  }
  expect(diffCopy({ yes: "That's me", no: "Not me" }, actual)).toEqual([]);
}

/** 입력 목록 길이와 대표 결과 R_MAIN·R_SECOND·k1·k2 를 단언 없이 낸다. 입력 목록이 비면 길이 0과 전부 null 이다. */
export async function loadRepresentatives() {
  const { pickReactionItems } = await import("@/server/result-view/reaction-items");
  const entries = await loadReadings(["ko"]);
  const representatives = pickRepresentatives(
    entries.flatMap((entry) => (entry.readings.ko === undefined ? [] : [{ id: entry.id, reading: entry.readings.ko }])),
    pickReactionItems,
  );
  return { count: entries.length, ...representatives };
}

/** 입력 목록이 32개 이상이고 대표 결과 R_MAIN·R_SECOND·k1·k2 가 모두 골라졌다고 단언한다. 순회 TC 가 빈 순회로 통과하지 않게 한다. */
export async function expectFixturesReady(): Promise<void> {
  const representatives = await loadRepresentatives();

  expect(representatives.count, "READINGS 길이(ADR-0019 계약)").toBeGreaterThanOrEqual(32);
  expect(representatives.R_MAIN, "R_MAIN").not.toBeNull();
  expect(representatives.R_SECOND, "R_SECOND").not.toBeNull();
  expect(representatives.k1, "k1").not.toBeNull();
  expect(representatives.k2, "k2").not.toBeNull();
}
