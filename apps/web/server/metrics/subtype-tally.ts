/**
 * 반응을 세부형별로 세는 계산 모듈의 스텁이다(ADR-0045 2.6·6절). 반응 집계 task 가 실제 규칙으로 바꾼다.
 * 지금은 반응 행을 읽지 않고 빈 결과만 낸다.
 *
 * 운영자가 Node 로 직접 읽는 파일이라 상대 import 에 `.ts` 확장자를 붙이고 `@/` 별칭을 쓰지 않는다.
 */
import type { ReactionRecord } from "../reactions/reaction-store.ts";
import type { SubtypeCode } from "../result-view/subtypes.ts";
import type { Period } from "./period.ts";

export interface SubtypeTallyItem {
  itemKey: string;
  yes: number;
  no: number;
  yesRatePercent: number;
}

/** `items` 는 `itemKey` 오름차순이다. */
export interface SubtypeTallyGroup {
  variant: SubtypeCode;
  yes: number;
  no: number;
  yesRatePercent: number;
  items: SubtypeTallyItem[];
}

export interface SubtypeTallyResult {
  period: Period;
  /** `variant` 오름차순이고 기간 안 행이 없는 코드는 없다. */
  subtypes: SubtypeTallyGroup[];
  /** `variantOfItemKey` 가 null 인 키의 행이다. 행이 없으면 0·0·null·빈 목록이다. */
  unclassified: { yes: number; no: number; yesRatePercent: number | null; items: SubtypeTallyItem[] };
}

/** 스텁이라 항상 `null` 이다. */
export function variantOfItemKey(_itemKey: string): SubtypeCode | null {
  return null;
}

/** 스텁이라 반응 행과 상관없이 빈 결과를 낸다. */
export function tallyReactionsBySubtype(_records: readonly ReactionRecord[], period: Period): SubtypeTallyResult {
  return { period, subtypes: [], unclassified: { yes: 0, no: 0, yesRatePercent: null, items: [] } };
}

/** 스텁이라 출력 줄이 없다. */
export function formatSubtypeTally(_result: SubtypeTallyResult): string[] {
  return [];
}
