/**
 * TC-001 머리 단언 (3) 거짓 통과 방지 사본을 만든다. `overlapGroups` 가 겹침을 실제로 세는지 보려고
 * 기준 문장 목록에서 두 위치를 시험이 새로 만든 같은 문장으로 바꾼 사본을 낸다. 사본마다 묶음이 정확히 1 늘어야 한다.
 *
 * 기준 파일은 문장 대부분이 이미 다른 유형과 겹친다. 그래서 다른 유형의 기존 문장을 베껴 오면 기존 묶음에 위치가 붙기만 하고 묶음 수는 그대로다.
 * 두 위치 모두 새 문장(어느 유형에도 없다)으로 바꾸고, 떠난 자리의 옛 묶음이 위치 둘 아래로 줄어 사라지지 않게
 * 「겹치지 않던 위치」이거나 「묶음 위치가 넷 이상」인 곳만 고른다. 이 모듈 안에서는 단언하지 않는다.
 */

import { SECTIONS, loadAxes } from "./heads";
import { overlapGroups, positionLabel, type PageLists, type Position, type Section } from "./overlap";

type Mutable = Record<string, Record<string, Record<Section, string[]>>>;

const NEW_SENTENCE: Record<"ko" | "en", string> = {
  ko: "거짓 통과 방지를 위해 시험이 새로 만든 문장이에요",
  en: "A sentence the test made up to rule out a false pass",
};

/** 사본 셋 가운데 만들 수 없는 것은 `lists` 가 null 이다(고를 수 있는 위치가 모자란 경우). */
export async function falsePassCases(lists: PageLists, locale: "ko" | "en"): Promise<{ name: string; lists: PageLists | null }[]> {
  const { TYPE_KEYS } = await loadAxes();
  const groups = await overlapGroups(lists);
  const groupSize = new Map<string, number>();
  for (const [groupKey, positions] of groups) {
    if (groupKey.startsWith(`${locale}|`)) for (const position of positions) groupSize.set(positionLabel(position), positions.length);
  }
  const eligible: Position[] = [];
  for (const typeKey of TYPE_KEYS) {
    for (const section of SECTIONS) {
      (lists[locale]?.[typeKey]?.[section] ?? []).forEach((_, index) => {
        const position = { typeKey, section, index };
        const size = groupSize.get(positionLabel(position)) ?? 1;
        if (size === 1 || size >= 4) eligible.push(position);
      });
    }
  }

  const copyWithNewSentence = (a: Position | undefined, b: Position | undefined): PageLists | null => {
    if (a === undefined || b === undefined) return null;
    const copy = structuredClone(lists) as unknown as Mutable;
    for (const p of [a, b]) copy[locale]![p.typeKey]![p.section]![p.index] = NEW_SENTENCE[locale];
    return copy as unknown as PageLists;
  };

  // 서로 다른 두 유형의 위치 하나씩
  const crossFrom = eligible[0];
  const crossTo = crossFrom === undefined ? undefined : eligible.find((p) => p.typeKey !== crossFrom.typeKey);

  // 한 장 안 두 절
  let sectionPair: [Position, Position] | undefined;
  for (const typeKey of TYPE_KEYS) {
    const a = eligible.find((p) => p.typeKey === typeKey && p.section === "personality");
    const b = eligible.find((p) => p.typeKey === typeKey && p.section === "wealth");
    if (a !== undefined && b !== undefined) {
      sectionPair = [a, b];
      break;
    }
  }

  // 한 절 안 두 자리
  let slotPair: [Position, Position] | undefined;
  for (const first of eligible) {
    const second = eligible.find((p) => p.typeKey === first.typeKey && p.section === first.section && p.index > first.index);
    if (second !== undefined) {
      slotPair = [first, second];
      break;
    }
  }

  return [
    { name: `${locale}: 서로 다른 두 유형의 문장 하나씩을 같은 새 문장으로 바꾼 사본`, lists: copyWithNewSentence(crossFrom, crossTo) },
    { name: `${locale}: 한 장 안 두 절의 문장 하나씩을 같은 새 문장으로 바꾼 사본`, lists: copyWithNewSentence(sectionPair?.[0], sectionPair?.[1]) },
    { name: `${locale}: 한 절 안 두 자리를 같은 새 문장으로 바꾼 사본`, lists: copyWithNewSentence(slotPair?.[0], slotPair?.[1]) },
  ];
}
