import { describe, expect, it } from "vitest";

import { gapOf, paOf, sideOf, thirdOf, threadOf, tiesOf, verdictOf, ZODIAC_PAIRS, type ZodiacTie } from "..";

const NAMES = ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"];
const at = (name: string): number => NAMES.indexOf(name);
const EVERY = NAMES.flatMap((_, a) => NAMES.map((__, b) => [a, b] as const));
const DIFFERENT = ZODIAC_PAIRS.filter(([a, b]) => a !== b);
const having = (tie: ZodiacTie) => ZODIAC_PAIRS.filter(([a, b]) => tiesOf(a, b).includes(tie));

/** 지시서 2절의 「띠마다의 답」 을 옮긴 것이다. 이름 뒤 숫자는 상대가 몇 살 아래인지다. */
const ANSWERS: Readonly<Record<string, string>> = {
  쥐: "짝이 소1 편 용4 편 원숭이8 이 돼지11 맞 말6 꺼서 양7 고 토끼3 어 닭9 - 호랑이2 - 뱀5 - 개10",
  소: "짝이 쥐11 편 뱀4 편 닭8 이 돼지10 맞고 양6 꺼서 말5 고 개9 어 용3 - 호랑이1 - 토끼2 - 원숭이7",
  호랑이: "짝어 돼지9 편 말4 편 개8 이 토끼1 이 용2 맞고 원숭이6 꺼 닭7 서고 뱀3 - 쥐10 - 소11 - 양5",
  토끼: "짝 개7 편 양4 편 돼지8 이 호랑이11 이서 용1 맞 닭6 꺼 원숭이5 고 쥐9 어 말3 - 소10 - 뱀2",
  용: "짝 닭5 편 원숭이4 편 쥐8 이 호랑이10 이서 토끼11 맞 개6 꺼 돼지7 어 소9 - 뱀1 - 말2 - 양3",
  뱀: "짝고어 원숭이3 편 닭4 편 소8 이 말1 이 양2 맞 돼지6 꺼 개5 서고 호랑이9 - 쥐7 - 토끼10 - 용11",
  말: "짝이 양1 편 개4 편 호랑이8 이 뱀11 맞 쥐6 꺼서 소7 어 토끼9 - 용10 - 원숭이2 - 닭3 - 돼지5",
  양: "짝이 말11 편 돼지4 편 토끼8 이 뱀10 맞고 소6 꺼서 쥐5 고어 개3 - 호랑이7 - 용9 - 원숭이1 - 닭2",
  원숭이: "짝고어 뱀9 편 쥐4 편 용8 이 닭1 이 개2 맞고 호랑이6 꺼 토끼7 서 돼지3 - 소5 - 말10 - 양11",
  닭: "짝 용7 편 소4 편 뱀8 이 원숭이11 이서 개1 맞 토끼6 꺼 호랑이5 어 쥐3 - 말9 - 양10 - 돼지2",
  개: "짝 토끼5 편 호랑이4 편 말8 이 원숭이10 이서 닭11 맞 용6 꺼 뱀7 고 소3 고어 양9 - 쥐2 - 돼지1",
  돼지: "짝어 호랑이3 편 토끼4 편 양8 이 쥐1 이 소2 맞 뱀6 꺼 용5 서 원숭이9 - 말7 - 닭10 - 개11",
};
const LETTERS: Readonly<Record<ZodiacTie, string>> = { yukhap: "짝", samhap: "편", banghap: "이", chung: "맞", wonjin: "꺼", hae: "서", hyeong: "고", pa: "어", same: "같" };

