/**
 * 유형 페이지 다섯 절 문장 겹침 셈 도움이다(TC-001). `lists` 는 기준 파일 `typePageSentences` 꼴이다.
 * 구현의 `typePageFixTargets`·`typePageOverlaps` 를 믿지 않고 정규화 문장(`normalizeSentenceForOverlap`)으로
 * 같은 위치를 시험이 직접 묶는다. 이 모듈 안에서는 단언하지 않는다.
 */

import { EXPECTED_SECTIONS, loadAxes, loadNarrate, type Section } from "./heads";

export type PageLists = Readonly<Record<string, Readonly<Record<string, Readonly<Record<Section, readonly string[]>>>>>>;

export interface Position {
  typeKey: string;
  section: Section;
  index: number;
}

export const positionLabel = (position: Position): string => `${position.typeKey}/${position.section}/${position.index}`;

/**
 * 로캘마다 정규화 문장이 같은 위치 묶음을 센다. 위치 순서는 TYPE_KEYS 순 → 절 순 → 목록 자리 순이다.
 * 묶음은 위치가 둘 이상인 것만 낸다. 키는 `<로캘>|<정규화 문장>` 이다. 다른 유형 사이·한 장의 다른 절 사이·한 절 안 모두 센다.
 */
export async function overlapGroups(lists: PageLists): Promise<ReadonlyMap<string, readonly Position[]>> {
  const { TYPE_KEYS } = await loadAxes();
  const { normalizeSentenceForOverlap } = await loadNarrate();
  const groups = new Map<string, Position[]>();
  for (const locale of Object.keys(lists)) {
    for (const typeKey of TYPE_KEYS) {
      for (const section of EXPECTED_SECTIONS) {
        (lists[locale]?.[typeKey]?.[section] ?? []).forEach((text, index) => {
          const key = `${locale}|${normalizeSentenceForOverlap(text, locale as "ko" | "en")}`;
          const list = groups.get(key) ?? [];
          list.push({ typeKey, section, index });
          groups.set(key, list);
        });
      }
    }
  }
  return new Map([...groups].filter(([, positions]) => positions.length >= 2));
}

/** 로캘별·절별 겹침 묶음 수와 겹친 위치 수다. 시험 출력의 진단 줄(실패하지 않는다)에 쓴다. */
export function overlapStats(groups: ReadonlyMap<string, readonly Position[]>): Readonly<Record<string, { groups: number; positions: number; bySection: Readonly<Record<string, number>> }>> {
  const stats: Record<string, { groups: number; positions: number; bySection: Record<string, number> }> = {};
  for (const [key, positions] of groups) {
    const locale = key.slice(0, key.indexOf("|"));
    const entry = (stats[locale] ??= { groups: 0, positions: 0, bySection: {} });
    entry.groups += 1;
    entry.positions += positions.length;
    for (const position of positions) entry.bySection[position.section] = (entry.bySection[position.section] ?? 0) + 1;
  }
  return stats;
}

type Mutable = Record<string, Record<string, Record<Section, string[]>>>;

const NEW_SENTENCE: Record<"ko" | "en", string> = {
  ko: "거짓 통과 방지를 위해 시험이 새로 만든 문장이에요",
  en: "A sentence the test made up to rule out a false pass",
};

/**
 * TC-001 머리 단언 거짓 통과 방지 사본을 만든다. `overlapGroups` 가 겹침을 실제로 세는지 보려고
 * 기준 문장 목록에서 두 위치를 시험이 새로 만든 같은 문장으로 바꾼 사본을 낸다. 사본마다 묶음이 정확히 1 늘어야 한다.
 *
 * 기준 파일은 문장 대부분이 이미 다른 유형과 겹친다. 두 위치 모두 어느 유형에도 없는 새 문장으로 바꾸고,
 * 떠난 자리의 옛 묶음이 위치 둘 아래로 줄어 사라지지 않게 「겹치지 않던 위치」이거나 「묶음 위치가 넷 이상」인 곳만 고른다.
 * 사본 셋은 (i) 서로 다른 두 유형의 애정 절 문장 하나씩, (ii) 한 장의 직업 절과 흐름 절 문장 하나씩, (iii) 한 절 안 두 자리다.
 * 만들 수 없는 사본은 `lists` 가 null 이다(고를 수 있는 위치가 모자란 경우).
 */
export async function falsePassCases(lists: PageLists, locale: "ko" | "en"): Promise<{ name: string; lists: PageLists | null }[]> {
  const { TYPE_KEYS } = await loadAxes();
  const groups = await overlapGroups(lists);
  const groupSize = new Map<string, number>();
  for (const [groupKey, positions] of groups) {
    if (groupKey.startsWith(`${locale}|`)) for (const position of positions) groupSize.set(positionLabel(position), positions.length);
  }
  const eligible: Position[] = [];
  for (const typeKey of TYPE_KEYS) {
    for (const section of EXPECTED_SECTIONS) {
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

  // (i) 서로 다른 두 유형의 애정 절 위치 하나씩
  const loveFrom = eligible.find((p) => p.section === "love");
  const loveTo = loveFrom === undefined ? undefined : eligible.find((p) => p.section === "love" && p.typeKey !== loveFrom.typeKey);

  // (ii) 한 장 안 직업 절과 흐름 절
  let careerFlow: [Position, Position] | undefined;
  for (const typeKey of TYPE_KEYS) {
    const a = eligible.find((p) => p.typeKey === typeKey && p.section === "career");
    const b = eligible.find((p) => p.typeKey === typeKey && p.section === "flow");
    if (a !== undefined && b !== undefined) {
      careerFlow = [a, b];
      break;
    }
  }

  // (iii) 한 절 안 두 자리
  let slotPair: [Position, Position] | undefined;
  for (const first of eligible) {
    const second = eligible.find((p) => p.typeKey === first.typeKey && p.section === first.section && p.index > first.index);
    if (second !== undefined) {
      slotPair = [first, second];
      break;
    }
  }

  return [
    { name: `${locale}: 서로 다른 두 유형의 애정 절 문장 하나씩을 같은 새 문장으로 바꾼 사본`, lists: copyWithNewSentence(loveFrom, loveTo) },
    { name: `${locale}: 한 장 안 직업 절과 흐름 절 문장 하나씩을 같은 새 문장으로 바꾼 사본`, lists: copyWithNewSentence(careerFlow?.[0], careerFlow?.[1]) },
    { name: `${locale}: 한 절 안 두 자리를 같은 새 문장으로 바꾼 사본`, lists: copyWithNewSentence(slotPair?.[0], slotPair?.[1]) },
  ];
}
