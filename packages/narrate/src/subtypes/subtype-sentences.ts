/**
 * 세부형 문장.
 *
 * 나눌 수 있는 대유형(유형 키) 하나는 세부형 둘로 나뉘고(ADR-0039), 개인 결과의 성격·재물 절에서
 * 대유형 판정이 고르던 문장을 같은 slot 의 세부형 문장으로 바꾼다. 이 파일은 그 문장
 * 묶음 `SUBTYPE_SENTENCES` 와, 바꿀 자리를 알려 주는 공용 문장 목록, 세부형 문장이
 * 다른 세부형 문장이나 나눌 수 없는 대유형의 공용 문장과 겹치는지 검사하는 함수를 둔다.
 *
 * 한국어·영어 문장은 `data/` 에, 그 밖의 언어는 `../rich/data/<언어>/subtypes.json` 에 있다. 세부형 표를 다시 만들면 나누는 소축이 바뀐 대유형의 문장도 함께 고친다.
 * axes 의 세부형 모듈은 패키지 index 가 내보내기 전에도 쓰도록 상대 경로로 가져온다.
 */

import { TYPE_KEYS, type TypeKey } from "@crossfate/axes";

import { isDividedType, type SubtypeNumber } from "../../../axes/src/subtypes";
import { domainCopy } from "../domainCopy";
import { NARRATE_LOCALES, RICH_LOCALES, type NarrateLocale, type RichLocale } from "../rich/locales";
import { RICH_SENTENCES } from "../rich/sentence-packs";
import { SUBTYPE_SENTENCES_01_16 } from "./data/types-01-16";
import { SUBTYPE_SENTENCES_17_32 } from "./data/types-17-32";

export type SubtypeSection = "personality" | "wealth";

/** slot 순 문장 목록. 길이는 그 대유형의 공용 목록과 같다. */
export interface SubtypeSentenceSet {
  personality: readonly string[];
  wealth: readonly string[];
}

export type SubtypeSentencePair = readonly [SubtypeSentenceSet, SubtypeSentenceSet];
type SubtypeSentenceData = Readonly<Partial<Record<TypeKey, SubtypeSentencePair>>>;

/** 자료 두 파일을 합치고 자료에 없는 유형 키를 `null` 로 채운다. */
function mergeLocale(...parts: readonly SubtypeSentenceData[]): Readonly<Record<TypeKey, SubtypeSentencePair | null>> {
  const merged: SubtypeSentenceData = Object.assign({}, ...parts);
  return Object.fromEntries(TYPE_KEYS.map((typeKey) => [typeKey, merged[typeKey] ?? null])) as Record<
    TypeKey,
    SubtypeSentencePair | null
  >;
}

type SubtypeSentenceTable = Readonly<Record<TypeKey, SubtypeSentencePair | null>>;

/** `[0]` 이 세부형 1, `[1]` 이 세부형 2 다. 나눌 수 없는 대유형(과 자료를 아직 쓰지 않은 유형)은 `null` 이다. */
export const SUBTYPE_SENTENCES: Readonly<Record<NarrateLocale, SubtypeSentenceTable>> = {
  ko: mergeLocale(SUBTYPE_SENTENCES_01_16.ko, SUBTYPE_SENTENCES_17_32.ko),
  en: mergeLocale(SUBTYPE_SENTENCES_01_16.en, SUBTYPE_SENTENCES_17_32.en),
  ...(Object.fromEntries(
    RICH_LOCALES.map((locale) => [locale, mergeLocale(RICH_SENTENCES[locale].subtypes)]),
  ) as Record<RichLocale, SubtypeSentenceTable>),
};

/** 나눌 수 없는 대유형이거나 자료가 없는 유형·세부형이면 빈 목록이다. */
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
  text: string;
  a: { typeKey: TypeKey; n: SubtypeNumber };
  /** `subtype` 은 다른 세부형 문장 묶음, `shared` 는 나눌 수 없는 대유형의 공용 문장과 겹친 것이다. */
  against: "subtype" | "shared";
  /** `against` 가 `shared` 면 `n` 이 `null` 이고 `typeKey` 는 나눌 수 없는 대유형이다. */
  b: { typeKey: TypeKey; n: SubtypeNumber | null };
}

/** 겹침 검사가 읽는 자료다. 시험이 손으로 만든 자료를 넣을 수 있게 인자로 받는다. */
export interface SubtypeOverlapData {
  sentences: Readonly<Partial<Record<NarrateLocale, Readonly<Partial<Record<TypeKey, SubtypeSentencePair | null>>>>>>;
  /** 공용 문장과 견줄 나눌 수 없는 대유형 목록이다. */
  undividedTypes: readonly TypeKey[];
}

const OVERLAP_SECTIONS: readonly SubtypeSection[] = ["personality", "wealth"];
const SUBTYPE_NUMBERS: readonly SubtypeNumber[] = [1, 2];

/**
 * 로캘·절마다 정규화 뒤 같은 문장을 모두 낸다.
 * (가) 서로 다른 세부형 문장 묶음 쌍(같은 대유형 안과 다른 대유형 사이 모두),
 * (나) 세부형 문장 묶음마다 나눌 수 없는 대유형의 공용 문장(`sharedTypeSentences`)을 본다.
 * 같은 세부형 안의 성격·재물 사이, 나눌 수 없는 대유형끼리, 자기 대유형 공용 문장과의 겹침은 보지 않는다.
 * 인자를 주지 않으면 `SUBTYPE_SENTENCES` 와 `SUBTYPE_SPEC` 의 `null` 유형을 읽는다.
 */
export function subtypeSentenceOverlaps(data?: SubtypeOverlapData): readonly SubtypeOverlap[] {
  const sentences = data?.sentences ?? SUBTYPE_SENTENCES;
  const undividedTypes = data?.undividedTypes ?? TYPE_KEYS.filter((typeKey) => !isDividedType(typeKey));
  const overlaps: SubtypeOverlap[] = [];

  for (const locale of NARRATE_LOCALES) {
    for (const section of OVERLAP_SECTIONS) {
      const byText = new Map<string, { typeKey: TypeKey; n: SubtypeNumber; text: string }[]>();
      for (const typeKey of TYPE_KEYS) {
        for (const n of SUBTYPE_NUMBERS) {
          for (const text of sentences[locale]?.[typeKey]?.[n === 1 ? 0 : 1][section] ?? []) {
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
              text: a.text,
              a: { typeKey: a.typeKey, n: a.n },
              against: "subtype",
              b: { typeKey: b.typeKey, n: b.n },
            });
          }
        }
      }

      for (const undivided of undividedTypes) {
        const shared = new Set(
          sharedTypeSentences(undivided, section, locale).map((text) => normalizeSentenceForOverlap(text, locale)),
        );
        for (const [key, entries] of byText) {
          if (!shared.has(key)) continue;
          for (const entry of entries) {
            overlaps.push({
              locale,
              section,
              text: entry.text,
              a: { typeKey: entry.typeKey, n: entry.n },
              against: "shared",
              b: { typeKey: undivided, n: null },
            });
          }
        }
      }
    }
  }

  return overlaps;
}
