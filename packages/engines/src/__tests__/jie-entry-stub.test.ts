import { describe, expect, it } from "vitest";

import { jieEntry, solarTermDriftMinutes, termJdn } from "../solarTerms";
import { SOLAR_TERM_TABLE, type JieTermId } from "../solar-term-table.generated";

// termJdn 의 termIndex 순서다. 소한은 해가 바뀐 1월이다.
const JIE_TERMS: readonly JieTermId[] = [
  "ipchun", "gyeongchip", "cheongmyeong", "ipha", "mangjong", "soseo",
  "ipchu", "baengno", "hallo", "ipdong", "daeseol", "sohan",
];

// Date 에서 한국 날짜의 율리우스일 번호를 거꾸로 셈한다. termJdn 의 식과 따로 쓴 계산이다.
function jdnOfKstDate(at: Date): number {
  return Math.floor(at.getTime() / 86_400_000 + 2_440_587.5 + 540 / 1440 + 0.5);
}

describe("jieEntry", () => {
  it("표에 있는 해는 표의 한국 시각을 그대로 내고 출처가 kasi 다", () => {
    expect(jieEntry(2024, "ipchun")).toEqual({ at: new Date("2024-02-04T17:27:00+09:00"), basis: "kasi" });
    // 소한은 그 해의 절로 적지만 해가 바뀐 1월에 든다.
    expect(jieEntry(2024, "sohan").at).toEqual(new Date("2025-01-05T11:33:00+09:00"));
  });

  it("표 범위 밖 해와 missingYears 의 해는 지금 계산이고 한국 날짜가 termJdn 의 절입일과 같다", () => {
    const missing = SOLAR_TERM_TABLE.missingYears;
    expect(missing).toContain(1910);
    expect(missing).toContain(2050);
    for (const year of [1850, 1910, 2050, 2200]) {
      JIE_TERMS.forEach((term, index) => {
        const entry = jieEntry(year, term);
        expect(entry.basis, `${year}년 ${term}`).toBe("computed");
        expect(jdnOfKstDate(entry.at), `${year}년 ${term}`).toBe(termJdn(year, index));
        expect(Math.abs(entry.at.getTime() % 60_000), `${year}년 ${term} 분 단위`).toBe(0);
        expect(solarTermDriftMinutes(year, term), `${year}년 ${term}`).toBeNull();
      });
    }
  });

  it("같은 해·절은 몇 번 불러도 같은 시각이다(시계를 읽지 않는다)", () => {
    expect(jieEntry(1990, "ipchun").at.getTime()).toBe(jieEntry(1990, "ipchun").at.getTime());
    expect(jieEntry(2050, "ipchun").at.getTime()).toBe(jieEntry(2050, "ipchun").at.getTime());
  });

  it("표에 있는 해의 차이는 지금 계산 시각에서 표 시각을 뺀 분이다", () => {
    const drift = solarTermDriftMinutes(1990, "ipchun");
    expect(drift).not.toBeNull();
    expect(Number.isInteger(drift)).toBe(true);
  });
});
