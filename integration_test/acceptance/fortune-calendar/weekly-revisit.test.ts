// @vitest-environment node
/**
 * 주간 재열람 집계가 앞 주 분모와 이번 주 분자를 정의대로 세고, 월요일이 아닌 주는 던지며,
 * 운영 스크립트가 출력과 기록을 남기는지 본다. Key 와 메시지 상수를 쓰지 않는 집계 시험이라 먼저 대조할 상수가 없다.
 * 저장소 대체: 스크립트가 얻는 열람·보고 저장소를 `support/b25-revisit` 의 메모리 구현으로 돌려준다.
 */

import { expect, it, vi } from "vitest";

import { computeWeeklyRevisit, formatWeeklyRevisit, toReportRows } from "@/server/metrics/revisit";

import { main } from "@/scripts/ops/weekly-revisit";

import { held, lastJson, resetHeld, viewRow } from "./support/b25-revisit";
import { kstAt } from "./support/dates";
import { settle } from "./support/observe";

vi.mock("@/server/metrics/weekly-views", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getWeeklyViewStore: () => held.views,
}));
vi.mock("@/server/metrics/revisit-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getRevisitReportStore: () => held.reports,
}));

const PREVIOUS = "2026-10-12";
const TARGET = "2026-10-19";
const RAN_AT = kstAt("2026-10-26", "09:00:00");

function ids(prefix: string, from: number, to: number): string[] {
  return Array.from({ length: to - from + 1 }, (_, i) => `${prefix}${String(from + i).padStart(2, "0")}`);
}

/** 궁합 열두 주소(앞 주 열, 이번 주 넷은 다시 열고 둘은 이번 주에 처음), 결과 다섯 주소, 그룹 두 주소다. */
function fixtureRows(withGroup: boolean) {
  const match = [
    ...ids("m", 1, 10).map((id) => viewRow("match", id, PREVIOUS)),
    ...ids("m", 1, 4).map((id) => viewRow("match", id, TARGET)),
    ...ids("m", 11, 12).map((id) => viewRow("match", id, TARGET)),
  ];
  const result = [
    ...ids("r", 1, 5).map((id) => viewRow("result", id, PREVIOUS)),
    viewRow("result", "r01", TARGET),
  ];
  const group = ["g01", "g02"].flatMap((id) => [viewRow("group", id, PREVIOUS), viewRow("group", id, TARGET)]);
  return [...match, ...result, ...(withGroup ? group : [])];
}

function linesOf(rows: ReturnType<typeof fixtureRows>) {
  const outcome = computeWeeklyRevisit(rows, TARGET);
  return outcome.lines.map((l) => [l.kind, l.denominator, l.numerator, l.ratePercent]);
}

it("TC-fortune-calendar-046 앞 주에 연 주소 중 이번 주에 다시 연 주소의 비율을 종류마다 세고 월요일이 아닌 주는 던진다", async () => {
  const rows = fixtureRows(true);

  const computed = computeWeeklyRevisit(rows, TARGET);
  expect(computed.previousWeek).toBe(PREVIOUS);
  expect(linesOf(rows)).toEqual([
    ["match", 10, 4, 40],
    ["result", 5, 1, 20],
    ["group", 2, 2, 100],
  ]);

  const withoutGroup = computeWeeklyRevisit(fixtureRows(false), TARGET);
  expect(withoutGroup.lines.find((l) => l.kind === "group")?.ratePercent).toBeNull();

  const formatted = formatWeeklyRevisit(computed, RAN_AT);
  expect(formatted.length).toBe(5);
  expect(formatted[0]?.startsWith("실행 시각: ")).toBe(true);
  const lastLine = formatted[formatted.length - 1] ?? "";
  expect(lastLine).toContain(TARGET);
  expect(lastLine).toContain("40");
  expect(lastLine).toContain("100");

  const reportRows = toReportRows(computed, RAN_AT);
  expect(reportRows.map((r) => [r.report, r.target, r.kind, r.denominator, r.numerator])).toEqual([
    ["weekly", TARGET, "match", 10, 4],
    ["weekly", TARGET, "result", 5, 1],
    ["weekly", TARGET, "group", 2, 2],
  ]);

  const notMonday = await settle(() => computeWeeklyRevisit(rows, "2026-10-20"));
  expect(notMonday.ok).toBe(false);

  resetHeld({ views: rows });
  const recorded = await main(["--week", TARGET, "--record"], { now: () => RAN_AT });
  expect(recorded.exitCode).toBe(0);
  expect(recorded.lines[0]?.startsWith("실행 시각: ")).toBe(true);
  expect(lastJson(recorded.lines)).not.toBeNull();
  expect(held.reports.all().map((r) => [r.report, r.target])).toEqual([
    ["weekly", TARGET],
    ["weekly", TARGET],
    ["weekly", TARGET],
  ]);

  resetHeld({ views: rows });
  const rejected = await main(["--week", "2026-10-20"], { now: () => RAN_AT });
  expect(rejected.exitCode).toBe(1);
  expect(held.reports.all()).toEqual([]);
});
