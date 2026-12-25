/**
 * 절기 쪽(`/jeolgi`)이 보이는 날짜와 남은 날수다. 지금은 인자로 받고 한국 날짜로 센다.
 * 자료는 해마다 옮기므로 마지막 해가 지난 뒤에도 던지지 않고 있는 만큼만 낸다.
 */
import { computePillars, dayGanji, hasTableYear } from "@crossfate/engines";
import { solarToLunar } from "@crossfate/engines/date-tools";

import type { TermKey } from "@/content/calendar";
import { TERM_YEARS, type TermYear } from "@/content/jeolgi/terms";
import { todayInKorea } from "@/lib/date-tools/today";

const DAY_MS = 86_400_000;
const MINUTE_MS = 60_000;

export interface Term {
  key: TermKey;
  /** 한국 시각이다. 「2027-01-05T23:10」 */
  at: string;
  /** 한국 날짜다. */
  date: string;
  hour: number;
  minute: number;
  ms: number;
}

function termOf({ key, at }: TermYear["terms"][number]): Term {
  return { key, at, date: at.slice(0, 10), hour: Number(at.slice(11, 13)), minute: Number(at.slice(14)), ms: Date.parse(`${at}:00+09:00`) };
}

export const TERMS: readonly Term[] = TERM_YEARS.flatMap(({ terms }) => terms.map(termOf));

export interface YearTerms {
  year: number;
  official: boolean;
  terms: readonly Term[];
}

/** 스물네 절기가 다 있어 표로 그릴 수 있는 해다. */
export const FULL_YEARS: readonly YearTerms[] = TERM_YEARS.filter(({ terms }) => terms.length === 24).map((one) => ({ ...one, terms: one.terms.map(termOf) }));

export function yearTerms(year: number): YearTerms | null {
  return FULL_YEARS.find((one) => one.year === year) ?? null;
}

export function daysBetween(from: string, to: string): number {
  return (Date.parse(to) - Date.parse(from)) / DAY_MS;
}

function addDays(date: string, days: number): string {
  return new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10);
}

/** 그해의 그 절기다. 자료에 없으면 null 이다. */
export function termIn(year: number, key: TermKey): Term | null {
  return TERMS.find((term) => term.key === key && term.date.startsWith(String(year))) ?? null;
}

/** 표의 해다. 동지가 든 날까지는 그해이고 이튿날부터 새해다. 뒤의 자료가 없으면 마지막 해에 머문다. */
export function tableYear(nowMs: number): YearTerms {
  const today = todayInKorea(nowMs);
  const shown = FULL_YEARS.find(({ terms }) => (terms.at(-1)?.date ?? "") >= today) ?? FULL_YEARS.at(-1);
  if (!shown) throw new Error("절기 자료에 스물네 절기가 다 있는 해가 없습니다");
  return shown;
}

/**
 * `days` 는 다가올 절기까지 하루 넘게 남은 때, `tomorrow` 는 전날이다.
 * 절기가 드는 날에는 든 시각 앞뒤로 `today_before` 와 `today_after` 가 갈린다. `none` 은 뒤의 자료가 없는 때다.
 */
export type TermState = "days" | "tomorrow" | "today_before" | "today_after" | "none";

export interface TermNow {
  state: TermState;
  /** 큰 글자가 말하는 절기다. 드는 날에는 그날의 절기다. */
  term: Term | null;
  /** 오늘부터 그 절기까지의 날수다. 날짜끼리 뺀 값이다. */
  daysLeft: number;
  /** 지나온 절기다. 오늘 든 절기는 세지 않는다. */
  last: Term | null;
  /** 지나온 절기부터 오늘까지의 날수다. */
  daysSince: number;
}

export function termNow(nowMs: number): TermNow {
  const today = todayInKorea(nowMs);
  const term = TERMS.find(({ date }) => date >= today) ?? null;
  const last = TERMS.findLast(({ date }) => date < today) ?? null;
  const daysLeft = term === null ? 0 : daysBetween(today, term.date);
  return { state: stateOf(term, daysLeft, nowMs), term, daysLeft, last, daysSince: last === null ? 0 : daysBetween(last.date, today) };
}

function stateOf(term: Term | null, daysLeft: number, nowMs: number): TermState {
  if (term === null) return "none";
  if (daysLeft > 1) return "days";
  if (daysLeft === 1) return "tomorrow";
  return nowMs < term.ms ? "today_before" : "today_after";
}

