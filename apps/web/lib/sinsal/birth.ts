/**
 * 생년월일을 네 기둥으로 바꾼다. 계산은 만세력과 같은 엔진이 하고 브라우저 안에서만 돈다.
 * 만세력 탭 저장소를 함께 써서 거기서 고른 출생지가 있으면 이어 쓴다.
 */
import type { SinsalPillars } from "@crossfate/engines/sinsal";

import { checkBirthDraft, readStoredBirth, storeBirth, tabStorage, type DateToolBirthDraft } from "@/lib/date-tools/birth";
import type { loadDateTools } from "@/lib/date-tools/load";
import { todayInKorea } from "@/lib/date-tools/today";

import { animalOf, branchOfYear, josa } from "./words";

export type SinsalCalendar = "solar" | "lunar" | "leap";

export interface SinsalBirthDraft {
  year: string;
  month: string;
  day: string;
  calendar: SinsalCalendar;
  /** `HH:mm` 이다. 모르면 빈 글이다. */
  time: string;
}

export const EMPTY_BIRTH: SinsalBirthDraft = { year: "", month: "", day: "", calendar: "solar", time: "" };

export type SinsalBirthError = "empty" | "invalid_date" | "future" | "out_of_range" | "no_lunar" | "no_leap";

export interface SinsalChart {
  pillars: SinsalPillars;
  /** 입춘 전에 태어나 해 기둥과 띠가 다를 때의 한 줄이다. */
  signNote: string | null;
  /** 만세력에서 고른 출생지로 계산했을 때 그 이름이다. */
  place: string | null;
}

type Engine = Awaited<ReturnType<typeof loadDateTools>>;

const pad = (value: number, length = 2): string => String(value).padStart(length, "0");

/** 음력 날짜의 양력을 찾는다. 음력은 양력보다 스무날에서 쉰날쯤 늦으므로 그 둘레만 훑는다. */
export function lunarToSolarDate(engine: Pick<Engine, "solarToLunar">, year: number, month: number, day: number, leap: boolean): string | null {
  const start = Date.UTC(year, month - 1, day);
  for (let offset = 10; offset <= 80; offset += 1) {
    const at = new Date(start + offset * 86_400_000);
    const lunar = engine.solarToLunar(`${pad(at.getUTCFullYear(), 4)}-${pad(at.getUTCMonth() + 1)}-${pad(at.getUTCDate())}`);
    if (lunar && lunar.year === year && lunar.month === month && lunar.day === day && lunar.leap === leap) return at.toISOString().slice(0, 10);
  }
  return null;
}

/** 저장해 둔 것은 늘 양력이다. */
export function storedSinsalBirth(): SinsalBirthDraft | null {
  const stored = readStoredBirth(tabStorage());
  return stored && { year: stored.year, month: stored.month, day: stored.day, calendar: "solar", time: stored.time };
}

export function sinsalChart(engine: Engine, draft: SinsalBirthDraft, nowMs: number): { ok: true; chart: SinsalChart } | { ok: false; error: SinsalBirthError } {
  const stored = readStoredBirth(tabStorage());
  let [year, month, day] = [draft.year.trim(), draft.month.trim(), draft.day.trim()];
  if (year === "" || month === "" || day === "") return { ok: false, error: "empty" };
  if (draft.calendar !== "solar") {
    if (![year, month, day].every((part) => /^\d+$/.test(part))) return { ok: false, error: "invalid_date" };
    const solar = lunarToSolarDate(engine, Number(year), Number(month), Number(day), draft.calendar === "leap");
    if (solar === null) return { ok: false, error: draft.calendar === "leap" ? "no_leap" : "no_lunar" };
    [year, month, day] = solar.split("-") as [string, string, string];
  }
  const full: DateToolBirthDraft = { year, month, day, time: draft.time, place: stored?.place ?? "", gender: stored?.gender ?? "" };
  const checked = checkBirthDraft(full, todayInKorea(nowMs));
  if (!checked.ok) return { ok: false, error: checked.error };
  const table = engine.computeManseTable(checked.input);
  if (!table.ok) return { ok: false, error: table.error };
  storeBirth(tabStorage(), full);

  const pillars: SinsalPillars = { year: table.year.pillar, month: table.month.pillar, day: table.day.pillar, hour: table.hour?.pillar ?? null };
  const called = branchOfYear(Number(year));
  const { branch } = pillars.year;
  const signNote =
    called === branch
      ? null
      : `입춘 전에 태어나서 해 기둥의 지지는 ${animalOf(branch)}띠의 ${josa(branch, "이에요")}. ${year}년의 ${animalOf(called)}띠와 달라요.`;
  return { ok: true, chart: { pillars, signNote, place: checked.input.place?.name ?? null } };
}
