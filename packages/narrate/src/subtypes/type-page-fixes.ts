/**
 * 유형 페이지 성격·재물운 절의 겹침 문장 위치와 새로 쓴 문장 기록(ADR-0045 2.4).
 *
 * 유형 페이지는 `sharedTypeSentences` 공용 목록을 그대로 그린다. 유형 여럿이 같은 영역 문장을 쓰므로
 * 정규화 뒤 같은 문장이 여러 위치에 있다. 이 파일은 그 위치(`typePageFixTargets`)를 낸다.
 * 새로 쓴 문장은 `TYPE_PAGE_FIXES` 에 위치 그대로 담기고, `typePageSentences` 가 공용 목록의 같은 자리를 덮어쓴다.
 * 평 Node 가 직접 읽는 시험 도움이 가져오므로 `apps/web` 을 가져오지 않는다.
 * 세부형 코드는 `apps/web` 의 `subtypeCodeOf` 와 같은 꼴(`t<두 자리 순번>-<n>`)로 이 파일 안에서 만든다.
 */

import { TYPE_KEYS, type TypeKey } from "@crossfate/axes";

import { isDividedType } from "../../../axes/src/subtypes";
import type { NarrateLocale } from "../timing";
import { TYPE_PAGE_FIXES_EN } from "./type-page-fixes-en";
import { TYPE_PAGE_FIXES_KO } from "./type-page-fixes-ko";
import {
  SUBTYPE_SENTENCES,
  normalizeSentenceForOverlap,
  sharedTypeSentences,
  type SubtypeOverlapData,
  type SubtypeSection,
} from "./subtype-sentences";

/** 로캘 → 유형 키 → 절 → 목록 자리 → 새로 쓴 문장. 칸은 `typePageFixTargets` 의 위치와 같다. */
export type TypePageFixes = Readonly<
  Record<
    NarrateLocale,
    Readonly<Partial<Record<TypeKey, Readonly<Partial<Record<SubtypeSection, Readonly<Record<number, string>>>>>>>>
  >
>;

export const TYPE_PAGE_FIXES: TypePageFixes = { ko: TYPE_PAGE_FIXES_KO, en: TYPE_PAGE_FIXES_EN };

export interface TypePageFixTarget {
  typeKey: TypeKey;
  section: SubtypeSection;
  index: number;
}

type SentencesOf = (typeKey: TypeKey, section: SubtypeSection, locale: NarrateLocale) => readonly string[];

const SECTIONS: readonly SubtypeSection[] = ["personality", "wealth"];
const LOCALES: readonly NarrateLocale[] = ["ko", "en"];

/**
 * 공용 목록에서 정규화 뒤 같은 문장이 여러 위치에 있으면 훑기 순서(`TYPE_KEYS` → 성격·재물 → 목록 자리)의
 * 첫 위치는 두고 나머지를 같은 순서로 낸다. 한 절 안에서 같은 문장이 둘이어도 같다.
 * `sentencesOf` 를 주지 않으면 `sharedTypeSentences` 를 읽는다.
 */
export function typePageFixTargets(
  locale: NarrateLocale,
  sentencesOf: (typeKey: TypeKey, section: SubtypeSection) => readonly string[] = (typeKey, section) =>
    sharedTypeSentences(typeKey, section, locale),
): readonly TypePageFixTarget[] {
  const seen = new Set<string>();
  const targets: TypePageFixTarget[] = [];
  for (const typeKey of TYPE_KEYS) {
    for (const section of SECTIONS) {
      sentencesOf(typeKey, section).forEach((text, index) => {
        const key = normalizeSentenceForOverlap(text, locale);
        if (seen.has(key)) targets.push({ typeKey, section, index });
        else seen.add(key);
      });
    }
  }
  return targets;
}

function applyFixes(
  shared: readonly string[],
  fixes: TypePageFixes,
  locale: NarrateLocale,
  typeKey: TypeKey,
  section: SubtypeSection,
): readonly string[] {
  const fixed = fixes[locale][typeKey]?.[section];
  return shared.map((text, index) => fixed?.[index] ?? text);
}

/**
 * `shared` 목록의 같은 자리를 그 유형·절의 `fixes` 기록으로 덮어쓴 목록이다.
 * 길이는 `shared` 와 같고 기록에 칸이 없는 자리는 `shared` 의 글 그대로다.
 */
export function applyTypePageSentences(
  shared: readonly string[],
  locale: NarrateLocale,
  typeKey: TypeKey,
  section: SubtypeSection,
  fixes: TypePageFixes = TYPE_PAGE_FIXES,
): readonly string[] {
  return applyFixes(shared, fixes, locale, typeKey, section);
}

