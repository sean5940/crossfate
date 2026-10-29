import { describe, expect, it } from "vitest";

import type { Stem } from "./calendar-math";
import type { FortunePair, FortunePerson } from "./person-source";
import { groupSentenceIndex, yearMatchLine } from "./year-content";
import { YEAR_MATCH_LINES, YEAR_PLACEHOLDER } from "./year-dictionary";

/** 인수 테스트 픽스처 PAIR_X 와 같은 두 사람이다. a 는 1995-03-04 일간 갑, b 는 1997-11-28 일간 정이다. */
const PAIR_X: FortunePair = {
  a: { birth: { year: 1995, month: 3, day: 4 }, dayMaster: 0 },
  b: { birth: { year: 1997, month: 11, day: 28 }, dayMaster: 3 },
};

function personOf(dayMaster: number, month: number): FortunePerson {
  return { birth: { year: 1990, month, day: 10 }, dayMaster: dayMaster as Stem };
}

/** '년에는' 뒤의 꼬리다. 해 숫자에 기대지 않고 문장을 견주려는 것이다. */
function tailAfterYearWord(sentence: string): string {
  return sentence.slice(sentence.indexOf("년에는"));
}

function fillYear(sentence: string | undefined, year: number): string {
  return (sentence ?? "").split(YEAR_PLACEHOLDER).join(String(year));
}

describe("그해 궁합 사전의 모양", () => {
  it("정확히 쉰 문장이고 서로 모두 다르다", () => {
    expect(YEAR_MATCH_LINES).toHaveLength(50);
    expect(new Set(YEAR_MATCH_LINES).size).toBe(50);
  });

  it("모든 문장이 해 자리표시자가 한 번 든 '년에는' 머리로 시작한다", () => {
    const wrong = YEAR_MATCH_LINES.filter(
      (line) => !line.startsWith(`${YEAR_PLACEHOLDER}년에는 `) || line.split(YEAR_PLACEHOLDER).length !== 2,
    );

    expect(wrong).toEqual([]);
  });
});

describe("그해 궁합 문장", () => {
  it("짝 X 의 2026년과 2027년 문장이 각각 그해로 시작하는 사전 문장이고 서로 다르다", () => {
    const line2026 = yearMatchLine(PAIR_X, 2026);
    const line2027 = yearMatchLine(PAIR_X, 2027);

    expect(line2026.startsWith("2026년에는 ")).toBe(true);
    expect(line2027.startsWith("2027년에는 ")).toBe(true);
    expect(YEAR_MATCH_LINES.map((entry) => fillYear(entry, 2026))).toContain(line2026);
    expect(YEAR_MATCH_LINES.map((entry) => fillYear(entry, 2027))).toContain(line2027);
    expect(line2026).not.toBe(line2027);
  });

  it("같은 해에 그해 무리 조합이 서로 다른 짝은 '년에는' 뒤 꼬리가 다르다", () => {
    const tails = [0, 2, 4, 6, 8].map((dayMaster) =>
      tailAfterYearWord(yearMatchLine({ a: personOf(dayMaster, 5), b: personOf(1, 5) }, 2026)),
    );

    expect(new Set(tails).size).toBe(5);
  });

  it("일간 열 개끼리 만든 모든 조합과 2026~2035 열 해에서 순번이 0~49 안이고 문장이 비어 있지 않다", () => {
    for (let a = 0; a < 10; a += 1) {
      for (let b = 0; b < 10; b += 1) {
        for (let year = 2026; year <= 2035; year += 1) {
          const index = groupSentenceIndex(personOf(a, 3), personOf(b, 9), year);
          expect(Number.isInteger(index) && index >= 0 && index < 50).toBe(true);
          expect(yearMatchLine({ a: personOf(a, 3), b: personOf(b, 9) }, year)).not.toBe("");
        }
      }
    }
  });
});
