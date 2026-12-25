/**
 * 「결과 보기」 전에도 필요한 오늘과 달 목록이다.
 * 엔진의 `todayKst`·`taekilMonthOptions` 와 같은 값을 낸다. 엔진 것을 바로 가져오면 하루 글까지 첫 묶음에 들어간다.
 */
import type { DateKey, YearMonth } from "@crossfate/engines/date-tools";

import type { AppLocale } from "../../i18n/config";

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

export function todayInKorea(nowMs: number): DateKey {
  return new Date(nowMs + KST_OFFSET_MS).toISOString().slice(0, 10);
}

/** 기기 달력의 날짜다. */
function todayOnDevice(nowMs: number): DateKey {
  const now = new Date(nowMs);
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())).toISOString().slice(0, 10);
}

/**
 * 그 언어 화면의 오늘이다. 일진은 달력 날짜 하나로 정해지므로 보는 사람의 달력과 같아야 한다.
 * 한국어 화면은 「한국 시각 자정」 을 지키고 다른 언어 화면은 기기 날짜를 쓴다. 화면이 어느 쪽인지 글로 밝힌다.
 */
export function todayFor(locale: AppLocale, nowMs: number): DateKey {
  return locale === "ko" ? todayInKorea(nowMs) : todayOnDevice(nowMs);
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

/** 만세력이 십신을 알려 줄 해다. 나이표처럼 11월부터 새해를 읽고, 해가 바뀌면 그대로 올해가 된다. */
export function readingYear(todayKst: DateKey): number {
  return Number(todayKst.slice(0, 4)) + (Number(todayKst.slice(5, 7)) >= 11 ? 1 : 0);
}
