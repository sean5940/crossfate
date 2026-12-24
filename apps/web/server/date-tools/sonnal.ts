// 한 달의 손 없는 날 달력과 그 달에만 맞는 글을 만든다. 손 없는 날 판정은 엔진 것을 그대로 쓴다.
import { isSonFreeDay, solarToLunar, taekilRuleLines } from "@crossfate/engines/date-tools";
import { withJosa } from "@crossfate/narrate";

import { SONNAL_MONTHS, type SonnalMonth } from "@/lib/date-tools/sonnal";

type Lunar = NonNullable<ReturnType<typeof solarToLunar>>;

export interface SonnalDay {
  /** 「2027-01-06」 꼴이다. */
  date: string;
  day: number;
  /** 일요일이 0 이다. */
  weekday: number;
  lunar: Lunar;
  sonFree: boolean;
}

export interface SonnalCalendar {
  month: SonnalMonth;
  days: readonly SonnalDay[];
  sonFreeDays: readonly SonnalDay[];
}

/** 택일 화면이 보이는 규칙 글과 같은 글이다. */
export const SON_RULE_TEXT: string = taekilRuleLines("move").find(({ key }) => key === "son")?.text ?? "";

const WEEKDAYS = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];

export function weekdayName(weekday: number): string {
  return WEEKDAYS[weekday] ?? "";
}

export function isWeekend({ weekday }: Pick<SonnalDay, "weekday">): boolean {
  return weekday === 0 || weekday === 6;
}

function lunarOf(date: Date): Lunar {
  const key = date.toISOString().slice(0, 10);
  const lunar = solarToLunar(key);
  if (lunar === null) throw new Error(`${key} 의 음력 날짜를 얻지 못했습니다`);
  return lunar;
}

function numbersOf(month: SonnalMonth): { year: number; monthNo: number } {
  const [year = 0, monthNo = 0] = month.split("-").map(Number);
  return { year, monthNo };
}

export function sonnalCalendar(month: SonnalMonth): SonnalCalendar {
  const { year, monthNo } = numbersOf(month);
  const length = new Date(Date.UTC(year, monthNo, 0)).getUTCDate();
  const days = Array.from({ length }, (_, index): SonnalDay => {
    const date = new Date(Date.UTC(year, monthNo - 1, index + 1));
    const lunar = lunarOf(date);
    return {
      date: date.toISOString().slice(0, 10),
      day: index + 1,
      weekday: date.getUTCDay(),
      lunar,
      sonFree: isSonFreeDay(lunar),
    };
  });
  return { month, days, sonFreeDays: days.filter(({ sonFree }) => sonFree) };
}

/** 「2027년 1월」 이다. */
export function sonnalMonthName(month: SonnalMonth): string {
  const { year, monthNo } = numbersOf(month);
  return `${year}년 ${monthNo}월`;
}

function lunarMonthName({ month, leap }: Lunar): string {
  return `음력 ${leap ? "윤" : ""}${month}월`;
}

/** 「6일, 7일, 16일」 이다. */
export function sonnalDates({ sonFreeDays }: SonnalCalendar): string {
  return sonFreeDays.map(({ day }) => `${day}일`).join(", ");
}

/** 날짜와 헷갈리지 않게 개수는 「여섯 날」 로 적는다. 한 달에 다섯에서 일곱 날이 든다. */
const COUNT_WORDS: Readonly<Record<number, string>> = { 4: "네", 5: "다섯", 6: "여섯", 7: "일곱" };

export function sonnalCount({ sonFreeDays: { length } }: SonnalCalendar): string {
  return `${COUNT_WORDS[length] ?? length} 날`;
}

export function sonnalLead(calendar: SonnalCalendar): string {
  return `${sonnalDates(calendar)}이에요. 모두 ${sonnalCount(calendar)}이에요.`;
}

function weekendFact({ sonFreeDays }: SonnalCalendar): string {
  const names = sonFreeDays.filter(isWeekend).map(({ day, weekday }) => `${day}일 ${weekdayName(weekday)}`);
  if (names.length === 0) return "이달의 손 없는 날은 모두 평일이에요.";
  const last = names.at(-1) ?? "";
  const list = names.length === 1 ? last : `${withJosa(names.slice(0, -1).join(", "), "과")} ${last}`;
  return `주말과 겹치는 날은 ${list}이에요.`;
}

function lunarSpanFact({ days }: SonnalCalendar): string {
  const [first, last] = [days[0], days.at(-1)];
  if (!first || !last) return "";
  return `음력으로는 ${first.lunar.month}월 ${first.lunar.day}일부터 ${last.lunar.month}월 ${last.lunar.day}일까지예요.`;
}

/** 이달에 29일이 든 음력 달마다 그 달이 큰달인지 작은달인지 적는다. */
function lunarMonthEndFacts({ days }: SonnalCalendar): string[] {
  return days
    .filter(({ lunar }) => lunar.day === 29)
    .map(({ date, lunar }) => {
      const next = new Date(`${date}T00:00:00Z`);
      next.setUTCDate(next.getUTCDate() + 1);
      const name = lunarMonthName(lunar);
      if (lunarOf(next).day !== 30) return `${name}은 29일까지라 30일이 없어요. 그래서 그달 끝에는 손 없는 날이 하루뿐이에요.`;
      return `${name}은 30일까지 있어 29일과 30일이 이틀 이어서 손 없는 날이에요.`;
    });
}

function lunarMonthStartFact({ days }: SonnalCalendar): string {
  const starts = days.filter(({ lunar }) => lunar.day === 1);
  if (starts.length === 0) return "";
  return `${starts.map(({ day, lunar }) => `${lunarMonthName(lunar)} 1일은 이달 ${day}일`).join(", ")}이에요.`;
}

/** 그 달에만 맞는 글이다. 달마다 글이 달라 같은 쪽이 되풀이되지 않는다. */
export function sonnalFacts(calendar: SonnalCalendar): readonly string[] {
  return [
    weekendFact(calendar),
    [lunarSpanFact(calendar), lunarMonthStartFact(calendar)].filter((text) => text !== "").join(" "),
    ...lunarMonthEndFacts(calendar),
  ];
}

/** 앞달과 뒷달이다. 목록 밖이면 null 이다. */
export function sonnalNeighbors(month: SonnalMonth): { previous: SonnalMonth | null; next: SonnalMonth | null } {
  const at = SONNAL_MONTHS.indexOf(month);
  return { previous: SONNAL_MONTHS[at - 1] ?? null, next: SONNAL_MONTHS[at + 1] ?? null };
}
