// 받은 계산 묶음으로 화면 하나의 결과를 만든다. 엔진 글도 묶음에서만 꺼내 첫 묶음이 커지지 않게 한다.
import type { BirthInput } from "@crossfate/engines";
import type {
  DailyIljin,
  DateKey,
  RuleLine,
  TaekilMonth,
  TaekilPurpose,
  YearMonth,
} from "@crossfate/engines/date-tools";

import type { TenGod } from "@/content/date-tools/codes";
import type { BirthDraftError } from "@/lib/date-tools/birth";
import type { DateTool } from "@/lib/date-tools/entries";
import type { loadDateTools } from "@/lib/date-tools/load";
import { readingYear } from "@/lib/date-tools/today";

type Engine = Awaited<ReturnType<typeof loadDateTools>>;

export type ManseTable = Extract<ReturnType<Engine["computeManseTable"]>, { ok: true }>;

export type DateToolResult =
  | {
      tool: "manse";
      table: ManseTable;
      rules: readonly RuleLine<string>[];
      /** 지금 지나는 대운의 줄 번호다. 성별을 모르거나 첫 대운 전이면 null 이다. */
      luckNow: number | null;
      /** 이제 읽을 해의 간지와 그 천간의 십신이다. */
      year: {
        year: number;
        pillar: ManseTable["year"]["pillar"];
        god: TenGod;
        /** 입춘 전날까지의 해 기둥과 입춘 날짜다. */
        before: ManseTable["year"]["pillar"];
        from: DateKey;
      };
    }
  | { tool: "iljin"; daily: DailyIljin; lunar: { month: number; day: number; leap: boolean } }
  | { tool: "taekil"; picked: TaekilMonth; rules: readonly RuleLine<string>[] };

export interface DateToolQuery {
  tool: DateTool;
  input: BirthInput;
  today: DateKey;
  /** 한국 날짜로 센 오늘이다. 한 해의 간지는 어느 언어에서나 한국 날짜로 바뀐다. */
  todayKst?: DateKey;
  /** 일진을 읽을 날이다. 없으면 오늘이다. */
  day?: DateKey;
  purpose: TaekilPurpose;
  month: YearMonth;
}

/** 지금 나이는 개인 결과와 같은 세는나이로 센다. */
function luckRowNow(table: ManseTable, birthDate: DateKey, today: DateKey): number | null {
  const age = Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4)) + 1;
  const passed = table.daewoon?.rows.filter(({ startAge }) => startAge <= age) ?? [];
  const last = passed.at(-1);
  // 표는 백 해를 담는다. 마지막 줄의 열 해가 지났으면 지금 칸이 없다.
  return last === undefined || age >= last.startAge + 10 ? null : last.index;
}

function yearOf(engine: Engine, table: ManseTable, today: DateKey): Extract<DateToolResult, { tool: "manse" }>["year"] {
  const year = readingYear(today);
  const pillarOn = (date: DateKey, time?: string) => {
    const read = engine.computeManseTable({ date, time });
    if (!read.ok) throw new Error(`${date} 의 해 기둥을 얻지 못했다`);
    return read.year.pillar;
  };
  // 한여름은 어느 해나 입춘과 입춘 사이라 그 해의 간지다. 설 무렵은 아직 지난해 기둥이다.
  const pillar = pillarOn(`${year}-07-01`);
  const before = pillarOn(`${year}-01-01`);
  // 입춘은 2월 3일부터 5일 사이에 든다. 그날 끝에 기둥이 바뀌어 있는 첫 날을 찾는다.
  const from = [`${year}-02-03`, `${year}-02-04`, `${year}-02-05`].find((date) => pillarOn(date, "23:59").stem === pillar.stem);
  if (from === undefined) throw new Error(`${year}년 입춘을 찾지 못했다`);
  return { year, pillar, before, from, god: engine.stemTenGod(table.dayMaster, pillar.stem) };
}

export function computeDateTool(
  engine: Engine,
  { tool, input, today, todayKst = today, day = today, purpose, month }: DateToolQuery,
): { ok: true; result: DateToolResult } | { ok: false; error: BirthDraftError } {
  if (tool === "manse") {
    const table = engine.computeManseTable(input);
    if (!table.ok) return table;
    const luckNow = luckRowNow(table, input.date, todayKst);
    return { ok: true, result: { tool, table, rules: engine.MANSE_RULE_LINES, luckNow, year: yearOf(engine, table, todayKst) } };
  }
  if (tool === "iljin") {
    const daily = engine.dailyIljin(input, day);
    if (!daily.ok) return daily;
    const lunar = engine.solarToLunar(day);
    if (lunar === null) throw new Error("고른 날의 음력 날짜를 얻지 못했다");
    return { ok: true, result: { tool, daily, lunar } };
  }
  const picked = engine.pickTaekil(input, purpose, month, { from: today.startsWith(month) ? today : `${month}-01` });
  if (picked.ok) return { ok: true, result: { tool, picked, rules: engine.taekilRuleLines(purpose) } };
  // 달은 고르는 칸에서만 오므로 사용자가 고칠 수 있는 오류가 아니다.
  if (picked.error === "invalid_month") throw new Error("고를 수 없는 달이다");
  return { ok: false, error: picked.error };
}
