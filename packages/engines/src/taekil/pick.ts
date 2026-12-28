/**
 * 목적과 달을 받아 좋은 날을 고른다(Product ADR-0071 2절 4·6절).
 * 고르는 규칙은 아래 상수와 `TAEKIL_RULES_TEXT` 에 같은 내용으로 있다. 한쪽을 고치면 다른 쪽도 고친다.
 */

import { TEN_GOD_LABEL_KO } from "../iljin/daily";
import { isSonFreeDay, solarToLunar } from "../lunar/solar-to-lunar";
import type { DateKey, LunarDate } from "../lunar/types";
import { DISCLAIMER_TEXT, TAEKIL_REASON_TEMPLATES, TAEKIL_RULES_TEXT } from "../manse-texts";
import { stemTenGod } from "../manse/table";
import { readDate, type ManseError } from "../manse/types";
import { sajuBirthPillars } from "../pillars";
import { dayPillar, type Pillar, type Stem } from "../saju/ganzhi";
import type { TenGod } from "../saju/tenGods";
import type { BirthInput } from "../types";

/** 이사·혼인·개업·계약. */
export type TaekilPurpose = "move" | "marriage" | "opening" | "contract";

/** `YYYY-MM` 꼴이다. */
export type YearMonth = string;

export const TAEKIL_MAX_PICKS = 5;

/** `sonFree` 가 `required` 면 손 없는 날만 고르고 `preferred` 면 손 없는 날을 앞에 둔다. */
export const TAEKIL_RULES: Readonly<
  Record<TaekilPurpose, { favored: readonly TenGod[]; sonFree: "required" | "preferred" }>
> = {
  move: { favored: ["정인", "편인", "정재", "식신"], sonFree: "required" },
  marriage: { favored: ["정재", "정관", "정인"], sonFree: "preferred" },
  opening: { favored: ["식신", "정재", "편재"], sonFree: "preferred" },
  contract: { favored: ["정관", "정인", "정재"], sonFree: "preferred" },
};

/** 그날의 천간이 일간에게 그 목적으로 좋게 보는 십신인가. 손 없는 날인지는 보지 않는다. */
export function isFavoredStem(purpose: TaekilPurpose, dayMaster: Stem, dayStem: Stem): boolean {
  return TAEKIL_RULES[purpose].favored.includes(stemTenGod(dayMaster, dayStem));
}

export interface TaekilDay {
  date: DateKey;
  lunar: LunarDate;
  sonFree: boolean;
  iljin: Pillar;
  relation: TenGod;
}

export interface TaekilPick extends TaekilDay {
  relationLabel: string;
  reason: string;
}

export interface TaekilMonth {
  ok: true;
  purpose: TaekilPurpose;
  month: YearMonth;
  /** 그 달의 모든 날. */
  days: readonly TaekilDay[];
  /** 0개부터 `TAEKIL_MAX_PICKS` 개까지이고 모두 `month` 안의 날이다. */
  picks: readonly TaekilPick[];
  /** `picks` 가 비면 `no_pick` 이다. */
  emptyReason: "no_pick" | null;
  rules: string;
  disclaimer: string;
}

export type TaekilResult = TaekilMonth | { ok: false; error: ManseError | "invalid_month" };

/** 그 달의 모든 날. 하루라도 음력을 낼 수 없으면 null 이다. */
function daysOfMonth(dayMaster: Stem, month: YearMonth): TaekilDay[] | null {
  const days: TaekilDay[] = [];
  for (let day = 1; day <= 31; day += 1) {
    const date = `${month}-${String(day).padStart(2, "0")}`;
    const read = readDate(date);
    if (!read.ok) break;
    const lunar = solarToLunar(date);
    if (!lunar) return null;
    const iljin = dayPillar(read.solar.year, read.solar.month, day);
    days.push({ date, lunar, sonFree: isSonFreeDay(lunar), iljin, relation: stemTenGod(dayMaster, iljin.stem) });
  }
  return days;
}

export interface TaekilOptions {
  /** 이 날부터의 날만 고른다. */
  from?: DateKey;
}

/** 오늘이 든 달부터 고를 수 있는 달을 차례로 낸다. 한 해 뒤 같은 달까지 열세 개다. */
export function taekilMonthOptions(today: DateKey): readonly YearMonth[] {
  const year = Number(today.slice(0, 4));
  const monthIndex = Number(today.slice(5, 7)) - 1;
  return Array.from({ length: 13 }, (_, step) => new Date(Date.UTC(year, monthIndex + step, 1)).toISOString().slice(0, 7));
}

/** `days` 는 `from` 과 상관없이 그 달 전체다. */
export function pickTaekil(
  input: BirthInput,
  purpose: TaekilPurpose,
  month: YearMonth,
  options?: TaekilOptions,
): TaekilResult {
  const from = options?.from;
  const birth = readDate(input.date);
  if (!birth.ok) return birth;
  const firstDay = readDate(`${month}-01`);
  if (!firstDay.ok) {
    return { ok: false, error: firstDay.error === "invalid_date" ? "invalid_month" : firstDay.error };
  }
  if (from !== undefined && !readDate(from).ok) return { ok: false, error: "invalid_month" };

  const dayMaster = sajuBirthPillars(input).day.stem;
  const days = daysOfMonth(dayMaster, month);
  // 1900년 1월은 음력 변환이 31일부터라 한 달을 채울 수 없다.
  if (!days) return { ok: false, error: "out_of_range" };

  const { sonFree } = TAEKIL_RULES[purpose];
  const picks = days
    // 다섯으로 자르기 전에 지난 날을 뺀다. 뒤에 빼면 남은 날이 있어도 다섯을 못 채운다. 날짜 글은 글자 차례가 날짜 차례다.
    .filter((day) => from === undefined || day.date >= from)
    .filter((day) => isFavoredStem(purpose, dayMaster, day.iljin.stem) && (sonFree !== "required" || day.sonFree))
    // `days` 가 날짜 순이고 정렬이 안정적이라 같은 무리 안에서는 이른 날이 앞에 남는다.
    .sort((a, b) => Number(b.sonFree) - Number(a.sonFree))
    .slice(0, TAEKIL_MAX_PICKS)
    .map((day): TaekilPick => ({
      ...day,
      relationLabel: TEN_GOD_LABEL_KO[day.relation],
      reason: TAEKIL_REASON_TEMPLATES[purpose][day.relation]![day.sonFree ? "sonFree" : "plain"],
    }));

  return {
    ok: true,
    purpose,
    month,
    days,
    picks,
    emptyReason: picks.length === 0 ? "no_pick" : null,
    rules: TAEKIL_RULES_TEXT,
    disclaimer: DISCLAIMER_TEXT,
  };
}
