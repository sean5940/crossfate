/**
 * 반응 항목 후보 고르기 도움이다(ADR-0045 2.1). 시험은 `selectReactionItemsFor` 규칙을 다시 만들지 않고
 * 결과 읽기의 `features`·`others` 를 직접 훑어 갈래와 후보 `c` 를 낸다. 이 모듈 안에서는 단언하지 않는다.
 */

import type { ReadingSentence } from "@/server/result-view/result-reading-source";

import type { FixtureKind } from "./fixture-results";

export const SUBTYPE_SYSTEM_NAME = "subtype32";

export interface PersonalityLists {
  features: readonly ReadingSentence[];
  others: readonly ReadingSentence[];
}

/** 시험이 직접 낸 갈래: `features` 에 세부형 문장이 있으면 subtype-trait, 없고 나눌 수 있으면 axis-only, 아니면 undivided. */
export function kindOfReading(divided: boolean, personality: PersonalityLists): FixtureKind {
  if (personality.features.some((sentence) => sentence.source.system === SUBTYPE_SYSTEM_NAME)) return "subtype-trait";
  return divided ? "axis-only" : "undivided";
}

/** `others` 의 세부형 문장 가운데 `source.slot` 이 가장 작은 것(같으면 앞선 것)이다. 없으면 undefined. */
export function lowestSlotSubtypeSentence(others: readonly ReadingSentence[]): ReadingSentence | undefined {
  let found: ReadingSentence | undefined;
  for (const sentence of others) {
    if (sentence.source.system !== SUBTYPE_SYSTEM_NAME) continue;
    if (found === undefined || sentence.source.slot < found.source.slot) found = sentence;
  }
  return found;
}

/** `others` 에서 세부형 문장을 모두 뺀 사본이다(거짓 통과 방지용). */
export function withoutSubtypeOthers(personality: PersonalityLists): PersonalityLists {
  return { features: personality.features, others: personality.others.filter((sentence) => sentence.source.system !== SUBTYPE_SYSTEM_NAME) };
}

export interface ItemLike {
  itemKey: string;
  text: string;
}

export const sameItems = (left: readonly ItemLike[], right: readonly ItemLike[]): boolean =>
  JSON.stringify(left.map(({ itemKey, text }) => [itemKey, text])) === JSON.stringify(right.map(({ itemKey, text }) => [itemKey, text]));

export const sameKeys = (left: readonly ItemLike[], right: readonly ItemLike[]): boolean =>
  JSON.stringify(left.map(({ itemKey }) => itemKey)) === JSON.stringify(right.map(({ itemKey }) => itemKey));
