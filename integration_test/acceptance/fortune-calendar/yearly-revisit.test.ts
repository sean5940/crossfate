// @vitest-environment node
/**
 * 해 단위 재열람 집계가 2026년(KST)에 만든 결과를 분모로, 2027년 1월 네 주 안에 다시 연 결과를 분자로 세는지 본다.
 * Key 와 메시지 상수를 쓰지 않는 집계 시험이라 먼저 대조할 상수가 없다.
 * 저장소 대체: 스크립트가 얻는 열람·보고·결과 저장소를 `support/b25-revisit` 의 메모리 구현으로 돌려준다.
 */

import { expect, it, vi } from "vitest";

import { computeYearlyRevisit } from "@/server/metrics/revisit";

import { main } from "@/scripts/ops/yearly-revisit";

import { held, lastJson, resetHeld, viewRow } from "./support/b25-revisit";
import { kstAt } from "./support/dates";

vi.mock("@/server/metrics/weekly-views", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getWeeklyViewStore: () => held.views,
}));
vi.mock("@/server/metrics/revisit-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getRevisitReportStore: () => held.reports,
}));
vi.mock("@/server/metrics/result-created-source", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getResultCreatedSource: () => held.results,
}));

const RAN_AT = kstAt("2027-02-01", "10:00:00");

/** 2026년(KST)에 만든 결과 열 개다. 마지막 하나는 2026 KST 의 마지막 초(2026-12-31T14:59:59Z)에 만들었다. */
const COHORT = [
  ...Array.from({ length: 9 }, (_, i) => ({ id: `y${String(i + 1).padStart(2, "0")}`, createdAt: kstAt(`2026-0${i + 1}-15`) })),
  { id: "y10", createdAt: new Date("2026-12-31T14:59:59Z") },
];
/** 2027년이 된 지 1초 되는 결과 하나(2026-12-31T15:00:00Z)와 2027-01-02 에 만든 결과 둘이다. */
const OUTSIDE = [
  { id: "n01", createdAt: new Date("2026-12-31T15:00:00Z") },
  { id: "n02", createdAt: kstAt("2027-01-02") },
  { id: "n03", createdAt: kstAt("2027-01-02", "18:00:00") },
];

const ROWS = [
  viewRow("result", "y01", "2027-01-04"),
  viewRow("result", "y02", "2027-01-11"),
  viewRow("result", "y02", "2027-01-18"),
  viewRow("result", "y10", "2027-01-25"),
  // 넷째 주 뒤인 2027-02-01 주에만 연 결과, 종류가 궁합인 기록은 분자에 들지 않는다
  viewRow("result", "y04", "2027-02-01"),
  viewRow("match", "y05", "2027-01-04"),
  // 2027 KST 에 만든 결과는 1월 주에 열었어도 분모 밖이라 분자에도 들지 않는다
  viewRow("result", "n01", "2027-01-11"),
  viewRow("result", "n02", "2027-01-04"),
];

it("TC-fortune-calendar-047 2026년에 만든 결과 열 개 가운데 2027년 1월 네 주 안에 다시 연 결과 셋이 30퍼센트로 잡힌다", async () => {
  const outcome = computeYearlyRevisit([...COHORT, ...OUTSIDE], ROWS);
  expect(outcome.cohortYear).toBe(2026);
  expect(outcome.weeks).toEqual(["2027-01-04", "2027-01-11", "2027-01-18", "2027-01-25"]);
  expect(outcome.denominator).toBe(10);
  expect(outcome.numerator).toBe(3);
  expect(outcome.ratePercent).toBe(30);

  resetHeld({ views: ROWS, results: [...COHORT, ...OUTSIDE] });
  const recorded = await main(["--record"], { now: () => RAN_AT });
  expect(recorded.exitCode).toBe(0);
  expect(lastJson(recorded.lines)).not.toBeNull();
  expect(held.reports.all().map((r) => [r.report, r.target, r.kind, r.denominator, r.numerator])).toEqual([
    ["yearly", "2027", "result", 10, 3],
  ]);
});
