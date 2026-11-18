/**
 * 개인 결과 읽기의 세부형 갈래(ADR-0039 2.8·6절).
 *
 * `reading.subtype` 칸이 생기기 전에도 같은 값을 내도록 읽기 전체가 아니라 나눌 수 있는지와 성격 특징만 받는
 * 낮은 층 함수를 둔다. `result-reading-source` 는 타입으로만 가져온다(평 Node 스크립트도 이 파일을 읽는다).
 */
import type { ReadingSentence } from "./result-reading-source";
import { SUBTYPE_SYSTEM, isTypeSentenceSource } from "./subtypes";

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
