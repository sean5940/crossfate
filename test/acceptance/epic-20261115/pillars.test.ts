// @vitest-environment node
/**
 * TASK-1 몫 TC-epic-20261115-001: 절입 시각 앞뒤·새해 0시 앞뒤·자시 출생의 기둥이 손으로 계산한 골든과 같고 두 판정 경로가 같은 기둥을 읽는다.
 *
 * 파일 머리 공통 단언은 없다(TASK-0d context 3절 표). TC 머리 단언 (가)~(마)는 TASK-1 이 채우는 절기 표와 기둥 골든을 본다.
 * 이 task 시점에는 둘이 비어 (가)에서 assertion 으로 멈춘다(테스트 계획 4절 S4a 주).
 */

import { describe, expect, it, vi } from "vitest";

import type { BirthInput, JieTermId, SajuPillars } from "@crossfate/engines";

import { loadEngines } from "../../../integration_test/acceptance/epic-20261115/support/heads";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

vi.setConfig({ testTimeout: 120_000 });

/** 표준시가 UTC+8:30 이던 기간과 서머타임 해다(ADR-0033 3절 Risks). 픽스처 해로 쓰지 않는다. */
const RISK_YEARS = new Set([1948, 1949, 1950, 1951, 1952, 1953, 1954, 1955, 1956, 1957, 1958, 1959, 1960, 1961, 1987, 1988]);

/** 'YYYY-MM-DDTHH:mm' 에 분을 더한 같은 꼴 문자열이다. 시간대 없이 시계 시각으로만 센다. */
function shiftMinutes(kst: string, minutes: number): string {
  const at = new Date(`${kst}:00Z`);
  return new Date(at.getTime() + minutes * 60_000).toISOString().slice(0, 16);
}

function birthClock(input: BirthInput): string {
  return `${input.date}T${input.time ?? "--:--"}`;
}

