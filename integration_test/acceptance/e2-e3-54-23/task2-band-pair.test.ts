// @vitest-environment node
/**
 * TASK-2 의 TC-004: 대운 시작 나이 구간만 다른 두 입력은 E2·E3 판정이 갈린다.
 *
 * 후보는 해 1950~2009 × 성별 남·여 × 달 1~12 × 날 1·10·19·28 의 5,760명이다.
 * 날마다 생애 주기 둘째 수가 모두 1 이라 (해, 달, 성별) 묶음 안에서는 생애 주기 수가 같다.
 * 느린 TC 라 파일 하나에 둔다. 쌍이 없으면 실패하는 것이 설계다(테스트 계획 N절 5).
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

import type { TimingIndicators } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";

import { loadAxes } from "./support/axes-access";
import { assertBoundaryReferenceTimes, once } from "./support/headers";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

vi.setConfig({ testTimeout: 300_000, hookTimeout: 300_000 });

const headers = once(assertBoundaryReferenceTimes);

beforeEach(() => headers());

const pad = (value: number): string => String(value).padStart(2, "0");

interface Candidate {
  input: BirthInput;
  indicators: TimingIndicators;
}

describe("TASK-2 구간 쌍", () => {
  it("TC-e2-e3-54-23-004 대운 시작 나이 구간만 다른 두 입력은 E2·E3 판정이 갈린다", async () => {
    const { computeAxes, computeTimingIndicators, luckStartBandOf } = await loadAxes();

    // (해, 달, 성별) 묶음마다 구간만 다른 첫 쌍을 찾는다.
    const pairs: { early: BirthInput; late: BirthInput }[] = [];
    for (let year = 1950; year <= 2009; year += 1) {
      for (const gender of ["male", "female"] as const) {
        for (let month = 1; month <= 12; month += 1) {
          const group: Candidate[] = [1, 10, 19, 28].map((day) => {
            const input: BirthInput = { date: `${year}-${pad(month)}-${pad(day)}`, time: "12:00", gender };
            return { input, indicators: computeTimingIndicators(input) };
          });

          const earlyOnes = group.filter((candidate) => candidate.indicators.saju?.luckStartBand === "early");
          const lateOnes = group.filter((candidate) => candidate.indicators.saju?.luckStartBand === "late");
          for (const a of earlyOnes) {
            const b = lateOnes.find((candidate) => sameExceptBand(a.indicators, candidate.indicators));
            if (b !== undefined) {
              pairs.push({ early: a.input, late: b.input });
              break;
            }
          }
        }
      }
    }

    expect(pairs.length, "구간만 다른 쌍이 있는 (해, 달, 성별) 묶음 수").toBeGreaterThanOrEqual(1);

    const judged = pairs.map((pair) => ({ early: computeAxes(pair.early), late: computeAxes(pair.late) }));
    const [first] = judged;
    expect(
      { e2: first?.early.e2.value, e3: first?.early.e3.value },
      "첫 쌍의 이른 쪽과 늦은 쪽 E2·E3 원값",
    ).not.toEqual({ e2: first?.late.e2.value, e3: first?.late.e3.value });

    expect([0, 3, 4, 6, 7, 10].map((age) => luckStartBandOf(age))).toEqual(["early", "early", "mid", "mid", "late", "late"]);
  });
});

/** 구간 말고 순역행·좋은 대운 순번·좋은 대운 수·생애 주기 수가 모두 같은지 본다. */
function sameExceptBand(a: TimingIndicators, b: TimingIndicators): boolean {
  if (a.saju === null || b.saju === null) return false;
  return (
    a.saju.luckDirection === b.saju.luckDirection &&
    a.saju.goodLuckIndex === b.saju.goodLuckIndex &&
    a.saju.goodLuckCount === b.saju.goodLuckCount &&
    a.lifeCycles.every((cycle, index) => cycle === b.lifeCycles[index])
  );
}
