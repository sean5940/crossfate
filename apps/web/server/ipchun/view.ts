/**
 * 입춘 쪽(`/jeolgi/ipchun`)이 보이는 날짜와 때다. 지금은 인자로 받고 한국 날짜로 센다.
 * 11월부터는 새해 입춘을 찾으므로 그때 해를 넘긴다. 절기 쪽은 동지가 지난 뒤에 넘긴다.
 */
import { hasTableYear } from "@crossfate/engines";
import { ipchunOf, lunarDayInSolar } from "@crossfate/engines/birth-year";

import { ANSWER, SEND, YEARS } from "@/content/ipchun/ko";
import { fmt } from "@/i18n/format";
import { clockText } from "@/lib/birth-year/text";
import { readingYear, todayInKorea } from "@/lib/date-tools/today";
import { daysBetween, termIn, TERMS, yearTerms, type Term } from "@/server/jeolgi/terms";
import { pillarsOf, PLACES, type PillarName, type GanjiPillar } from "@/server/method/example";

const pad = (value: number): string => String(value).padStart(2, "0");
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"] as const;
const DAY_COUNTS: Readonly<Record<number, string>> = { 1: "하루", 2: "이틀", 3: "사흘", 4: "나흘", 5: "닷새" };

export const dayText = (date: string): string => `${Number(date.slice(5, 7))}월 ${Number(date.slice(8))}일`;
export const weekdayText = (date: string): string => `${WEEKDAYS[new Date(date).getUTCDay()]}요일`;
export const clockOfTerm = (term: Term): string => clockText("ko", term);

/** 자료에 입춘이 있는 해 가운데 지금 보일 해다. 새해 자료가 없으면 마지막 해에 머문다. */
export function ipchunTerm(nowMs: number): { year: number; term: Term } {
  const years = TERMS.filter(({ key }) => key === "ipchun").map(({ date }) => Number(date.slice(0, 4)));
  const wanted = readingYear(todayInKorea(nowMs));
  const year = years.findLast((one) => one <= wanted) ?? years[0];
  const term = year === undefined ? null : termIn(year, "ipchun");
  if (year === undefined || term === null) throw new Error("절기 자료에 입춘이 없습니다");
  return { year, term };
}

export type IpchunState = "before" | "eve" | "today_before" | "today_after" | "past";

export interface Baby {
  /** 「오전 10시 45분」 */
  clock: string;
  pillars: Record<PillarName, GanjiPillar>;
}

export interface IpchunView {
  year: number;
  term: Term;
  state: IpchunState;
  /** 해와 날짜, 요일과 시각이다. 좁은 폭에서 두 줄로 나뉜다. */
  heading: readonly [string, string];
  line: string;
  /** 공식 달력이 나온 해인지다. */
  official: boolean;
  /** 1분 사이에 태어난 두 아기다. 엔진 절기 표에 없는 해에는 분으로 가르지 못해 null 이다. */
  babies: readonly [Baby, Baby] | null;
  /** 그해 설날이다. */
  seollal: string;
  sendText: string;
  years: readonly YearRow[];
}

function stateOf(term: Term, today: string, nowMs: number): IpchunState {
  const left = daysBetween(today, term.date);
  if (left > 1) return "before";
  if (left === 1) return "eve";
  if (left < 0) return "past";
  return nowMs < term.ms ? "today_before" : "today_after";
}

function seollalOf(year: number): string {
  const { month, day } = lunarDayInSolar(year, 1, 1);
  return `${year}-${pad(month)}-${pad(day)}`;
}

/** 설날이 뒤에 올 때만 「사흘 먼저」 를 붙인다. */
function beforeLine(term: Term, today: string, seollal: string): string {
  const count = DAY_COUNTS[daysBetween(term.date, seollal)];
  return [fmt(ANSWER.left, { n: daysBetween(today, term.date) }), ...(count === undefined ? [] : [fmt(ANSWER.seollal, { count })])].join(" ");
}

function pastLine(year: number): string {
  const next = termIn(year + 1, "ipchun");
  return [
    fmt(ANSWER.past, { year }),
    ...(next === null ? [] : [fmt(ANSWER.next, { year: year + 1, date: dayText(next.date), weekday: weekdayText(next.date), clock: clockOfTerm(next) }), ...(isOfficial(year + 1) ? [] : [ANSWER.draft])]),
  ].join(" ");
}

function sendTextOf(state: IpchunState, term: Term, today: string): string {
  if (state === "today_before" || state === "today_after") return SEND.text.today;
  if (state !== "past") return fmt(SEND.text.before, { date: dayText(term.date) });
  return Number(today.slice(5, 7)) <= 4 ? SEND.text.spring : SEND.text.later;
}

function babiesOf(term: Term, official: boolean): readonly [Baby, Baby] | null {
  if (!official || !hasTableYear(Number(term.date.slice(0, 4)))) return null;
  const baby = (ms: number): Baby => {
    const at = new Date(ms + 9 * 3_600_000).toISOString();
    const [date, time] = [at.slice(0, 10), at.slice(11, 16)];
    return { clock: clockText("ko", { hour: Number(time.slice(0, 2)), minute: Number(time.slice(3)) }), pillars: pillarsOf({ date, time, ...PLACES.seoul }) };
  };
  return [baby(term.ms - 60_000), baby(term.ms)];
}

export function ipchunView(now: Date): IpchunView {
  const nowMs = now.getTime();
  const today = todayInKorea(nowMs);
  const { year, term } = ipchunTerm(nowMs);
  const state = stateOf(term, today, nowMs);
  const official = isOfficial(year);
  const seollal = seollalOf(year);
  const clock = clockOfTerm(term);
  const line = state === "before" ? beforeLine(term, today, seollal) : state === "past" ? pastLine(year) : fmt(ANSWER[state], { clock });
  return {
    year,
    term,
    state,
    official,
    heading: [fmt(ANSWER.day, { year, date: dayText(term.date) }), `${weekdayText(term.date)} ${clock}`],
    line,
    babies: babiesOf(term, official),
    seollal,
    sendText: sendTextOf(state, term, today),
    years: YEAR_ROWS,
  };
}

const isOfficial = (year: number): boolean => yearTerms(year)?.official ?? false;

export interface YearRow {
  year: number;
  date: string;
  /** 천문연이 시각을 낸 해에만 시각이다. */
  time: string;
}

const FIRST_YEAR = 2024;
const LAST_YEAR = 2029;

/** 2월 3일에 드는 두 해가 다 보이는 여섯 해다. 자료에 없는 앞날은 우리 셈이라 날짜만 적는다. */
const YEAR_ROWS: readonly YearRow[] = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => {
  const year = FIRST_YEAR + i;
  const term = termIn(year, "ipchun");
  if (term !== null) return { year, date: dayText(term.date), time: term.at.slice(11) };
  const { date, hour, minute, basis } = ipchunOf(year);
  return { year, date: `${date.month}월 ${date.day}일`, time: basis === "kasi" ? `${pad(hour)}:${pad(minute)}` : YEARS.counted };
});
