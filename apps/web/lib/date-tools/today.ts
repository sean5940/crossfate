/**
 * 「결과 보기」 전에도 필요한 오늘과 달 목록이다.
 * 엔진의 `todayKst`·`taekilMonthOptions` 와 같은 값을 낸다. 엔진 것을 바로 가져오면 하루 글까지 첫 묶음에 들어간다.
 */
import type { DateKey, YearMonth } from "@crossfate/engines/date-tools";

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

export function todayInKorea(nowMs: number): DateKey {
  return new Date(nowMs + KST_OFFSET_MS).toISOString().slice(0, 10);
}

/** 오늘이 든 달부터 한 해 뒤 같은 달까지 열세 개다. */
export function monthOptions(today: DateKey): readonly YearMonth[] {
  const year = Number(today.slice(0, 4));
  const monthIndex = Number(today.slice(5, 7)) - 1;
  return Array.from({ length: 13 }, (_, step) => new Date(Date.UTC(year, monthIndex + step, 1)).toISOString().slice(0, 7));
}

/** 고른 달이 목록에 없으면 오늘이 든 달이다. 열어 둔 사이 달이 바뀌면 고른 달이 목록에서 빠질 수 있다. */
export function pickableMonth(chosen: YearMonth | null, today: DateKey): YearMonth {
  return chosen !== null && monthOptions(today).includes(chosen) ? chosen : today.slice(0, 7);
}
