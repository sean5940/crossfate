/**
 * 로또 번호 생성의 스텁이다 (ADR-0005 6절 `lotto.ts`). TASK-2 가 채운다.
 * 보안 난수가 아니고 결제 판정에 쓰지 않는다. 씨앗 문자열은 `<LOTTO_SEED_PREFIX>|<matchId>|<week>` 다.
 */

import type { WeekKey } from "./kst-period";

/** 오름차순 여섯 수 */
export type LottoLine = readonly [number, number, number, number, number, number];

/** 다섯 줄이고 서로 다르다. */
export function lottoLines(_matchId: string, _week: WeekKey): readonly LottoLine[] {
  return [];
}

/** '3 · 11 · 19 · 24 · 32 · 41' */
export function formatLottoLine(_line: LottoLine): string {
  return "";
}

export const LOTTO_SEED_PREFIX = "fortune-calendar/lotto/v1";
