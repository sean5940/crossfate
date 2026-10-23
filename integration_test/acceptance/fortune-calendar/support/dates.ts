/**
 * 운세 달력 인수 테스트의 날짜 도우미와 날짜 기대값 표다.
 *
 * 날짜 산술은 `Date.UTC` 와 일 단위 정수로만 한다. `getDate`·`getMonth`·`getDay` 같은 지역 시간 메서드는 쓰지 않는다.
 * 그래서 실행기의 TZ 가 UTC 든 Asia/Seoul 이든 같은 값이 나온다. 요일은 `getUTCDay` 로 읽는다.
 * KST 시각은 `kstAt` 이 `+09:00` 오프셋을 붙인 ISO 문자열로 만든다.
 *
 * 표 값은 테스트 계획 1절(ADR-0005 2절 식)을 손으로 계산한 기대값이다. 구현 함수를 부르지 않는다.
 * 일진 순번은 (JDN + 49) mod 60 이고 2026-10-12 의 JDN 은 2461326, 요일은 월요일이다.
 *
 * - `ymdAddDays(ymd, days)`: 'YYYY-MM-DD' 에 일수를 더한 날짜다. 빼려면 음수를 준다.
 * - `julianDayNumber(ymd)`: 그레고리력 날짜의 율리우스 일수다.
 * - `weekdayOf(ymd)`: 0(일)~6(토)이다. 월요일은 1이다.
 * - `kstAt(ymd, time)`: 그 날짜 그 시각(KST)의 `Date` 다. `time` 의 기본값은 정오다.
 * - `ganzhiName(index)`: 육십갑자 순번의 이름이다(0 갑자, 55 기미).
 * - `DAY_TABLE`: 2026-10-12~18 일곱 날의 순번·일진·관계·날 점수다. `PAIR_X` 의 a(갑, 목)와 b(정, 화) 기준이다.
 * - `PAIR_X_WEEKS`: 표 아래 줄의 주 단위 기대값이다. 2026-10-12 주와 2026-10-19 주, 해 경계 주 둘이다.
 * - `YEAR_PILLAR_INDEX`: 세운 순번이다(2026 병오 42, 2027 정미 43, 2028 무신 44).
 */

const DAY_MS = 86_400_000;

const YMD = /^(\d{4})-(\d{2})-(\d{2})$/;

function parts(ymd: string): { year: number; month: number; day: number } {
  const match = YMD.exec(ymd);
  if (match === null) throw new Error(`YYYY-MM-DD 꼴이 아니다: ${JSON.stringify(ymd)}`);
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
}

function utcMs(ymd: string): number {
  const { year, month, day } = parts(ymd);
  return Date.UTC(year, month - 1, day);
}

export function ymdAddDays(ymd: string, days: number): string {
  return new Date(utcMs(ymd) + days * DAY_MS).toISOString().slice(0, 10);
}

export function julianDayNumber(ymd: string): number {
  const { year, month, day } = parts(ymd);
  const shift = Math.floor((14 - month) / 12);
  const y = year + 4800 - shift;
  const m = month + 12 * shift - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

export function weekdayOf(ymd: string): number {
  return new Date(utcMs(ymd)).getUTCDay();
}

export function kstAt(ymd: string, time = "12:00:00"): Date {
  parts(ymd);
  return new Date(`${ymd}T${time}+09:00`);
}

const STEM_NAMES = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"] as const;
const BRANCH_NAMES = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"] as const;

export function ganzhiName(index: number): string {
  return `${STEM_NAMES[index % 10]}${BRANCH_NAMES[index % 12]}`;
}

export type TenGodRelation = "peer" | "output" | "wealth" | "officer" | "resource";

export interface DayRow {
  date: string;
  index: number;
  ganzhi: string;
  relationA: TenGodRelation;
  relationB: TenGodRelation;
  score: number;
}

export const DAY_TABLE: readonly DayRow[] = [
  { date: "2026-10-12", index: 55, ganzhi: "기미", relationA: "wealth", relationB: "output", score: 1 },
  { date: "2026-10-13", index: 56, ganzhi: "경신", relationA: "officer", relationB: "wealth", score: -1 },
  { date: "2026-10-14", index: 57, ganzhi: "신유", relationA: "officer", relationB: "wealth", score: -1 },
  { date: "2026-10-15", index: 58, ganzhi: "임술", relationA: "resource", relationB: "officer", score: 1 },
  { date: "2026-10-16", index: 59, ganzhi: "계해", relationA: "resource", relationB: "officer", score: 1 },
  { date: "2026-10-17", index: 0, ganzhi: "갑자", relationA: "peer", relationB: "resource", score: 3 },
  { date: "2026-10-18", index: 1, ganzhi: "을축", relationA: "peer", relationB: "resource", score: 3 },
];

export const JDN_2026_10_12 = 2461326;

export interface WeekFacts {
  /** 해 경계 주는 표에 없어 비어 있다. */
  weekOrdinal?: number;
  /** 판 번호. weekOrdinal 이 짝수면 0, 홀수면 1 이다. */
  pool?: 0 | 1;
  /** 판 안 순번 식의 값이다. 한 줄 운세는 이 값을 판 길이로 나눈 나머지 번째 문장이다. */
  poolIndexValue?: number;
  weekNumber: number;
  personalWeekA: number;
  personalWeekB: number;
  dominantA?: TenGodRelation;
  dominantB?: TenGodRelation;
  bestDay?: string;
}

export const PAIR_X_WEEKS: Readonly<Record<string, WeekFacts>> = {
  "2026-10-12": {
    weekOrdinal: 2962,
    pool: 0,
    poolIndexValue: 35,
    weekNumber: 41,
    personalWeekA: 4,
    personalWeekB: 9,
    dominantA: "resource",
    dominantB: "resource",
    bestDay: "2026-10-17",
  },
  "2026-10-19": {
    weekOrdinal: 2963,
    pool: 1,
    poolIndexValue: 927,
    weekNumber: 42,
    personalWeekA: 5,
    personalWeekB: 1,
    dominantA: "output",
    dominantB: "peer",
    bestDay: "2026-10-19",
  },
  "2026-12-28": { weekNumber: 52, personalWeekA: 6, personalWeekB: 2 },
  "2027-01-04": { weekNumber: 1, personalWeekA: 1, personalWeekB: 6 },
};

/** 2026 개인년 수 a 8·b 4. 2027 개인년 수 a 9·b 5. */
export const PERSONAL_YEAR = {
  "2026": { a: 8, b: 4 },
  "2027": { a: 9, b: 5 },
} as const;

export const YEAR_PILLAR_INDEX: Readonly<Record<number, number>> = { 2026: 42, 2027: 43, 2028: 44 };

/** 2000-01-01 의 일주 순번이다. */
export const DAY_PILLAR_INDEX_2000_01_01 = 54;
