import { describe, expect, it } from "vitest";

import { SOLAR_TERM_TABLE, type JieTermId } from "../solar-term-table.generated";
import { hasTableYear, jieEntry, solarTermDriftMinutes } from "../solarTerms";

const JIE_TERMS: readonly JieTermId[] = [
  "ipchun", "gyeongchip", "cheongmyeong", "ipha", "mangjong", "soseo",
  "ipchu", "baengno", "hallo", "ipdong", "daeseol", "sohan",
];

/** 출생 입력 폼이 받는 해 범위(`apps/web/lib/parse.ts` 의 1900~2100). 엔진은 apps 를 import 하지 않아 값을 옮겨 적는다. */
const FORM_FROM_YEAR = 1900;
const FORM_TO_YEAR = 2100;

const KST_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

describe("절입 시각 표", () => {
  it("solar term table is well formed", () => {
    const { source, fromYear, toYear, missingYears, entries } = SOLAR_TERM_TABLE;
    expect(source).toBe("kasi-special-day-24divisions");
    expect(fromYear).toBeLessThanOrEqual(FORM_FROM_YEAR);
    expect(toYear).toBeGreaterThanOrEqual(FORM_TO_YEAR);

    // fromYear..toYear 밖 항목도, missingYears 의 해 항목도 없다.
    expect(entries.filter((e) => e.year < fromYear || e.year > toYear)).toEqual([]);
    const missing = new Set(missingYears);
    expect(entries.filter((e) => missing.has(e.year))).toEqual([]);
    expect(missingYears.filter((y) => y < fromYear || y > toYear)).toEqual([]);

    const problems: string[] = [];
    let previous = "";
    for (let year = fromYear; year <= toYear; year += 1) {
      if (missing.has(year)) continue;
      const rows = entries.filter((e) => e.year === year);
      // 해마다 12 절이 한 번씩 절 순서대로 있다.
      if (rows.map((e) => e.term).join() !== JIE_TERMS.join()) problems.push(`${year}: 절 목록 ${rows.map((e) => e.term).join()}`);
      for (const row of rows) {
        if (!KST_PATTERN.test(row.kst)) problems.push(`${year} ${row.term}: 시각 꼴 ${row.kst}`);
        // 시각이 오름차순이다(해를 넘어서도 이어진다).
        if (row.kst <= previous) problems.push(`${year} ${row.term}: ${row.kst} 가 앞 항목 ${previous} 보다 늦지 않다`);
        previous = row.kst;
      }
      // 입춘은 그 해 2월, 소한은 다음 해 1월에 든다.
      const ipchun = rows.find((e) => e.term === "ipchun");
      const sohan = rows.find((e) => e.term === "sohan");
      if (ipchun && !ipchun.kst.startsWith(`${year}-02-`)) problems.push(`${year}: 입춘 ${ipchun.kst}`);
      if (sohan && !sohan.kst.startsWith(`${year + 1}-01-`)) problems.push(`${year}: 소한 ${sohan.kst}`);
    }
    expect(problems).toEqual([]);
  });

  it("지금 계산과 표 시각의 차이가 모든 항목에서 30분 안이다(2026-11-16 측정 최대 21분)", () => {
    const far = SOLAR_TERM_TABLE.entries.filter((e) => Math.abs(solarTermDriftMinutes(e.year, e.term) ?? Infinity) > 30);
    expect(far.map((e) => `${e.year} ${e.term} ${solarTermDriftMinutes(e.year, e.term)}`)).toEqual([]);
  });

  it("표가 있는 해는 jieEntry 가 표 시각(kasi)을 내고 1950~2010 에서 빠진 해가 없다", () => {
    for (let year = 1950; year <= 2010; year += 1) {
      expect(hasTableYear(year), `${year}`).toBe(true);
      for (const term of JIE_TERMS) expect(jieEntry(year, term).basis, `${year} ${term}`).toBe("kasi");
    }
  });
});
