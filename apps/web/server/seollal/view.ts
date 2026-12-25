/** 설날 쪽이 보일 때와 표를 정한다. 때는 요청한 순간의 한국 날짜로 가르고 쉬는 날수는 공휴일 규칙에서 센다. */
import { ipchunOf, lunarDayInSolar } from "@crossfate/engines/birth-year";
import { dayNumberOf, weekdayOf, type CivilDate } from "@crossfate/engines/birth-year/age";

import { SEOLLAL_COPY } from "@/content/seollal";
import { CHINA_REST, LEAVE_PLANS, SEOLLAL_YEAR, SLEEVE_FROM, WORK_TABLE } from "@/content/seollal/year-2027";
import { fmt } from "@/i18n/format";
import { yearClock } from "@/server/birth-year/clock";
import { KO_RULES } from "@/server/birth-year/rules/ko";

const DAY_MS = 86_400_000;
const SLEEVE_CELLS = 10;
/** 「앞으로의 설날」 표에 싣는 해의 수다. */
const YEARS_AHEAD = 5;
/** 두 나라 표를 그리는 마지막 날이다. */
const WORK_TABLE_UNTIL = numberOf(WORK_TABLE.to);
/** 정월대보름으로 잇는 마지막 날이다. 대보름은 설날의 열나흘 뒤다. */
const DAEBOREUM_AFTER = 14;

/** 1970년 1월 1일을 0 으로 세는 날 번호로 셈한다. */
function numberOf(iso: string): number {
  return Date.parse(iso) / DAY_MS;
}

function dateOf(day: number): CivilDate {
  const at = new Date(day * DAY_MS);
  return { year: at.getUTCFullYear(), month: at.getUTCMonth() + 1, day: at.getUTCDate() };
}

const weekday = (day: number): string => SEOLLAL_COPY.weekdays[weekdayOf(dateOf(day))] ?? "";
const isWeekend = (day: number): boolean => [0, 6].includes(weekdayOf(dateOf(day)));

function holidayOf(year: number) {
  const holiday = KO_RULES.holidaysIn(year).find(({ key }) => key === "newYear");
  if (holiday === undefined) throw new Error(`${year}년 설 연휴가 없습니다`);
  return { seollal: dayNumberOf(holiday.date), from: dayNumberOf(holiday.from), to: dayNumberOf(holiday.to), substitute: holiday.substitute === null ? null : dayNumberOf(holiday.substitute) };
}

const HOLIDAY = holidayOf(SEOLLAL_YEAR);
const REST_END = HOLIDAY.substitute ?? HOLIDAY.to;
const IPCHUN = dayNumberOf(ipchunOf(SEOLLAL_YEAR).date);

const isHoliday = (day: number): boolean => (day >= HOLIDAY.from && day <= HOLIDAY.to) || day === HOLIDAY.substitute;
const restsInKorea = (day: number): boolean => isWeekend(day) || isHoliday(day);
const restsInChina = (day: number): boolean =>
  !CHINA_REST.work.some((iso) => numberOf(iso) === day) && (isWeekend(day) || (day >= numberOf(CHINA_REST.from) && day <= numberOf(CHINA_REST.to)));

/** 설날에서 양옆으로 쉬는 날이 끊길 때까지 센다. */
export function restAround(leave: readonly string[]): { from: number; to: number; count: number } {
  const leaves = new Set(leave.map(numberOf));
  const rests = (day: number) => restsInKorea(day) || leaves.has(day);
  let from = HOLIDAY.seollal;
  let to = HOLIDAY.seollal;
  while (rests(from - 1)) from -= 1;
  while (rests(to + 1)) to += 1;
  return { from, to, count: to - from + 1 };
}

function cellName(day: number, rest: { from: number; to: number }): string | null {
  const { sleeve } = SEOLLAL_COPY;
  if (day < rest.from || day > rest.to) return null;
  if (day === HOLIDAY.seollal) return sleeve.seollal;
  if (day === HOLIDAY.substitute) return sleeve.substitute;
  if (isHoliday(day)) return sleeve.holiday;
  return isWeekend(day) ? sleeve.weekend : sleeve.leave;
}

export interface SleeveCell {
  day: number;
  weekday: string;
}

export interface LeavePlan {
  id: string;
  label: string;
  /** 소매 칸마다의 이름이다. 물들지 않은 칸은 null 이다. */
  names: readonly (string | null)[];
  result: string;
  shareText: string;
}

const countWord = (count: number): string => {
  const word = (SEOLLAL_COPY.counts as Readonly<Record<string, string>>)[count];
  if (word === undefined) throw new Error(`${count}일을 세는 말이 없습니다`);
  return word;
};

const SLEEVE_DAYS = Array.from({ length: SLEEVE_CELLS }, (_, index) => numberOf(SLEEVE_FROM) + index);

function planOf({ id, label, days }: (typeof LEAVE_PLANS)[number]): LeavePlan {
  const { tool, send } = SEOLLAL_COPY;
  const rest = restAround(days);
  const spoken = (day: number) => fmt(tool.day, { day: dateOf(day).day, weekday: weekday(day) });
  const ends = { from: spoken(rest.from), to: spoken(rest.to) };
  return {
    id,
    label,
    names: SLEEVE_DAYS.map((day) => cellName(day, rest)),
    result: fmt(tool.result, { count: countWord(rest.count), ...ends }),
    shareText: fmt(send.text, ends),
  };
}

const short = (day: number): string => `${dateOf(day).day}일 ${weekday(day)}`;
const longDate = (day: number): string => `${dateOf(day).month}월 ${short(day)}`;
const span = (from: number, to: number, first = short(from)): string => (from === to ? first : `${first}~${short(to)}`);

