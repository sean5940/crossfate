import { describe, expect, it } from "vitest";

import { jieEntry, solarTermDriftMinutes, termJdn } from "../solarTerms";
import type { JieTermId } from "../solar-term-table.generated";

// termJdn 의 termIndex 순서다. 소한은 해가 바뀐 1월이다.
const JIE_TERMS: readonly JieTermId[] = [
  "ipchun", "gyeongchip", "cheongmyeong", "ipha", "mangjong", "soseo",
  "ipchu", "baengno", "hallo", "ipdong", "daeseol", "sohan",
];

// Date 에서 한국 날짜의 율리우스일 번호를 거꾸로 셈한다. termJdn 의 식과 따로 쓴 계산이다.
function jdnOfKstDate(at: Date): number {
  return Math.floor(at.getTime() / 86_400_000 + 2_440_587.5 + 540 / 1440 + 0.5);
}

describe("jieEntry 스텁", () => {
  it("1990년과 2000년의 열두 절 모두 시각의 한국 날짜가 termJdn 의 절입일과 같다", () => {
    for (const year of [1990, 2000]) {
      JIE_TERMS.forEach((term, index) => {
        expect(jdnOfKstDate(jieEntry(year, term).at), `${year}년 ${term}`).toBe(
          termJdn(year, index),
        );
      });
    }
  });

  it("2024년 입춘은 한국 시각 2월 4일 0시를 내고 소한은 이듬해 1월에 든다", () => {
    expect(jieEntry(2024, "ipchun").at.toISOString()).toBe("2024-02-03T15:00:00.000Z");

    const sohan = jieEntry(1990, "sohan").at;
    expect(sohan.getUTCFullYear()).toBe(1991);
    expect(sohan.getUTCMonth()).toBe(0);
  });

  it("표가 비어 있는 동안 출처는 computed 이고 표와의 차이는 null 이다", () => {
    expect(jieEntry(1990, "ipchun").basis).toBe("computed");
    expect(solarTermDriftMinutes(1990, "ipchun")).toBeNull();
  });
});
