/**
 * 개인 결과 읽기의 세부형 갈래(ADR-0039 2.8·6절).
 *
 * `reading.subtype` 칸이 생기기 전에도 같은 값을 내도록 읽기 전체가 아니라 나눌 수 있는지와 성격 특징만 받는
 * 낮은 층 함수를 둔다. `result-reading-source` 는 타입으로만 가져온다(평 Node 스크립트도 이 파일을 읽는다).
 */
import { isDividedType, type Subtype, type TypeKey } from "@crossfate/axes";
import { subtypeSentences, typePageSentences, type NarrateLocale, type SubtypeSection } from "@crossfate/narrate";

import type { ReadingSentence, ResultReading } from "./result-reading-source";
import {
  SUBTYPE_SYSTEM,
  WEALTH_SECTION_ID,
  isTypeSentenceSource,
  subtypeCodeOf,
  typeSentenceIndexOf,
} from "./subtypes";

/** 세부형 문장 자료가 있는 로캘이다. 그 밖 로캘은 문장과 출처를 바꾸지 않는다. */
function isSubtypeSentenceLocale(locale: string): locale is NarrateLocale {
  return locale === "ko" || locale === "en";
}

/**
 * 성격·재물 절의 대유형 판정 자리 문장을 세부형 문장으로 바꾸고 `reading.subtype.code` 를 채운다(ADR-0039 2.4).
 * 나눌 수 없는 대유형은 코드를 채우고 대유형 판정 자리 문장을 유형 페이지 문장으로 바꾼다(`applyTypePageSentences`).
 * ko·en 밖 로캘은 코드만 채우고 문장·출처는 그대로 둔다.
 * 바꾸는 자리는 공용 목록 순번(`typeSentenceIndexOf`)이고 순번이 같은 세부형 문장이 없으면 그 문장도 그대로 둔다.
 */
export function applySubtypeSentences(reading: ResultReading, subtype: Subtype): ResultReading {
  const code = subtypeCodeOf(subtype);
  const filled: ResultReading = { ...reading, subtype: { ...reading.subtype, code } };
  if (subtype.axis === null) return applyTypePageSentences(filled, subtype.typeKey);
  if (!isSubtypeSentenceLocale(reading.locale)) return filled;
  const locale = reading.locale;

  const replace = (sentences: readonly ReadingSentence[], section: SubtypeSection): ReadingSentence[] =>
    sentences.map((sentence) => {
      const index = typeSentenceIndexOf(sentence.source, section);
      if (index === null) return sentence;
      const text = subtypeSentences(subtype.typeKey, subtype.n, section, locale)[index];
      return text === undefined ? sentence : { text, source: { system: SUBTYPE_SYSTEM, verdict: code, slot: index } };
    });

  return {
    ...filled,
    personality: {
      features: replace(reading.personality.features, "personality"),
      others: replace(reading.personality.others, "personality"),
    },
    sections: reading.sections.map((section) =>
      section.kind === "sentences" && section.id === WEALTH_SECTION_ID
        ? { ...section, sentences: replace(section.sentences, "wealth") }
        : section,
    ),
  };
}

/**
 * 나눌 수 없는 대유형의 성격·재물 절에서 대유형 판정 자리 문장을 유형 페이지의 같은 절 문장으로 바꾼다(ADR-0045 2.4).
 * 같은 순번(`typeSentenceIndexOf`)의 `typePageSentences` 문장이고 출처·순서·개수는 그대로다.
 * 나눌 수 있는 대유형과 ko·en 밖 로캘은 그대로 돌려준다.
 */
export function applyTypePageSentences(reading: ResultReading, typeKey: TypeKey): ResultReading {
  if (isDividedType(typeKey) || !isSubtypeSentenceLocale(reading.locale)) return reading;
  const locale = reading.locale;

  const replace = (sentences: readonly ReadingSentence[], section: SubtypeSection): ReadingSentence[] =>
    sentences.map((sentence) => {
      const index = typeSentenceIndexOf(sentence.source, section);
      if (index === null) return sentence;
      const text = typePageSentences(typeKey, section, locale)[index];
      return text === undefined ? sentence : { ...sentence, text };
    });

  return {
    ...reading,
    personality: {
      features: replace(reading.personality.features, "personality"),
      others: replace(reading.personality.others, "personality"),
    },
    sections: reading.sections.map((section) =>
      section.kind === "sentences" && section.id === WEALTH_SECTION_ID
        ? { ...section, sentences: replace(section.sentences, "wealth") }
        : section,
    ),
  };
}

/**
 * 세부형 출처 문장의 출처만 세부형 문장으로 바꾸기 전 판정(`domain:<영역>_positive`)으로 되돌린 사본을 낸다.
 * 근거 보기 출처 줄과 판정 묶음(`groupRuns`)은 이 출처를 읽는다. 글·순서·길이는 그대로다.
 */
export function typeJudgmentSentencesOf(
  sentences: readonly ReadingSentence[],
  area: "A" | "B",
): readonly ReadingSentence[] {
  return sentences.map((sentence) =>
    sentence.source.system === SUBTYPE_SYSTEM
      ? { ...sentence, source: { system: "domain", verdict: `${area}_positive`, slot: sentence.source.slot } }
      : sentence,
  );
}

/**
 * `subtype-trait`: 나눌 수 있는 대유형이고 성격 특징에 세부형 문장(대유형 판정 자리)이 있다.
 * `axis-only`: 나눌 수 있는 대유형이고 성격 특징이 모두 소축 문장이다.
 * `undivided`: 나눌 수 없는 대유형이다.
 */
export type SubtypeResultKind = "subtype-trait" | "axis-only" | "undivided";

/** 세부형 문장으로 바꾸기 전과 바꾼 뒤의 성격 특징에서 같은 값을 낸다(바꾸는 자리가 같다). */
export function subtypeKindOfFeatures(divided: boolean, features: readonly ReadingSentence[]): SubtypeResultKind {
  if (!divided) return "undivided";
  const hasTypeSentence = features.some(
    (feature) => feature.source.system === SUBTYPE_SYSTEM || isTypeSentenceSource(feature.source, "personality"),
  );
  return hasTypeSentence ? "subtype-trait" : "axis-only";
}

/** 결과 읽기의 갈래다. 가르는 소축이 없으면(나눌 수 없는 대유형) `undivided` 다. */
export function subtypeResultKindOf(reading: ResultReading): SubtypeResultKind {
  return subtypeKindOfFeatures(reading.subtype.axis !== null, reading.personality.features);
}
