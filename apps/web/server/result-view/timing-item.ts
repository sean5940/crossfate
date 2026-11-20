/**
 * 반응 묶음의 시기 항목(E2) 키와 특징 문장이 어느 소축에서 왔는지 고르는 함수(ADR-0027 6절).
 */
import { SUB_AXIS_IDS } from "@crossfate/axes";
import type { SubAxisId, TimingBand } from "@crossfate/axes";

import { itemKeyOf, selectReactionItems } from "./reaction-items";
import type { ResultReading, SentenceSource } from "./result-reading-source";

export const TIMING_ITEM_SYSTEM = "axis_e2";

export function timingItemKey(band: TimingBand): string {
  return itemKeyOf({ system: TIMING_ITEM_SYSTEM, verdict: band, slot: 0 });
}

/** 성격 특징 반응 항목 키와 시기 항목 키를 함께 낸다. 반응 저장 요청의 항목 키 검증이 쓴다. */
export function reactionItemKeysOf(reading: ResultReading): readonly string[] {
  return [
    ...selectReactionItems(reading.personality.features).map((item) => item.itemKey),
    timingItemKey(reading.timing.band),
  ];
}

export type TraitAxis = SubAxisId | "type";

export const TRAIT_AXES: readonly TraitAxis[] = [...SUB_AXIS_IDS, "type"];

/**
 * 출처가 시기 축(E2·E3)이면 참이다. 시기 항목의 출처이거나, 소축 문장의 판정 이름이 E2·E3 로 시작한다.
 * 성격 특징에서 그 문장을 뺄 때 쓴다. `result-reading-source.ts`(server-only)를 값으로 import 하면
 * `result-reading.ts` 와 순환하므로 판정 본체를 여기에 둔다.
 */
export function isTimingSource(source: SentenceSource): boolean {
  if (source.system === TIMING_ITEM_SYSTEM) return true;
  return source.system === "axis" && /^E[23]_/.test(source.verdict);
}

/** 특징 문장 출처를 소축 id 로 옮긴다. 시기 항목은 E2, 소축 문장은 그 소축, 영역 문장은 유형 전체(`type`)다. */
export function traitAxisOfSource(source: SentenceSource): TraitAxis {
  if (source.system === TIMING_ITEM_SYSTEM) return "E2";
  if (source.system === "axis") return source.verdict.split("_")[0] as SubAxisId;
  return "type";
}