/** 그 분에 태어난 사람의 사주 해와 달이다. */
export function sajuAt(at: string): { year: string; month: string } {
  const { year, month } = computePillars({ date: at.slice(0, 10), time: at.slice(11) });
  return { year, month };
}

export interface SajuMonth {
  month: string;
  /** 이 시각에 해도 바뀌면 새 해의 간지다. 입춘에만 있다. */
  year: string | null;
}

/**
 * 그 절기가 여는 사주의 달이다. 달을 여는 것은 하나 걸러 하나인 열두 절이고 나머지는 null 이다.
 * 엔진 절기 표에 없는 해는 달을 날짜로만 갈라서 만세력과 시각이 어긋난다. 그런 해에는 아예 내지 않는다.
 */
export function sajuMonths({ year, terms }: YearTerms): readonly (SajuMonth | null)[] | null {
  // 엔진은 입춘에 해를 시작한다. 1월의 소한은 앞 해에 든다.
  if (!hasTableYear(year - 1) || !hasTableYear(year)) return null;
  return terms.map(({ at }, index) => {
    if (index % 2 !== 0) return null;
    const { year: sajuYear, month } = sajuAt(at);
    return { month, year: terms[index]?.key === "ipchun" ? sajuYear : null };
  });
}

/** 60갑자 날에서 「경」 의 자리다. */
const GYEONG = 6;

function isGyeong(date: string): boolean {
  const [year, month, day] = date.split("-").map(Number);
  if (year === undefined || month === undefined || day === undefined) throw new Error(`날짜가 아닙니다: ${date}`);
  return dayGanji({ year, month, day }).stem === GYEONG;
}

/** `from` 부터(그날도 넣는다) 세어 `nth` 번째 「경」 날이다. */
function gyeongDay(from: string, nth: number): string {
  const first = Array.from({ length: 10 }, (_, step) => addDays(from, step)).find(isGyeong);
  if (first === undefined) throw new Error(`${from} 뒤의 경일을 찾지 못했습니다`);
  return addDays(first, (nth - 1) * 10);
}

export interface CountedDays {
  hansik: string | null;
  chobok: string;
  jungbok: string;
  malbok: string;
  /** 제주의 신구간이다. 대한 닷새 뒤부터 입춘 사흘 전까지다. */
  singugan: { from: string; to: string };
}

/** 절기를 기준으로 세는 날이다. */
export function countedDays({ year, terms }: YearTerms): CountedDays {
  const dateOf = (key: TermKey): string => {
    const found = terms.find((term) => term.key === key);
    if (!found) throw new Error(`${year}년 ${key} 가 자료에 없습니다`);
    return found.date;
  };
  const before = termIn(year - 1, "dongji");
  return {
    hansik: before === null ? null : addDays(before.date, 105),
    chobok: gyeongDay(dateOf("haji"), 3),
    jungbok: gyeongDay(dateOf("haji"), 4),
    malbok: gyeongDay(dateOf("ipchu"), 1),
    singugan: { from: addDays(dateOf("daehan"), 5), to: addDays(dateOf("ipchun"), -3) },
  };
}

export interface Gap {
  days: number;
  hours: number;
}

/** 그해 절기 사이가 가장 짧은 때와 가장 긴 때다. 새해 소한까지의 사이도 자료가 있으면 넣는다. */
export function gapRange({ year, terms }: YearTerms): { shortest: Gap; longest: Gap } {
  const next = termIn(year + 1, "sohan");
  const line = next === null ? terms : [...terms, next];
  const gaps = line.slice(1).map(({ ms }, index) => ms - (line[index]?.ms ?? ms));
  const read = (ms: number): Gap => ({ days: Math.floor(ms / DAY_MS), hours: Math.floor((ms % DAY_MS) / (60 * MINUTE_MS)) });
  return { shortest: read(Math.min(...gaps)), longest: read(Math.max(...gaps)) };
}

export type DongjiKind = "early" | "middle" | "late";

/** 동지의 음력 날짜와 그에 붙은 이름이다. 음력 열흘 안이면 애동지, 스무날 안이면 중동지, 그 뒤면 노동지다. */
export function dongjiLunar({ terms }: YearTerms): { month: number; day: number; kind: DongjiKind } | null {
  const date = terms.find(({ key }) => key === "dongji")?.date;
  const lunar = date === undefined ? null : solarToLunar(date);
  if (lunar === null) return null;
  const { month, day } = lunar;
  return { month, day, kind: day <= 10 ? "early" : day <= 20 ? "middle" : "late" };
}
