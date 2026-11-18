/**
 * 세부형 문장.
 *
 * 대유형(유형 키) 하나는 세부형 둘로 나뉘고(ADR-0039), 개인 결과의 성격·재물 절에서
 * 대유형 판정이 고르던 문장을 같은 slot 의 세부형 문장으로 바꾼다. 이 파일은 그 문장
 * 묶음 `SUBTYPE_SENTENCES` 와, 바꿀 자리를 알려 주는 공용 문장 목록, 세부형끼리 문장이
 * 겹치는지 검사하는 함수를 둔다.
 *
 * 문장 자료(`data/`)는 아직 비어 있다. 문장을 쓰는 task 가 채운다.
 */

import { TYPE_KEYS, type TypeKey } from "@crossfate/axes";

import type { SubtypeNumber } from "../../../axes/src/subtypes";
import { domainCopy } from "../domainCopy";
import type { NarrateLocale } from "../timing";
import { SUBTYPE_SENTENCES_01_16 } from "./data/types-01-16";
import { SUBTYPE_SENTENCES_17_32 } from "./data/types-17-32";

export type SubtypeSection = "personality" | "wealth";

/** slot 순 문장 목록. 길이는 그 대유형의 공용 목록과 같다. */
export interface SubtypeSentenceSet {
  personality: readonly string[];
  wealth: readonly string[];
}

/** `[0]` 이 세부형 1, `[1]` 이 세부형 2 다. */
export const SUBTYPE_SENTENCES: Readonly<
  Record<NarrateLocale, Readonly<Record<TypeKey, readonly [SubtypeSentenceSet, SubtypeSentenceSet]>>>
> = {
  ko: { ...SUBTYPE_SENTENCES_01_16.ko, ...SUBTYPE_SENTENCES_17_32.ko },
  en: { ...SUBTYPE_SENTENCES_01_16.en, ...SUBTYPE_SENTENCES_17_32.en },
};

/** 자료가 없는 유형·세부형이면 빈 목록이다. */
export function subtypeSentences(
  typeKey: TypeKey,
  n: SubtypeNumber,
  section: SubtypeSection,
  locale: NarrateLocale,
): readonly string[] {
  return SUBTYPE_SENTENCES[locale][typeKey]?.[n === 1 ? 0 : 1][section] ?? [];
}

/**
 * 지금 대유형 판정이 그 절에서 고르는 공용 문장 목록을 slot 순으로 낸다.
 * 성격은 유형 키 첫 칸(발산·축적)이 가리키는 영역 A 문장, 재물은 둘째 칸(순환·축적)이
 * 가리키는 영역 B 문장이다. slot 0 이 제목줄, 1 이 설명, 2 부터 짚을 점이다.
 */
export function sharedTypeSentences(
  typeKey: TypeKey,
  section: SubtypeSection,
  locale: NarrateLocale,
): readonly string[] {
  const parts = typeKey.split("-");
  const copy =
    section === "personality"
      ? domainCopy("A", parts[0] === "발산" ? 1 : -1, locale)
      : domainCopy("B", parts[1] === "순환" ? 1 : -1, locale);
  return [copy.headline, copy.copy, ...copy.points];
}

/** 앞뒤 공백, 유니코드 구두점·기호, 공백을 모두 지우고 영어는 소문자로 바꾼다. 한글은 그대로 둔다. */
export function normalizeSentenceForOverlap(text: string, locale: NarrateLocale): string {
  const stripped = text.trim().replace(/[\p{P}\p{S}\s]/gu, "");
  return locale === "en" ? stripped.toLowerCase() : stripped;
}

export interface SubtypeOverlap {
  locale: NarrateLocale;
  section: SubtypeSection;
  a: { typeKey: TypeKey; n: SubtypeNumber };
  b: { typeKey: TypeKey; n: SubtypeNumber };
  text: string;
}

const OVERLAP_LOCALES: readonly NarrateLocale[] = ["ko", "en"];
const OVERLAP_SECTIONS: readonly SubtypeSection[] = ["personality", "wealth"];
const SUBTYPE_NUMBERS: readonly SubtypeNumber[] = [1, 2];

/**
 * 서로 다른 세부형 두 개가 같은 로캘·같은 절에서 정규화 뒤 같은 문장을 가진 경우를 모두 낸다.
 * 같은 대유형 안과 다른 대유형 사이를 모두 본다. 같은 세부형 안의 성격·재물 사이는 보지 않는다.
 */
export function subtypeSentenceOverlaps(): readonly SubtypeOverlap[] {
  const overlaps: SubtypeOverlap[] = [];

  for (const locale of OVERLAP_LOCALES) {
    for (const section of OVERLAP_SECTIONS) {
      const byText = new Map<string, { typeKey: TypeKey; n: SubtypeNumber; text: string }[]>();
      for (const typeKey of TYPE_KEYS) {
        for (const n of SUBTYPE_NUMBERS) {
          for (const text of subtypeSentences(typeKey, n, section, locale)) {
            const key = normalizeSentenceForOverlap(text, locale);
            byText.set(key, [...(byText.get(key) ?? []), { typeKey, n, text }]);
          }
        }
      }

      for (const entries of byText.values()) {
        for (let i = 0; i < entries.length; i++) {
          for (let j = i + 1; j < entries.length; j++) {
            const a = entries[i]!;
            const b = entries[j]!;
            if (a.typeKey === b.typeKey && a.n === b.n) continue;
            overlaps.push({
              locale,
              section,
              a: { typeKey: a.typeKey, n: a.n },
              b: { typeKey: b.typeKey, n: b.n },
              text: a.text,
            });
          }
        }
      }
    }
  }

  return overlaps;
}
