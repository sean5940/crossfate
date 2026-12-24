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

import type { BirthDraftError } from "@/lib/date-tools/birth";
import type { DateTool } from "@/lib/date-tools/entries";
import type { loadDateTools } from "@/lib/date-tools/load";

type Engine = Awaited<ReturnType<typeof loadDateTools>>;

export type ManseTable = Extract<ReturnType<Engine["computeManseTable"]>, { ok: true }>;

export type DateToolResult =
  | { tool: "manse"; table: ManseTable; rules: readonly RuleLine<string>[] }
  | { tool: "iljin"; daily: DailyIljin; lunar: { month: number; day: number; leap: boolean } }
  | { tool: "taekil"; picked: TaekilMonth; rules: readonly RuleLine<string>[] };

export interface DateToolQuery {
  tool: DateTool;
  input: BirthInput;
  today: DateKey;
  /** 일진을 읽을 날이다. 없으면 오늘이다. */
  day?: DateKey;
  purpose: TaekilPurpose;
  month: YearMonth;
}

export function computeDateTool(
  engine: Engine,
  { tool, input, today, day = today, purpose, month }: DateToolQuery,
): { ok: true; result: DateToolResult } | { ok: false; error: BirthDraftError } {
  if (tool === "manse") {
    const table = engine.computeManseTable(input);
    if (!table.ok) return table;
    return { ok: true, result: { tool, table, rules: engine.MANSE_RULE_LINES } };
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
