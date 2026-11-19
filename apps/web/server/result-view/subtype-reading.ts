/**
 * 개인 결과 읽기의 세부형 갈래(ADR-0039 2.8·6절).
 *
 * `reading.subtype` 칸이 생기기 전에도 같은 값을 내도록 읽기 전체가 아니라 나눌 수 있는지와 성격 특징만 받는
 * 낮은 층 함수를 둔다. `result-reading-source` 는 타입으로만 가져온다(평 Node 스크립트도 이 파일을 읽는다).
 */
import type { Subtype } from "@crossfate/axes";

import type { ReadingSentence, ResultReading } from "./result-reading-source";
import { SUBTYPE_SYSTEM, isTypeSentenceSource } from "./subtypes";

/**
 * 성격·재물 절의 대유형 판정 자리 문장을 세부형 문장으로 바꾼다(ADR-0039 2.4).
 * 세부형 문장 자료가 아직 없어 지금은 받은 읽기를 그대로 돌려준다. 문장을 바꾸는 task 가 채운다.
 */
export function applySubtypeSentences(reading: ResultReading, _subtype: Subtype): ResultReading {
  return reading;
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
