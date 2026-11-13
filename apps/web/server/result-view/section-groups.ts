/**
 * 결과 화면 구획 묶음 (ADR-0029 6절). 부수 효과가 없고 서버와 브라우저가 함께 쓴다.
 *
 * 키 목록, 묶음 순서, 키별 묶음은 ADR 이 정한 값이다.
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

/**
 * 조립이 만드는 구획 id 를 ADR 키로 옮기는 표다. 코드 id `luck_flow`(10년 단위의 흐름)는 키 `decade` 로,
 * 코드 id `domain_e`(운의 흐름)는 키 `luck_flow` 로 간다. 이름이 겹쳐 헷갈리니 이 표만 믿는다.
 */
const SECTION_KEY_OF_ID: Readonly<Record<string, ResultSectionKey>> = {
  personality_features: "personality",
  domain_c: "love",
  domain_d: "work",
  domain_b: "money",
  year_fortune: "this_year",
  life_flow: "life_flow",
  luck_flow: "decade",
  domain_e: "luck_flow",
  cautions: "caution",
  lucky_items: "luck_items",
  cross_compare: "method",
  group_area: "group_area",
  kept_deep: "kept_deep",
};

/** 표에 없는 id 는 던진다. 새 구획을 더하고 표를 빠뜨리면 빌드 전 시험이 잡는다. */
export function resultSectionKeyOf(sectionId: string): ResultSectionKey {
  const key = Object.hasOwn(SECTION_KEY_OF_ID, sectionId) ? SECTION_KEY_OF_ID[sectionId] : undefined;
  if (key === undefined) throw new Error(`결과 구획 id 를 키로 옮기지 못했다: ${sectionId}`);
  return key;
}

/** 구획이 3개 이상일 때만 성격 구획 하나를 처음부터 펼친다. 둘 이하면 모두 접어 둔다. */
export function initiallyOpenSectionKeys(totalSections: number): readonly ResultSectionKey[] {
  return totalSections >= 3 ? ["personality"] : [];
}

/** 구획 목록을 묶음 순서대로 나눈다. 구획이 없는 묶음은 뺀다. 묶음 안 구획 순서는 입력 순서 그대로다. */
export function buildSectionGroups(
  sections: readonly FoldedSectionModel[],
  headings: ResultSectionGroupMessages,
): readonly SectionGroupModel[] {
  const openKeys = initiallyOpenSectionKeys(sections.length);
  const keyed = sections.map((section) => {
    const sectionKey = resultSectionKeyOf(section.id);
    return { ...section, sectionKey, initiallyOpen: openKeys.includes(sectionKey) };
  });
  return RESULT_SECTION_GROUP_ORDER.flatMap((id): SectionGroupModel[] => {
    const inGroup = keyed.filter((section) => RESULT_SECTION_GROUP_OF[section.sectionKey] === id);
    return inGroup.length === 0 ? [] : [{ id, heading: headings[id], sections: inGroup }];
  });
}

type ResultDictionaryLocale = (typeof resultDictionary)["ko"];

const RESULT_DICTIONARY: Readonly<Record<string, ResultDictionaryLocale>> = resultDictionary;

/** 사전에 없는 로캘은 한국어 문구를 돌려준다. */
export function getResultSectionGroupMessages(locale: AppLocale): ResultSectionGroupMessages {
  const messages = Object.hasOwn(RESULT_DICTIONARY, locale) ? RESULT_DICTIONARY[locale] : undefined;
  return (messages ?? resultDictionary.ko).resultSectionGroups;
}
