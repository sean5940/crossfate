/** KST 날짜 문자열 `YYYY-MM-DD` 다. 계산은 모두 UTC 산술이라 실행 환경의 TZ 에 기대지 않는다. */
export type IsoDate = string;

const DAY_MS = 86_400_000;

function toUtcMs(date: IsoDate): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new RangeError(`날짜 꼴이 아니다: ${date}`);
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  const ms = Date.UTC(y, m - 1, d);
  if (new Date(ms).toISOString().slice(0, 10) !== date) throw new RangeError(`달력에 없는 날짜다: ${date}`);
  return ms;
}

function fromUtcMs(ms: number): IsoDate {
  return new Date(ms).toISOString().slice(0, 10);
}

/** 달력에 있는 `YYYY-MM-DD` 인지 본다. */
export function isIsoDate(value: string): boolean {
  try {
    toUtcMs(value);
    return true;
  } catch {
    return false;
  }
}

export function addDays(date: IsoDate, days: number): IsoDate {
  return fromUtcMs(toUtcMs(date) + days * DAY_MS);
}

/** date 이하의 가장 가까운 월요일이다. */
export function measurementWeekStart(date: IsoDate): IsoDate {
  const ms = toUtcMs(date);
  const sinceMonday = (new Date(ms).getUTCDay() + 6) % 7;
  return fromUtcMs(ms - sinceMonday * DAY_MS);
}

function fourWeeksFrom(first: IsoDate): readonly IsoDate[] {
  return [0, 7, 14, 21].map((n) => addDays(first, n));
}

/** date 이상의 첫 월요일부터 7일 간격 네 주다. */
export function baselineWeeks(indexingOffDate: IsoDate): readonly IsoDate[] {
  const monday = measurementWeekStart(indexingOffDate);
  return fourWeeksFrom(monday === indexingOffDate ? monday : addDays(monday, 7));
}

/** 기준 넷째 주 다음 월요일이다. 배포 B 가 이 날짜 이후여야 한다. */
export function earliestIndexingDeploy(indexingOffDate: IsoDate): IsoDate {
  return addDays(baselineWeeks(indexingOffDate)[3]!, 7);
}

/** 색인을 연 날이 든 주에서 9주 뒤부터 네 주(9~12주째)다. */
export function afterWeeks(indexingOnDate: IsoDate): readonly IsoDate[] {
  return fourWeeksFrom(addDays(measurementWeekStart(indexingOnDate), 63));
}

export function weeklyAverage(values: readonly number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

export type Judgment = "성공" | "성공 아님";

export function judge(baselineAverage: number, afterAverage: number): Judgment {
  return afterAverage > baselineAverage ? "성공" : "성공 아님";
}

export function judgeEnglish(afterAverage: number): Judgment {
  return afterAverage > 0 ? "성공" : "성공 아님";
}
