import { describe, expect, it } from "vitest";

import type { Stem } from "./calendar-math";
import type { FortunePerson } from "./person-source";
import { yearFortune } from "./year-content";
import { YEAR_FORTUNE_LINES, YEAR_PLACEHOLDER } from "./year-dictionary";

/** 인수 테스트 픽스처 PAIR_X 의 a 와 같은 사람이다. 1995-03-04 일간 갑이다. */
const PERSON_A: FortunePerson = { birth: { year: 1995, month: 3, day: 4 }, dayMaster: 0 };

const YEARS = Array.from({ length: 10 }, (_, i) => 2026 + i);

function fillYear(sentence: string | undefined, year: number): string {
  return (sentence ?? "").split(YEAR_PLACEHOLDER).join(String(year));
}

describe("올해 운세 사전의 모양", () => {
  it("십신 열 가지마다 개인년 1~9 에 해당하는 아홉 문장이 있다", () => {
    const lengths = Object.values(YEAR_FORTUNE_LINES).map((lines) => lines.length);

    expect(lengths).toEqual(Array(10).fill(9));
  });

  it("아흔 문장이 서로 모두 다르다", () => {
    const all = Object.values(YEAR_FORTUNE_LINES).flat();

    expect(new Set(all).size).toBe(90);
  });

  it("모든 문장이 해 자리표시자가 한 번 든 '년은' 머리로 시작한다", () => {
    const wrong = Object.values(YEAR_FORTUNE_LINES)
      .flat()
      .filter((line) => !line.startsWith(`${YEAR_PLACEHOLDER}년은 `) || line.split(YEAR_PLACEHOLDER).length !== 2);

    expect(wrong).toEqual([]);
  });
});

describe("올해 운세 문장", () => {
  it("2026년에는 식신 열의 개인년 8 문장에서 해 자리를 바꾼 문장을 고른다", () => {
    expect(yearFortune(PERSON_A, 2026)).toBe(fillYear(YEAR_FORTUNE_LINES.siksin[7], 2026));
  });

  it("2027년에는 상관 열의 개인년 9 문장에서 해 자리를 바꾼 문장을 고른다", () => {
    expect(yearFortune(PERSON_A, 2027)).toBe(fillYear(YEAR_FORTUNE_LINES.sanggwan[8], 2027));
  });

  it("일간 열 개와 2026~2035 열 해 모두 해당 연도로 시작하는 비어 있지 않은 문장이고 자리표시자가 남지 않는다", () => {
    for (let dayMaster = 0; dayMaster < 10; dayMaster += 1) {
      const person: FortunePerson = { ...PERSON_A, dayMaster: dayMaster as Stem };
      for (const year of YEARS) {
        const line = yearFortune(person, year);
        expect(line.startsWith(`${year}년은 `)).toBe(true);
        expect(line.includes(YEAR_PLACEHOLDER)).toBe(false);
      }
    }
  });

  it("같은 입력으로 두 번 부르면 같은 문장이 나온다", () => {
    expect(yearFortune(PERSON_A, 2030)).toBe(yearFortune(PERSON_A, 2030));
  });
});