/** 공용 목록의 같은 자리를 `fixes` 로 덮은 목록이다. 길이는 공용 목록과 같고 기록이 비어 있으면 공용 목록과 같다. */
export function typePageSentences(
  typeKey: TypeKey,
  section: SubtypeSection,
  locale: NarrateLocale,
  fixes: TypePageFixes = TYPE_PAGE_FIXES,
): readonly string[] {
  return applyTypePageSentences(sharedTypeSentences(typeKey, section, locale), locale, typeKey, section, fixes);
}

export interface TypePageOverlap {
  /** `page` 는 유형 페이지 문장끼리, `subtype` 은 유형 페이지 문장과 세부형 문장이 같은 것이다. */
  kind: "page" | "subtype";
  locale: NarrateLocale;
  a: TypePageFixTarget;
  b: TypePageFixTarget | { subtype: string; section: SubtypeSection; index: number };
  text: string;
}

/** 겹침 검사가 읽는 자료다. 시험이 손으로 만든 자료를 넣을 수 있게 인자로 받는다. */
export interface TypePageOverlapData {
  fixes: TypePageFixes;
  /** 새 문장으로 덮기 전 공용 문장 목록이다. */
  shared: SentencesOf;
  sentences: SubtypeOverlapData["sentences"];
  /** 고친 위치가 아니어도 세부형 문장과 견줄 나눌 수 없는 대유형 목록이다. */
  undividedTypes: readonly TypeKey[];
}

function subtypeCode(typeKey: TypeKey, n: 1 | 2): string {
  return `t${String(TYPE_KEYS.indexOf(typeKey) + 1).padStart(2, "0")}-${n}`;
}

/**
 * 로캘마다 (가) 유형 페이지 문장 쌍 가운데 정규화 뒤 같은 것(`page`),
 * (나) 고친 위치와 나눌 수 없는 대유형의 유형 페이지 문장이 세부형 문장과 같은 것(`subtype`)을 낸다.
 * 유형 페이지 문장은 `fixes` 로 덮은 값이다. 세부형 문장은 성격·재물 두 절 모두와 견준다.
 */
export function typePageOverlaps(data?: Partial<TypePageOverlapData>): readonly TypePageOverlap[] {
  const fixes = data?.fixes ?? TYPE_PAGE_FIXES;
  const shared = data?.shared ?? sharedTypeSentences;
  const sentences = data?.sentences ?? SUBTYPE_SENTENCES;
  const undividedTypes = data?.undividedTypes ?? TYPE_KEYS.filter((typeKey) => !isDividedType(typeKey));
  const overlaps: TypePageOverlap[] = [];

  for (const locale of LOCALES) {
    const positions: { target: TypePageFixTarget; text: string; fixed: boolean }[] = [];
    for (const typeKey of TYPE_KEYS) {
      for (const section of SECTIONS) {
        const list = applyFixes(shared(typeKey, section, locale), fixes, locale, typeKey, section);
        list.forEach((text, index) => {
          const fixed = fixes[locale][typeKey]?.[section]?.[index] !== undefined;
          positions.push({ target: { typeKey, section, index }, text, fixed });
        });
      }
    }

    const byText = new Map<string, typeof positions>();
    for (const position of positions) {
      const key = normalizeSentenceForOverlap(position.text, locale);
      byText.set(key, [...(byText.get(key) ?? []), position]);
    }
    for (const entries of byText.values()) {
      for (let i = 0; i < entries.length; i++) {
        for (let j = i + 1; j < entries.length; j++) {
          overlaps.push({ kind: "page", locale, a: entries[i]!.target, b: entries[j]!.target, text: entries[i]!.text });
        }
      }
    }

    const subtypeByText = new Map<string, { subtype: string; section: SubtypeSection; index: number }[]>();
    for (const typeKey of TYPE_KEYS) {
      for (const n of [1, 2] as const) {
        for (const section of SECTIONS) {
          (sentences[locale][typeKey]?.[n === 1 ? 0 : 1][section] ?? []).forEach((text, index) => {
            const key = normalizeSentenceForOverlap(text, locale);
            subtypeByText.set(key, [
              ...(subtypeByText.get(key) ?? []),
              { subtype: subtypeCode(typeKey, n), section, index },
            ]);
          });
        }
      }
    }
    for (const position of positions) {
      if (!position.fixed && !undividedTypes.includes(position.target.typeKey)) continue;
      for (const b of subtypeByText.get(normalizeSentenceForOverlap(position.text, locale)) ?? []) {
        overlaps.push({ kind: "subtype", locale, a: position.target, b, text: position.text });
      }
    }
  }

  return overlaps;
}