describe("띠 궁합의 이름", () => {
  it("이름마다의 짝 수가 옛 표와 같다", () => {
    const counts = Object.fromEntries((Object.keys(LETTERS) as ZodiacTie[]).map((tie) => [tie, having(tie).length]));
    // 형 7짝에 용·말·닭·돼지가 저마다 스스로 형인 넷을 더한다.
    expect(counts).toEqual({ yukhap: 6, samhap: 12, banghap: 12, chung: 6, wonjin: 6, hae: 6, hyeong: 11, pa: 6, same: 12 });
    expect(having("same").filter(([a, b]) => tiesOf(a, b).includes("hyeong")).map(([a]) => NAMES[a])).toEqual(["용", "말", "닭", "돼지"]);
  });

  it("띠가 다른 66짝을 갈래로 나눈 수가 맞다", () => {
    const kinds = DIFFERENT.map(([a, b]) => [...new Set(tiesOf(a, b).map(sideOf))].sort().join("+"));
    const count = (kind: string) => kinds.filter((one) => one === kind).length;
    expect([kinds.length, count("good") + count("good+neighbor"), count("neighbor"), count("bad"), count("bad+good"), count("bad+neighbor"), count("")]).toEqual([66, 16, 8, 20, 2, 2, 18]);
  });

  it("띠마다의 답이 손으로 푼 표와 같다", () => {
    for (const [name, answer] of Object.entries(ANSWERS)) {
      const parts = answer.split(" ");
      expect(parts).toHaveLength(22);
      for (let i = 0; i < parts.length; i += 2) {
        const [, other = "", gap = ""] = /^(\D+)(\d+)$/.exec(parts[i + 1] ?? "") ?? [];
        const [a, b] = [at(name), at(other)];
        expect(gapOf(a, b), `${name}·${other}`).toBe(Number(gap));
        expect(tiesOf(a, b).map((tie) => LETTERS[tie]).sort().join(""), `${name}·${other}`).toBe(parts[i] === "-" ? "" : [...(parts[i] ?? "")].sort().join(""));
      }
    }
  });

  it("두 띠를 바꿔 물어도 이름·판정·실이 같다", () => {
    for (const [a, b] of EVERY) {
      expect(tiesOf(a, b)).toEqual(tiesOf(b, a));
      expect(verdictOf(a, b)).toBe(verdictOf(b, a));
      expect(threadOf(a, b)).toEqual(threadOf(b, a));
    }
  });

  it("띠 번호가 아니면 던진다", () => {
    expect(() => tiesOf(12, 0)).toThrow(RangeError);
    expect(() => tiesOf(0, -1)).toThrow(RangeError);
  });
});

describe("나이 차", () => {
  const byGap = (gap: number) => EVERY.filter(([a, b]) => gapOf(a, b) === gap).map(([a, b]) => tiesOf(a, b));

  it("네 살과 여덟 살은 모두 삼합이고 다른 이름이 없다", () => {
    for (const gap of [4, 8]) expect(byGap(gap)).toEqual(Array.from({ length: 12 }, () => ["samhap"]));
  });

  it("여섯 살은 모두 충이다", () => {
    expect(byGap(6).every((ties) => ties.includes("chung"))).toBe(true);
  });

  it("다섯 살과 일곱 살은 여섯이 원진이고 둘이 육합이다", () => {
    for (const gap of [5, 7]) {
      expect(byGap(gap).filter((ties) => ties.includes("wonjin"))).toHaveLength(6);
      expect(byGap(gap).filter((ties) => ties.includes("yukhap"))).toHaveLength(2);
    }
  });
});

