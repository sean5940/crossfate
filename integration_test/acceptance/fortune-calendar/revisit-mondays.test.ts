// @vitest-environment node
/**
 * 빠진 월요일 판정이 월요일마다 지난주를 대상으로 한 weekly 행이 그날 KST 에 있는지 보고,
 * 운영 스크립트가 빠진 날 목록과 수를 출력하고 종료 코드를 정하는지 본다.
 * Key 와 메시지 상수를 쓰지 않는 집계 시험이라 먼저 대조할 상수가 없다.
 * 저장소 대체: 스크립트가 얻는 보고 저장소를 `support/b25-revisit` 의 메모리 구현으로 돌려준다.
 */

import { expect, it, vi } from "vitest";

import { missingRevisitMondays } from "@/server/metrics/revisit";
import type { RevisitReportRow } from "@/server/metrics/revisit";

import { main } from "@/scripts/ops/revisit-mondays";

import { held, lastJson, resetHeld } from "./support/b25-revisit";
import { kstAt } from "./support/dates";

vi.mock("@/server/metrics/revisit-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getRevisitReportStore: () => held.reports,
}));

function report(kind: "weekly" | "yearly", target: string, ranAt: Date): RevisitReportRow {
  return { report: kind, target, kind: "match", denominator: 10, numerator: 4, ratePercent: 40, ranAt };
}

const EXPECTED_MISSING = ["2026-11-09", "2026-11-16", "2026-11-30"];

const REPORTS: RevisitReportRow[] = [
  report("weekly", "2026-10-26", kstAt("2026-11-02", "10:00:00")),
  // 11-09 에 진행 중인 주를 대상으로 돌린 행이라 틀리다
  report("weekly", "2026-11-09", kstAt("2026-11-09", "10:00:00")),
  // 11-16 은 행이 없다. 11-23 23:59 KST 는 14:59Z 이고 그날 KST 날짜로 센다
  report("weekly", "2026-11-16", new Date("2026-11-23T14:59:00Z")),
  report("yearly", "2027", kstAt("2026-11-30", "10:00:00")),
];

const COMPLETE: RevisitReportRow[] = [
  report("weekly", "2026-10-26", kstAt("2026-11-02", "10:00:00")),
  report("weekly", "2026-11-02", kstAt("2026-11-09", "10:00:00")),
];

it("TC-fortune-calendar-054 지난주를 대상으로 한 weekly 행이 그날 없는 월요일 셋을 빠졌다고 내고 스크립트가 종료 코드 2 로 끝난다", async () => {
  expect(missingRevisitMondays(REPORTS, "2026-11-02", "2026-11-30")).toEqual(EXPECTED_MISSING);

  resetHeld({ reports: REPORTS });
  const gaps = await main(["--since", "2026-11-02", "--until", "2026-11-30"], { now: () => kstAt("2026-11-30", "12:00:00") });
  expect(gaps.exitCode).toBe(2);
  const json = lastJson(gaps.lines);
  expect(json).not.toBeNull();
  const values = Object.values(json ?? {});
  expect(values).toContainEqual(EXPECTED_MISSING);
  expect(values).toContain(3);

  resetHeld({ reports: COMPLETE });
  const none = await main(["--since", "2026-11-02", "--until", "2026-11-09"], { now: () => kstAt("2026-11-09", "12:00:00") });
  expect(none.exitCode).toBe(0);
  expect(missingRevisitMondays(COMPLETE, "2026-11-02", "2026-11-09")).toEqual([]);
});