/** 이어진 날을 한 토막으로 묶는다. 「5일 금, 10일 수~12일 금」 */
function spansOf(days: readonly string[]): string {
  const runs: { from: number; to: number }[] = [];
  for (const day of days.map(numberOf)) {
    const last = runs.at(-1);
    if (last?.to === day - 1) last.to = day;
    else runs.push({ from: day, to: day });
  }
  return runs.map(({ from, to }) => span(from, to)).join(", ");
}

const LEAVE_ROWS: readonly (readonly string[])[] = LEAVE_PLANS.map(({ days }) => {
  const { from, to, count } = restAround(days);
  return [days.length === 0 ? SEOLLAL_COPY.leave.none : spansOf(days), span(from, to), countWord(count)];
});

/** 두 나라가 쉬고 일하는 것이 같은 날끼리 한 줄로 묶는다. */
function workRows(): readonly (readonly string[])[] {
  const { on, off } = SEOLLAL_COPY.work;
  const runs: { from: number; to: number; korea: boolean; china: boolean }[] = [];
  for (let day = numberOf(WORK_TABLE.from); day <= WORK_TABLE_UNTIL; day += 1) {
    const [korea, china] = [restsInKorea(day), restsInChina(day)];
    const last = runs.at(-1);
    if (last && last.korea === korea && last.china === china) last.to = day;
    else runs.push({ from: day, to: day, korea, china });
  }
  return runs.map(({ from, to, korea, china }, index) => {
    const newMonth = index === 0 || dateOf(from).month !== dateOf(from - 1).month;
    return [span(from, to, newMonth ? longDate(from) : short(from)), korea ? off : on, china ? off : on];
  });
}

const WORK_ROWS = workRows();

const seollalOf = (year: number): number => dayNumberOf(lunarDayInSolar(year, 1, 1));
const chunjieOf = (year: number): number => dayNumberOf(lunarDayInSolar(year, 1, 1, "chinese"));

const AHEAD_ROWS: readonly (readonly string[])[] = Array.from({ length: YEARS_AHEAD }, (_, index) => {
  const year = SEOLLAL_YEAR + index;
  const [korea, china] = [seollalOf(year), chunjieOf(year)];
  return [String(year), longDate(korea), korea === china ? SEOLLAL_COPY.ahead.same : longDate(china)];
});

/** `before` 는 2월 5일까지, `eve` 는 설 전날, `rest` 는 설 다음 날부터 연휴 끝까지, `past` 는 그 뒤다. */
export type SeollalStage = "before" | "eve" | "day" | "rest" | "past";

function stageOf(today: number): SeollalStage {
  if (today < HOLIDAY.from) return "before";
  if (today < HOLIDAY.seollal) return "eve";
  if (today === HOLIDAY.seollal) return "day";
  return today <= REST_END ? "rest" : "past";
}

/** 오늘 뒤에 처음 오는 설날이다. */
function nextAnswer(today: number): string {
  const { answer } = SEOLLAL_COPY;
  const { year } = dateOf(today);
  const next = seollalOf(year) > today ? year : year + 1;
  const [korea, china] = [seollalOf(next), chunjieOf(next)];
  const { month, day } = dateOf(korea);
  return `${fmt(answer.next, { year: next, month, day, weekday: weekday(korea) })} ${china === korea ? answer.nextSame : fmt(answer.nextEarlier, { day: dateOf(china).day })}`;
}

export interface SeollalView {
  stage: SeollalStage;
  heading: string;
  answer: string;
  daysLeft: string | null;
  sleeve: readonly SleeveCell[] | null;
  /** 아직 낼 수 있는 휴가 번호다. 첫 번호는 늘 「휴가 없이」 다. */
  plans: readonly [LeavePlan, ...LeavePlan[]];
  /** 고르기와 보내기를 보이는 때다. */
  pickable: boolean;
  workRows: readonly (readonly string[])[] | null;
  leaveRows: readonly (readonly string[])[] | null;
  train: boolean;
  /** `list` 는 설 앞에 챙길 것, `daeboreum` 은 정월대보름으로 잇는 한 줄이다. */
  prepare: "list" | "daeboreum" | null;
  /** 챙길 것에 입춘 줄을 넣는 때다. 입춘 당일까지다. */
  ipchun: boolean;
  aheadRows: readonly (readonly string[])[];
}

export function seollalView(now: Date): SeollalView {
  const today = dayNumberOf(yearClock(now, KO_RULES.offsetMinutes).today);
  const stage = stageOf(today);
  const { heading, answer, daysLeft } = SEOLLAL_COPY;
  const [none, ...others] = LEAVE_PLANS;
  if (none === undefined) throw new Error("휴가 번호가 없습니다");
  const showsRest = stage !== "past";
  return {
    stage,
    heading: stage === "rest" ? heading.past : heading[stage],
    answer: stage === "past" ? nextAnswer(today) : answer[stage],
    daysLeft: stage === "before" ? fmt(daysLeft, { days: HOLIDAY.seollal - today }) : null,
    sleeve: showsRest ? SLEEVE_DAYS.map((day) => ({ day: dateOf(day).day, weekday: weekday(day) })) : null,
    plans: [planOf(none), ...others.filter(({ days }) => days.every((day) => numberOf(day) >= today)).map(planOf)],
    pickable: today < HOLIDAY.seollal,
    workRows: today <= WORK_TABLE_UNTIL ? WORK_ROWS : null,
    leaveRows: showsRest ? LEAVE_ROWS : null,
    train: stage === "before",
    prepare: today <= HOLIDAY.seollal ? "list" : today <= HOLIDAY.seollal + DAEBOREUM_AFTER ? "daeboreum" : null,
    ipchun: today <= IPCHUN,
    aheadRows: AHEAD_ROWS,
  };
}
