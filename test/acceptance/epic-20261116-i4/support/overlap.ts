/**
 * 유형 페이지 다섯 절 문장 겹침 셈 도움이다(TC-008, TC-001 과 같은 함수). `lists` 는 기준 파일 `typePageSentences` 꼴이다.
 * 구현의 `typePageFixTargets`·`typePageOverlaps` 를 믿지 않고 정규화 문장(`normalizeSentenceForOverlap`)이 같은 위치를 시험이 직접 묶는다.
 * 이 모듈 안에서는 단언하지 않는다.
 */

import { SECTIONS, loadAxes, loadNarrate } from "./regression-heads";
import type { Section } from "./regression-heads";

export type { Section };
export type PageLists = Readonly<Record<string, Readonly<Record<string, Readonly<Record<Section, readonly string[]>>>>>>;

export interface Position {
  typeKey: string;
  section: Section;
  index: number;
}

export const positionLabel = (position: Position): string => `${position.typeKey}/${position.section}/${position.index}`;

/**
 * 로캘마다 정규화 문장이 같은 위치 묶음을 센다. 위치 순서는 TYPE_KEYS 순 → 절 순(성격·애정·직업·재물·흐름) → 목록 자리 순이다.
 * 묶음은 위치가 둘 이상인 것만 낸다. 키는 `<로캘>|<정규화 문장>` 이다.
 */
export async function overlapGroups(lists: PageLists): Promise<ReadonlyMap<string, readonly Position[]>> {
  const { TYPE_KEYS } = await loadAxes();
  const { normalizeSentenceForOverlap } = await loadNarrate();
  const groups = new Map<string, Position[]>();
  for (const locale of Object.keys(lists)) {
    for (const typeKey of TYPE_KEYS) {
      for (const section of SECTIONS) {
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

/** 로캘별 겹침 묶음 수와 겹친 위치 수다. 시험 출력의 진단 줄(실패하지 않는다)에 쓴다. */
export function overlapStats(groups: ReadonlyMap<string, readonly Position[]>): Readonly<Record<string, { groups: number; positions: number }>> {
  const stats: Record<string, { groups: number; positions: number }> = {};
  for (const [key, positions] of groups) {
    const locale = key.slice(0, key.indexOf("|"));
    const entry = (stats[locale] ??= { groups: 0, positions: 0 });
    entry.groups += 1;
    entry.positions += positions.length;
  }
  return stats;
}

/** 로캘·절별 겹침 위치 수다. 진단 줄(실패하지 않는다)에 쓴다. 키는 `<로캘>/<절>` 이다. */
export function overlapPositionsBySection(groups: ReadonlyMap<string, readonly Position[]>): Readonly<Record<string, number>> {
  const counts: Record<string, number> = {};
  for (const [key, positions] of groups) {
    const locale = key.slice(0, key.indexOf("|"));
    for (const position of positions) counts[`${locale}/${position.section}`] = (counts[`${locale}/${position.section}`] ?? 0) + 1;
  }
  return counts;
}
