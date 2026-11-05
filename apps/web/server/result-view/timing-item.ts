/**
 * 반응 묶음의 시기 항목(E2) 키와 특징 문장이 어느 소축에서 왔는지 고르는 함수. 구현 전 스텁이다(ADR-0027 6절).
 */
import type { SubAxisId, TimingBand } from "@crossfate/axes";

import type { ResultReading, SentenceSource } from "./result-reading-source";

export const TIMING_ITEM_SYSTEM = "axis_e2";

export function timingItemKey(band: TimingBand): string {
  void band;
  return "";
}

/** 성격 특징 반응 항목 키와 시기 항목 키를 함께 낸다. 반응 저장 요청의 항목 키 검증이 쓴다. */
export function reactionItemKeysOf(reading: ResultReading): readonly string[] {
  void reading;
  return [];
}

export type TraitAxis = SubAxisId | "type";

export const TRAIT_AXES: readonly TraitAxis[] = [];

export function traitAxisOfSource(source: SentenceSource): TraitAxis {
  void source;
  return "" as TraitAxis;
}