describe("판정과 실", () => {
  it("판정마다의 짝이 정해져 있다", () => {
    const pairs: Record<string, string[]> = {};
    for (const [a, b] of ZODIAC_PAIRS) (pairs[verdictOf(a, b)] ??= []).push(`${NAMES[a]}·${NAMES[b]}`);
    expect(pairs).toMatchInlineSnapshot(`
      {
        "banghap": [
          "쥐·돼지",
          "소·돼지",
          "호랑이·토끼",
          "호랑이·용",
          "뱀·말",
          "뱀·양",
          "원숭이·닭",
          "원숭이·개",
        ],
        "banghap_hae": [
          "토끼·용",
          "닭·개",
        ],
        "chung": [
          "쥐·말",
          "소·양",
          "호랑이·원숭이",
          "토끼·닭",
          "용·개",
          "뱀·돼지",
        ],
        "hae": [
          "원숭이·돼지",
        ],
        "hyeong": [
          "쥐·토끼",
          "소·개",
          "호랑이·뱀",
          "양·개",
        ],
        "none": [
          "쥐·호랑이",
          "쥐·뱀",
          "쥐·개",
          "소·호랑이",
          "소·토끼",
          "소·원숭이",
          "호랑이·양",
          "토끼·뱀",
          "용·뱀",
          "용·말",
          "용·양",
          "말·원숭이",
          "말·닭",
          "말·돼지",
          "양·원숭이",
          "양·닭",
          "닭·돼지",
          "개·돼지",
        ],
        "pa": [
          "쥐·닭",
          "소·용",
          "토끼·말",
        ],
        "same": [
          "쥐·쥐",
          "소·소",
          "호랑이·호랑이",
          "토끼·토끼",
          "뱀·뱀",
          "양·양",
          "원숭이·원숭이",
          "개·개",
        ],
        "same_hyeong": [
          "용·용",
          "말·말",
          "닭·닭",
          "돼지·돼지",
        ],
        "samhap": [
          "쥐·용",
          "쥐·원숭이",
          "소·뱀",
          "소·닭",
          "호랑이·말",
          "호랑이·개",
          "토끼·양",
          "토끼·돼지",
          "용·원숭이",
          "뱀·닭",
          "말·개",
          "양·돼지",
        ],
        "wonjin": [
          "쥐·양",
          "소·말",
          "호랑이·닭",
          "토끼·원숭이",
          "용·돼지",
          "뱀·개",
        ],
        "yukhap": [
          "쥐·소",
          "토끼·개",
          "용·닭",
          "말·양",
        ],
        "yukhap_mixed": [
          "호랑이·돼지",
          "뱀·원숭이",
        ],
      }
    `);
  });

  it("78짝의 실이 정해져 있다", () => {
    const threads: Record<string, string[]> = {};
    for (const [a, b] of ZODIAC_PAIRS) {
      const { base, marks } = threadOf(a, b);
      (threads[[base, ...marks].join("+")] ??= []).push(`${NAMES[a]}·${NAMES[b]}`);
    }
    expect(threads).toMatchInlineSnapshot(`
      {
        "braid": [
          "쥐·용",
          "쥐·원숭이",
          "소·뱀",
          "소·닭",
          "호랑이·말",
          "호랑이·개",
          "토끼·양",
          "토끼·돼지",
          "용·원숭이",
          "뱀·닭",
          "말·개",
          "양·돼지",
        ],
        "knot": [
          "쥐·소",
          "토끼·개",
          "용·닭",
          "말·양",
        ],
        "knot+fuzz+loose": [
          "뱀·원숭이",
        ],
        "knot+loose": [
          "호랑이·돼지",
        ],
        "meet+cross": [
          "원숭이·돼지",
        ],
        "meet+fuzz": [
          "쥐·토끼",
          "소·개",
        ],
        "meet+fuzz+cross": [
          "호랑이·뱀",
        ],
        "meet+fuzz+loose": [
          "양·개",
        ],
        "meet+loose": [
          "쥐·닭",
          "소·용",
          "토끼·말",
        ],
        "parallel": [
          "쥐·돼지",
          "소·돼지",
          "호랑이·토끼",
          "호랑이·용",
          "뱀·말",
          "뱀·양",
          "원숭이·닭",
          "원숭이·개",
        ],
        "parallel+cross": [
          "토끼·용",
          "닭·개",
        ],
        "slack": [
          "쥐·호랑이",
          "쥐·뱀",
          "쥐·개",
          "소·호랑이",
          "소·토끼",
          "소·원숭이",
          "호랑이·양",
          "토끼·뱀",
          "용·뱀",
          "용·말",
          "용·양",
          "말·원숭이",
          "말·닭",
          "말·돼지",
          "양·원숭이",
          "양·닭",
          "닭·돼지",
          "개·돼지",
        ],
        "spool": [
          "쥐·쥐",
          "소·소",
          "호랑이·호랑이",
          "토끼·토끼",
          "뱀·뱀",
          "양·양",
          "원숭이·원숭이",
          "개·개",
        ],
        "spool+curl": [
          "용·용",
          "말·말",
          "닭·닭",
          "돼지·돼지",
        ],
        "tangle": [
          "호랑이·닭",
          "토끼·원숭이",
          "용·돼지",
          "뱀·개",
        ],
        "tangle+cross": [
          "쥐·양",
          "소·말",
        ],
        "taut": [
          "쥐·말",
          "토끼·닭",
          "용·개",
          "뱀·돼지",
        ],
        "taut+fuzz": [
          "소·양",
          "호랑이·원숭이",
        ],
      }
    `);
  });

  it("삼합의 셋째 띠는 두 띠와 네 살씩 떨어진다", () => {
    expect(thirdOf(at("쥐"), at("용"))).toBe(at("원숭이"));
    for (const [a, b] of having("samhap")) {
      const third = thirdOf(a, b);
      expect(third).not.toBeNull();
      expect([tiesOf(a, third ?? 0), tiesOf(b, third ?? 0)]).toEqual([["samhap"], ["samhap"]]);
      expect(thirdOf(b, a)).toBe(third);
    }
    expect(thirdOf(0, 1)).toBeNull();
  });

  it("요즘 표에만 있는 파는 육합과 겹치는 둘이다", () => {
    expect(having("pa").filter(([a, b]) => paOf(a, b) === "modern").map(([a, b]) => `${NAMES[a]}·${NAMES[b]}`)).toEqual(["호랑이·돼지", "뱀·원숭이"]);
    expect(paOf(0, 1)).toBeNull();
  });
});
