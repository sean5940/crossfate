/**
 * 화면이 보여야 할 값과 화면에서 읽은 값을 같은 꼴로 만든다.
 * 기대값은 엔진을 직접 불러 만들고 표시 꼴은 화면 명세를 보고 여기서 따로 적는다. 구현의 표시 함수는 부르지 않는다.
 */
import type { Page } from "playwright";

import {
  computeManseTable,
  dailyIljin,
  MANSE_RULE_LINES,
  pickTaekil,
  solarToLunar,
  taekilRuleLines,
} from "../../../../packages/engines/src/date-tools";
import { toBirthInput } from "../../../../apps/web/test-support/manse-daily-taekil-i2";
import { visible } from "../../epic-20261220/support/kit";
import { draftOf, type BirthSample } from "../fixtures/births";
import { BASE_TODAY, el, read, readAll, squash } from "./screen";

export const COLUMNS = ["hour", "day", "month", "year"] as const;
export type ColumnName = (typeof COLUMNS)[number];
const ELEMENTS = [
  ["wood", "목"],
  ["fire", "화"],
  ["earth", "토"],
  ["metal", "금"],
  ["water", "수"],
] as const;

const WEEKDAYS = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];

function partsOf(date: string): { year: number; month: number; day: number } {
  const [year = 0, month = 0, day = 0] = date.split("-").map(Number);
  return { year, month, day };
}

export function monthLabel(month: string): string {
  const { year, month: m } = partsOf(month);
  return `${year}년 ${m}월`;
}

function weekdayOf(date: string): string {
  return WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()] ?? "";
}

/** 「1월 17일」 꼴이다. */
export function dayLabel(date: string): string {
  const { month, day } = partsOf(date);
  return `${month}월 ${day}일`;
}

function lunarLabel(lunar: { month: number; day: number; leap: boolean } | null): string {
  if (lunar === null) throw new Error("음력 날짜를 얻지 못했다");
  return `음력 ${lunar.leap ? "윤" : ""}${lunar.month}월 ${lunar.day}일`;
}

/** 엔진이 계산해 낸 결과만 돌려준다. 표본이 계산되지 않으면 시험을 잘못 쓴 것이다. */
function okOf<T extends { ok: boolean }>(result: T): Extract<T, { ok: true }> {
  if (!result.ok) throw new Error(`표본을 계산하지 못했다: ${JSON.stringify(result)}`);
  return result as Extract<T, { ok: true }>;
}

// ───────────────────────── 만세력 ─────────────────────────

export function manseOf(birth: BirthSample) {
  return okOf(computeManseTable(toBirthInput(draftOf(birth))));
}

export interface PillarView {
  stem: string;
  branch: string;
  stemGod: string;
  branchGod: string;
  hidden: string;
}

const NO_PILLAR: PillarView = { stem: "", branch: "", stemGod: "", branchGod: "", hidden: "" };

export interface ManseView {
  pillars: Record<ColumnName, PillarView>;
  elements: string[];
  luck: string[];
  rules: string[];
  disclaimer: string;
}

export function expectedManse(birth: BirthSample): ManseView {
  const table = manseOf(birth);
  const pillar = (name: ColumnName): PillarView => {
    const column = table[name];
    if (column === null) return NO_PILLAR;
    return {
      stem: column.pillar.stem,
      branch: column.pillar.branch,
      stemGod: column.stemTenGod === "day_master" ? "나(일간)" : column.stemTenGod,
      branchGod: column.branchTenGod,
      hidden: column.hiddenStems.map((hidden) => hidden.stem).join("·"),
    };
  };
  const rule = (key: string) => squash(MANSE_RULE_LINES.find((line) => line.key === key)?.text ?? "(엔진에 규칙 글 없음)");
  return {
    pillars: { hour: pillar("hour"), day: pillar("day"), month: pillar("month"), year: pillar("year") },
    elements: ELEMENTS.map(([, element]) => `${table.elements[element]}개`),
    luck: (table.daewoon?.rows ?? []).map((row) => `${row.startAge}세 ${row.pillar.stem}${row.pillar.branch}`),
    rules: [rule("dst"), rule("longitude"), rule("midnight")],
    disclaimer: squash(table.disclaimer),
  };
}

export async function readManse(page: Page): Promise<ManseView> {
  const at = (name: string) => read(page, "manse", name);
  const pillar = async (name: ColumnName): Promise<PillarView> => ({
    stem: await at(`stem_${name}`),
    branch: await at(`branch_${name}`),
    stemGod: await at(`stem_god_${name}`),
    branchGod: await at(`branch_god_${name}`),
    hidden: await at(`hidden_${name}`),
  });
  const elements: string[] = [];
  for (const [key] of ELEMENTS) elements.push(await at(`element_${key}`));
  return {
    pillars: { hour: await pillar("hour"), day: await pillar("day"), month: await pillar("month"), year: await pillar("year") },
    elements,
    luck: await readAll(page, "manse", "luck_item"),
    rules: [await at("rule_dst"), await at("rule_longitude"), await at("rule_midnight")],
    disclaimer: await at("disclaimer"),
  };
}

// ───────────────────────── 오늘의 일진 ─────────────────────────

export interface IljinView {
  month: string;
  day: string;
  weekday: string;
  lunar: string;
  iljin: string;
  relation: string;
  text: string;
  disclaimer: string;
}

