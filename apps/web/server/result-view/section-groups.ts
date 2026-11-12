/**
 * 결과 화면 구획 묶음 (ADR-0029 6절). 부수 효과가 없고 서버와 브라우저가 함께 쓴다.
 *
 * 키 목록, 묶음 순서, 키별 묶음은 ADR 이 정한 값이다. 함수는 이후 task 가 채우는 기본값 스텁이다.
 * 문구는 `i18n/epic-20261104-result.json` 에서 읽는다. `ui.json` 에 키를 더하면 로캘 파일 9개를 함께 고쳐야 해서 따로 뒀다.
 */
import type { AppLocale } from "@/i18n/config";
import resultDictionary from "@/i18n/epic-20261104-result.json";

import type { FoldedSectionModel } from "./assemble";

/** 표의 열한 키 뒤에 표에 없는 기존 구획 `group_area`·`kept_deep` 을 더했다(brief 5.10). */
export const RESULT_SECTION_KEYS = [
  "personality",
  "love",
  "work",
  "money",
  "this_year",
  "life_flow",
  "decade",
  "luck_flow",
  "caution",
  "luck_items",
  "method",
  "group_area",
  "kept_deep",
] as const;

export type ResultSectionKey = (typeof RESULT_SECTION_KEYS)[number];

export type ResultSectionGroupId = "self" | "timing" | "more";

export const RESULT_SECTION_GROUP_ORDER = ["self", "timing", "more"] as const;

export const RESULT_SECTION_GROUP_OF: Readonly<Record<ResultSectionKey, ResultSectionGroupId>> = {
  personality: "self",
  love: "self",
  work: "self",
  money: "self",
  this_year: "timing",
  life_flow: "timing",
  decade: "timing",
  luck_flow: "timing",
  caution: "timing",
  luck_items: "more",
  method: "more",
  group_area: "more",
  kept_deep: "more",
};

export interface SectionGroupModel {
  id: ResultSectionGroupId;
  heading: string;
  sections: readonly (FoldedSectionModel & { sectionKey: ResultSectionKey; initiallyOpen: boolean })[];
}

export interface ResultSectionGroupMessages {
  self: string;
  timing: string;
  more: string;
}

/** 스텁이다. 구획 id 를 키로 옮기는 일은 이후 task 가 채운다. */
export function resultSectionKeyOf(sectionId: string): ResultSectionKey {
  void sectionId;
  return "personality";
}

/** 스텁이다. 구획이 3개 이상이면 `['personality']` 를 내는 일은 이후 task 가 채운다. */
export function initiallyOpenSectionKeys(totalSections: number): readonly ResultSectionKey[] {
  void totalSections;
  return [];
}

/** 스텁이다. 묶음을 만드는 일은 이후 task 가 채운다. */
export function buildSectionGroups(
  sections: readonly FoldedSectionModel[],
  headings: ResultSectionGroupMessages,
): readonly SectionGroupModel[] {
  void sections;
  void headings;
  return [];
}

type ResultDictionaryLocale = (typeof resultDictionary)["ko"];

const RESULT_DICTIONARY: Readonly<Record<string, ResultDictionaryLocale>> = resultDictionary;

/** 사전에 없는 로캘은 한국어 문구를 돌려준다. */
export function getResultSectionGroupMessages(locale: AppLocale): ResultSectionGroupMessages {
  const messages = Object.hasOwn(RESULT_DICTIONARY, locale) ? RESULT_DICTIONARY[locale] : undefined;
  return (messages ?? resultDictionary.ko).resultSectionGroups;
}
