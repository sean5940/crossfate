/**
 * KST 기간 판정 모듈이다 (ADR-0005 6절 `kst-period.ts`). 기간 키 판정과 한국어 날짜 틀 다섯을 둔다.
 *
 * Source 배치 확인(impl 문서 N절 행 10): 켜진 로캘은 `ko` 하나이고 한국어 주소는 접두어 없이 `/result/<id>` 다
 * (`apps/web/i18n/config.ts:14,24-36,57-61`).
 * 기간 판정은 `Date` 의 지역 시간 메서드를 쓰지 않는다. 에포크 밀리초에 9시간을 더한 값을 하루 길이로 나눈
 * 정수 일수로 판정한다. 날짜로 되돌릴 때만 UTC 메서드를 쓴다. 서버 시간대와 상관없이 같은 값이 나온다.
 */

/** 'YYYY-MM-DD'. 그 주 월요일의 KST 날짜 */
export type WeekKey = string;

/** 'YYYY-MM-DD'. KST 날짜 */
export type DateKey = string;

const DAY_MS = 86_400_000;
const KST_OFFSET_MS = 9 * 3_600_000;

/**
 * 한국 시각 기준의 해. 운영 스크립트가 이 파일을 Node 로 직접 읽어야 해서 패키지를 거치지 않는다.
 * 식은 `packages/engines/src/kst.ts` 의 `kstYear` 와 같고 단위 테스트가 둘이 같은 값을 내는지 본다.
 */
export function kstYear(at: Date): number {
  return new Date(at.getTime() + KST_OFFSET_MS).getUTCFullYear();
}

/** 1970-01-05(월)의 일수. 1970-01-01 이 일수 0 이다 */
const FIRST_MONDAY_DAY = 4;

/** 순간을 KST 달력의 일수(1970-01-01 이 0)로 바꾼다 */
function kstDayNumber(at: Date): number {
  return Math.floor((at.getTime() + KST_OFFSET_MS) / DAY_MS);
}

function dayNumberToKey(day: number): DateKey {
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

function keyToDayNumber(key: DateKey): number {
  const [year = 0, month = 1, day = 1] = key.split("-").map(Number);
  return Date.UTC(year, month - 1, day) / DAY_MS;
}

/** 월요일이 0 인 요일 번호 */
function weekdayIndex(day: number): number {
  return (((day + 3) % 7) + 7) % 7;
}

export function kstWeekKey(at: Date): WeekKey {
  const day = kstDayNumber(at);
  return dayNumberToKey(day - weekdayIndex(day));
}

export function kstDateKey(at: Date): DateKey {
  return dayNumberToKey(kstDayNumber(at));
}

/** 그 월요일 00:00:00 KST (= 전날 15:00:00Z) */
export function weekStartsAt(week: WeekKey): Date {
  return new Date(keyToDayNumber(week) * DAY_MS - KST_OFFSET_MS);
}

/** 다음 월요일 00:00:00 KST. 구간 밖 */
export function weekEndsAt(week: WeekKey): Date {
  return new Date((keyToDayNumber(week) + 7) * DAY_MS - KST_OFFSET_MS);
}

/** 월~일 일곱 날 */
export function weekDays(week: WeekKey): readonly DateKey[] {
  const monday = keyToDayNumber(week);
  return Array.from({ length: 7 }, (_, offset) => dayNumberToKey(monday + offset));
}

export function nextWeekKey(week: WeekKey): WeekKey {
  return dayNumberToKey(keyToDayNumber(week) + 7);
}

export function previousWeekKey(week: WeekKey): WeekKey {
  return dayNumberToKey(keyToDayNumber(week) - 7);
}

/** 1970-01-05 주가 0 */
export function weekOrdinal(week: WeekKey): number {
  return (keyToDayNumber(week) - FIRST_MONDAY_DAY) / 7;
}

/** `nextWeekKey(kstWeekKey(at))` */
export function nextChangeMonday(at: Date): WeekKey {
  return nextWeekKey(kstWeekKey(at));
}

/** `kstYear(at) + 1` */
export function nextNewYear(at: Date): number {
  return kstYear(at) + 1;
}

/** 꼴이 맞고 월요일이면 true */
export function isWeekKey(raw: string): raw is WeekKey {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return false;
  const day = keyToDayNumber(raw);
  return dayNumberToKey(day) === raw && weekdayIndex(day) === 0;
}

/** 네 자리 숫자 */
export function isYearKey(raw: string): boolean {
  return /^\d{4}$/.test(raw);
}

/** 월요일이 첫 칸이다 */
const WEEKDAY_NAMES_KO = ["월", "화", "수", "목", "금", "토", "일"] as const;

function weekdayShortKo(date: DateKey): string {
  return WEEKDAY_NAMES_KO[weekdayIndex(keyToDayNumber(date))] ?? "";
}

/** '10월 12일(월) ~ 10월 18일(일)' */
export function formatWeekRangeKo(week: WeekKey): string {
  const days = weekDays(week);
  return `${formatMonthDayWeekdayKo(days[0] ?? week)} ~ ${formatMonthDayWeekdayKo(days[6] ?? week)}`;
}

/** '10월 19일' */
export function formatMonthDayKo(date: DateKey): string {
  const [, month, day] = date.split("-").map(Number);
  return `${month}월 ${day}일`;
}

/** '10월 12일(월)' */
export function formatMonthDayWeekdayKo(date: DateKey): string {
  return `${formatMonthDayKo(date)}(${weekdayShortKo(date)})`;
}

/** KST 날짜로 '2026년 10월 14일'. 그룹 만든 날짜 표시 */
export function formatYearMonthDayKo(at: Date): string {
  const [year, month, day] = kstDateKey(at).split("-").map(Number);
  return `${year}년 ${month}월 ${day}일`;
}

/** '월요일' … '일요일' */
export function weekdayKo(date: DateKey): string {
  return `${weekdayShortKo(date)}요일`;
}