describe("TC-001 기둥", () => {
  it("TC-epic-20261115-001 절입 시각 앞뒤·새해 0시 앞뒤·자시 출생의 기둥이 손으로 계산한 골든과 같고 두 판정 경로가 같은 기둥을 읽는다", async () => {
    const { readPillarGolden, pillarsSeenByJudgments } = await import("@/test-support/pillar-golden");
    const { computePillars, SOLAR_TERM_TABLE, jieEntry, ZI_HOUR_RULE } = await loadEngines();
    const cases = await readPillarGolden();

    // (가) jie 케이스의 해가 1950~2010 안 서로 다른 해 10개 이상이고 해마다 입춘 짝과 다른 절 짝이 있다.
    const jie = cases.filter((c) => c.kind === "jie_minus_1m" || c.kind === "jie_plus_1m");
    const yearOf = (c: (typeof cases)[number]) => Number((c.entryKst ?? c.input.date).slice(0, 4));
    const hasPair = (year: number, term: (t: JieTermId | null) => boolean) =>
      jie.some((c) => yearOf(c) === year && c.kind === "jie_minus_1m" && term(c.term)) &&
      jie.some((c) => yearOf(c) === year && c.kind === "jie_plus_1m" && term(c.term));
    const pairedTerms = (year: number) =>
      [...new Set(jie.filter((c) => yearOf(c) === year && c.term !== null && c.term !== "ipchun").map((c) => c.term as JieTermId))].filter((t) =>
        hasPair(year, (x) => x === t),
      );
    const years = [...new Set(jie.map(yearOf))].sort();
    const outOfRange = years.filter((y) => y < 1950 || y > 2010 || RISK_YEARS.has(y));
    const goodYears = years.filter((y) => !outOfRange.includes(y) && hasPair(y, (t) => t === "ipchun") && pairedTerms(y).length > 0);
    expect(
      goodYears.length,
      `머리 (가): 입춘 짝과 다른 절 짝이 모두 있는 1950~2010 해 수(골든 케이스 ${cases.length}개, jie 케이스 ${jie.length}개). 절기 표와 기둥 골든은 TASK-1 몫이다`,
    ).toBeGreaterThanOrEqual(10);
    expect(outOfRange, "머리 (가): 범위 밖이거나 UTC+8:30·서머타임 해인 jie 케이스 해").toEqual([]);

    // (나) jie 케이스의 표 시각과 출생 시각이 맞물린다.
    const tableProblems: string[] = [];
    for (const c of jie) {
      const year = yearOf(c);
      const entry = SOLAR_TERM_TABLE.entries.find((e) => e.year === year && e.term === c.term);
      if (c.term === null || c.entryKst === null) {
        tableProblems.push(`${c.id}: term·entryKst 가 비었다`);
        continue;
      }
      if (entry?.kst !== c.entryKst) tableProblems.push(`${c.id}: entryKst ${c.entryKst} 가 표 ${String(entry?.kst)} 와 다르다`);
      if (jieEntry(year, c.term).basis !== "kasi") tableProblems.push(`${c.id}: jieEntry(${year}, ${c.term}).basis 가 kasi 가 아니다`);
      const want = shiftMinutes(c.entryKst, c.kind === "jie_minus_1m" ? -1 : 1);
      if (birthClock(c.input) !== want) tableProblems.push(`${c.id}: 출생 시각 ${birthClock(c.input)} 기대 ${want}`);
    }
    expect(tableProblems, "머리 (나): 절기 표와 맞물리지 않는 jie 케이스").toEqual([]);

    // (다) 새해 0시 앞뒤 짝이 하나 이상이다.
    const nyMinus = cases.filter((c) => c.kind === "new_year_minus" && c.input.date.endsWith("-12-31") && c.input.time === "23:59");
    const nyPlus = cases.filter((c) => c.kind === "new_year_plus" && c.input.date.endsWith("-01-01") && c.input.time === "00:00");
    const nyPairs = nyMinus
      .map((m) => ({ minus: m, plus: nyPlus.find((p) => Number(p.input.date.slice(0, 4)) === Number(m.input.date.slice(0, 4)) + 1) }))
      .filter((pair): pair is { minus: (typeof cases)[number]; plus: (typeof cases)[number] } => pair.plus !== undefined);
    expect(nyPairs.length, "머리 (다): 12월 31일 23:59 와 다음 해 1월 1일 00:00 짝 수").toBeGreaterThanOrEqual(1);

    // (라) 자시 케이스에 23:00·23:59·00:30 이 모두 있다.
    const ziTimes = new Set(cases.filter((c) => c.kind === "zi_hour").map((c) => c.input.time));
    expect(["23:00", "23:59", "00:30"].filter((t) => !ziTimes.has(t)), "머리 (라): 자시 케이스에 없는 출생 시각").toEqual([]);

    // (마) 셈 과정과 자시 규칙 이름.
    expect(cases.filter((c) => c.handComputation.trim() === "").map((c) => c.id), "머리 (마): handComputation 이 빈 케이스").toEqual([]);
    expect(["day_changes_at_23", "day_changes_at_00"], "머리 (마): ZI_HOUR_RULE").toContain(ZI_HOUR_RULE);

    // 동작과 관측
    const problems: string[] = [];
    const show = (p: SajuPillars) => JSON.stringify(p);
    for (const c of cases) {
      const actual = computePillars(c.input);
      if (show(actual) !== show(c.expected)) problems.push(`${c.id}: computePillars 기대 ${show(c.expected)} 실제 ${show(actual)}`);
      const seen = await pillarsSeenByJudgments(c.input);
      if (show(seen.personality) !== show(c.expected)) problems.push(`${c.id}: 성격 판정이 받은 기둥 기대 ${show(c.expected)} 실제 ${show(seen.personality)}`);
      if (show(seen.fortune) !== show(c.expected)) problems.push(`${c.id}: 운세 판정이 받은 기둥 기대 ${show(c.expected)} 실제 ${show(seen.fortune)}`);
    }

    // 경계가 실제로 시험됐는지 본다.
    for (const minus of jie.filter((c) => c.kind === "jie_minus_1m")) {
      const plus = jie.find((c) => c.kind === "jie_plus_1m" && c.term === minus.term && yearOf(c) === yearOf(minus));
      if (plus === undefined) {
        problems.push(`${minus.id}: 같은 해·절의 jie_plus_1m 짝이 없다`);
        continue;
      }
      if (minus.expected.month === plus.expected.month) problems.push(`${minus.id}/${plus.id}: 절 앞뒤 기대 월주가 같다(${minus.expected.month})`);
      if (minus.term === "ipchun" && minus.expected.year === plus.expected.year) {
        problems.push(`${minus.id}/${plus.id}: 입춘 앞뒤 기대 연주가 같다(${minus.expected.year})`);
      }
    }
    for (const plus of jie.filter((c) => c.kind === "jie_plus_1m")) {
      if (!jie.some((c) => c.kind === "jie_minus_1m" && c.term === plus.term && yearOf(c) === yearOf(plus))) {
        problems.push(`${plus.id}: 같은 해·절의 jie_minus_1m 짝이 없다`);
      }
    }
    for (const { minus, plus } of nyPairs) {
      if (minus.expected.year !== plus.expected.year) problems.push(`${minus.id}/${plus.id}: 새해 0시 앞뒤 기대 연주가 다르다(연주는 입춘에서 바뀐다)`);
    }

    expect(problems, "골든과 다른 기둥").toEqual([]);
  });
});
