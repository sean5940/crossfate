/**
 * 유형 페이지 문장 겹침 셈 도움이다(TC-005). `lists` 는 기준 파일 `typePageSentences` 꼴이다.
 * 이 모듈 안에서는 단언하지 않는다.
 */

import { SECTIONS, loadAxes, loadNarrate } from "./heads";

export type Section = (typeof SECTIONS)[number];
export type PageLists = Readonly<Record<string, Readonly<Record<string, Readonly<Record<Section, readonly string[]>>>>>>;

export interface Position {
  typeKey: string;
  section: Section;
  index: number;
}

export const positionLabel = (position: Position): string => `${position.typeKey}/${position.section}/${position.index}`;

/**
 * 로캘마다 정규화 문장이 같은 위치 묶음을 센다. 위치 순서는 TYPE_KEYS 순 → 절 순 → 목록 자리 순이다.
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