export function expectedIljin(birth: BirthSample, date: string): IljinView {
  const result = okOf(dailyIljin(toBirthInput(draftOf(birth)), date));
  return {
    month: monthLabel(date),
    day: String(partsOf(date).day),
    weekday: weekdayOf(date),
    lunar: lunarLabel(solarToLunar(date)),
    iljin: `${result.iljin.stem}${result.iljin.branch}일`,
    relation: squash(result.relationLabel),
    text: squash(result.text),
    disclaimer: squash(result.disclaimer),
  };
}

export async function readIljin(page: Page): Promise<IljinView> {
  const at = (name: string) => read(page, "iljin", name);
  return {
    month: await at("today_month"),
    day: await at("today_day"),
    weekday: await at("today_weekday"),
    lunar: await at("today_lunar"),
    iljin: await at("today_iljin"),
    relation: await at("relation"),
    text: await at("daily_text"),
    disclaimer: await at("disclaimer"),
  };
}

// ───────────────────────── 택일 ─────────────────────────

export const PURPOSES = ["move", "marriage", "opening", "contract"] as const;
export type Purpose = (typeof PURPOSES)[number];

/** 기준 시계에서 고를 수 있는 달 열셋이다. */
export const MONTHS: readonly string[] = Array.from({ length: 13 }, (_, i) =>
  new Date(Date.UTC(2027, i, 1)).toISOString().slice(0, 7),
);

/** 이번 달이면 오늘부터, 다른 달이면 그 달 1일부터 고른다. */
export function taekilOf(birth: BirthSample, purpose: Purpose, month: string) {
  const from = month === BASE_TODAY.slice(0, 7) ? BASE_TODAY : `${month}-01`;
  return okOf(pickTaekil(toBirthInput(draftOf(birth)), purpose, month, { from }));
}

/** 시작 날을 주지 않고 고른 날들이다. */
export function taekilDatesWithoutFrom(birth: BirthSample, purpose: Purpose, month: string): string[] {
  return okOf(pickTaekil(toBirthInput(draftOf(birth)), purpose, month)).picks.map((pick) => pick.date);
}

export interface TaekilView {
  dates: string[];
  lunars: string[];
  relations: string[];
  /** 「손 없는 날」 표가 붙은 줄의 자리다. */
  sonFree: number[];
  rules: string[];
  disclaimer: string;
}

export function expectedTaekil(birth: BirthSample, purpose: Purpose, month: string): TaekilView {
  const result = taekilOf(birth, purpose, month);
  const lines = taekilRuleLines(purpose);
  const rule = (key: string) => squash(lines.find((line) => line.key === key)?.text ?? "(엔진에 규칙 글 없음)");
  return {
    dates: result.picks.map((pick) => `${dayLabel(pick.date)} ${weekdayOf(pick.date)}`),
    lunars: result.picks.map((pick) => lunarLabel(pick.lunar)),
    relations: result.picks.map((pick) => `${pick.iljin.stem}${pick.iljin.branch}일 · ${pick.relationLabel}`),
    sonFree: result.picks.flatMap((pick, index) => (pick.sonFree ? [index] : [])),
    rules: [rule("son"), rule("purpose"), rule("scope")],
    disclaimer: squash(result.disclaimer),
  };
}

/** 표가 어느 줄에 붙었는지는 문서 차례에서 앞에 나온 날짜의 수로 센다. */
async function sonFreeRows(page: Page): Promise<number[]> {
  const prefix = "ux.manse_daily_taekil_i2.03.";
  const order = await page
    .locator(`[data-ux-key="${prefix}pick_date"], [data-ux-key="${prefix}pick_son"]`)
    .evaluateAll((nodes) =>
      nodes.filter((node) => node.getClientRects().length > 0).map((node) => node.getAttribute("data-ux-key") ?? ""),
    )
    .catch((): string[] => []);
  const rows: number[] = [];
  let row = -1;
  for (const key of order) {
    if (key.endsWith("pick_date")) row += 1;
    else rows.push(row);
  }
  return rows;
}

export async function readTaekil(page: Page): Promise<TaekilView> {
  const at = (name: string) => read(page, "taekil", name);
  return {
    dates: await readAll(page, "taekil", "pick_date"),
    lunars: await readAll(page, "taekil", "pick_lunar"),
    relations: await readAll(page, "taekil", "pick_relation"),
    sonFree: await sonFreeRows(page),
    rules: [await at("rule_son"), await at("rule_purpose"), await at("rule_scope")],
    disclaimer: await at("disclaimer"),
  };
}

/** `aria-expanded` 값들이다. 문서 차례다. */
export async function toggleStates(page: Page): Promise<(string | null)[]> {
  return el(page, "taekil", "reason_toggle")
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-expanded")))
    .catch((): (string | null)[] => []);
}

/** 고른 날이 없는 첫 짝과, 같은 표본과 목적에서 고른 날이 있는 달이다. 없으면 null 이다. */
export function findEmptyPair(
  births: readonly BirthSample[],
): { birth: BirthSample; purpose: Purpose; month: string; otherMonth: string } | null {
  for (const birth of births) {
    for (const purpose of PURPOSES) {
      const counts = MONTHS.map((month) => ({ month, count: taekilOf(birth, purpose, month).picks.length }));
      const empty = counts.find((entry) => entry.count === 0);
      const other = counts.find((entry) => entry.count > 0);
      if (empty !== undefined && other !== undefined) return { birth, purpose, month: empty.month, otherMonth: other.month };
    }
  }
  return null;
}

/** 화면에 요소가 있는지 본다. 스텁 화면에서 오래 기다리지 않는다. */
export function shows(page: Page, tool: Parameters<typeof el>[1], name: string): Promise<boolean> {
  return visible(el(page, tool, name), 8000);
}
