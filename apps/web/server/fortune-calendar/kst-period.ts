/**
 * KST 기간 판정 모듈의 스텁이다 (ADR-0005 6절 `kst-period.ts`). TASK-1 이 채운다.
 *
 * 스텁은 반환 타입의 기본값만 돌려주고 throw 하지 않는다.
 * Source 배치 확인(impl 문서 N절 행 10): 켜진 로캘은 `ko` 하나이고 한국어 주소는 접두어 없이 `/result/<id>` 다
 * (`apps/web/i18n/config.ts:14,24-36,57-61`). 기간 판정은 `Date` 의 지역 시간 메서드를 쓰지 않는다.
 */

/** 'YYYY-MM-DD'. 그 주 월요일의 KST 날짜 */
export type WeekKey = string;

/** 'YYYY-MM-DD'. KST 날짜 */
export type DateKey = string;

export function kstWeekKey(_at: Date): WeekKey {
  return "";
}

export function kstYear(_at: Date): number {
  return 0;
}

export function kstDateKey(_at: Date): DateKey {
  return "";
}

/** 그 월요일 00:00:00 KST (= 전날 15:00:00Z) */
export function weekStartsAt(_week: WeekKey): Date {
  return new Date(0);
}

/** 다음 월요일 00:00:00 KST. 구간 밖 */
export function weekEndsAt(_week: WeekKey): Date {
  return new Date(0);
}

/** 월~일 일곱 날 */
export function weekDays(_week: WeekKey): readonly DateKey[] {
  return [];
}

export function nextWeekKey(_week: WeekKey): WeekKey {
  return "";
}

export function previousWeekKey(_week: WeekKey): WeekKey {
  return "";
}

/** 1970-01-05 주가 0 */
export function weekOrdinal(_week: WeekKey): number {
  return 0;
}

/** `nextWeekKey(kstWeekKey(at))` */
export function nextChangeMonday(_at: Date): WeekKey {
  return "";
}

/** `kstYear(at) + 1` */
export function nextNewYear(_at: Date): number {
  return 0;
}

/** 꼴이 맞고 월요일이면 true */
export function isWeekKey(_raw: string): _raw is WeekKey {
  return false;
}

/** 네 자리 숫자 */
export function isYearKey(_raw: string): boolean {
  return false;
}

/** '10월 12일(월) ~ 10월 18일(일)' */
export function formatWeekRangeKo(_week: WeekKey): string {
  return "";
}

/** '10월 19일' */
export function formatMonthDayKo(_date: DateKey): string {
  return "";
}

/** '10월 12일(월)' */
export function formatMonthDayWeekdayKo(_date: DateKey): string {
  return "";
}

/** KST 날짜로 '2026년 10월 14일'. 그룹 만든 날짜 표시 */
export function formatYearMonthDayKo(_at: Date): string {
  return "";
}

/** '월요일' … '일요일' */
export function weekdayKo(_date: DateKey): string {
  return "";
}
