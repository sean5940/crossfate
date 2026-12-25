import { describe, expect, it } from "vitest";

import { samjaeSignsIn, samjaeSpans, samjaeStage, yearGanji, type SamjaeStage } from "../index";

/**
 * 1992~2027년 서른여섯 해의 삼재를 손으로 적은 표다. 들삼재가 드는 해만 적고 그 뒤 두 해가 눌삼재와 날삼재다.
 * 규칙은 한국민속대백과사전 「삼재」의 「사유축생은 해자축년, 신자진생은 인묘진년, 해묘미생은 사오미년,
 * 인오술생은 신유술년」이다.
 */
const DEUL_YEARS: Readonly<Record<string, readonly number[]>> = {
  "0 4 8": [1998, 2010, 2022], // 쥐 용 원숭이: 범해에 들어 용해에 나간다
  "1 5 9": [1995, 2007, 2019], // 소 뱀 닭: 돼지해에 들어 소해에 나간다
  "2 6 10": [1992, 2004, 2016], // 범 말 개: 원숭이해에 들어 개해에 나간다
  "3 7 11": [2001, 2013, 2025], // 토끼 양 돼지: 뱀해에 들어 양해에 나간다
};

function handStage(sign: number, year: number): SamjaeStage {
  const years = Object.entries(DEUL_YEARS).find(([signs]) => signs.split(" ").includes(String(sign)))?.[1] ?? [];
  if (years.includes(year)) return "deul";
  if (years.includes(year - 1)) return "nul";
  return years.includes(year - 2) ? "nal" : "none";
}

const YEARS = Array.from({ length: 36 }, (_, index) => 1992 + index);
const SIGNS = Array.from({ length: 12 }, (_, sign) => sign);

describe("삼재", () => {
  it("열두 띠 × 서른여섯 해의 단계가 손으로 적은 표와 같다", () => {
    let checked = 0;
    for (const sign of SIGNS) {
      for (const year of YEARS) {
        expect(samjaeStage(sign, yearGanji(year).branch), `지지 ${sign} ${year}년`).toBe(handStage(sign, year));
        checked += 1;
      }
    }
    expect(checked).toBe(432);
  });

  it("지난번·이번·다음번 세 해가 손으로 적은 표와 맞는다", () => {
    for (const sign of SIGNS) {
      for (const year of YEARS.slice(12, 24)) {
        const { previous, current, next } = samjaeSpans(sign, year);
        expect(handStage(sign, previous[0])).toBe("deul");
        expect(current === null).toBe(handStage(sign, year) === "none");
        expect(previous[2]).toBeLessThan(year);
        expect(next[0]).toBeGreaterThan(year);
        expect(next[0] - previous[0]).toBe(current === null ? 12 : 24);
      }
    }
  });

  it("닭띠는 2019~2021년이 지난번이고 2031~2033년이 다음번이다", () => {
    expect(samjaeSpans(9, 2026)).toEqual({ previous: [2019, 2020, 2021], current: null, next: [2031, 2032, 2033] });
  });

  it("2027년은 토끼·양·돼지띠의 날삼재이고 2028년은 쥐·용·원숭이띠의 들삼재가 아니다", () => {
    expect(samjaeSignsIn(2027)).toEqual({ stage: "nal", branches: [3, 7, 11] });
    // 2028년은 원숭이해라 범·말·개띠의 들삼재다.
    expect(samjaeSignsIn(2028)).toEqual({ stage: "deul", branches: [2, 6, 10] });
  });

  it("지지 번호가 아니면 끝없이 돌지 않고 던진다", () => {
    expect(() => samjaeSpans(12, 2027)).toThrow(RangeError);
  });
});
