import { describe, expect, it } from "vitest";

import { CURRENT_PHASE_WORDS, findCurrentPhaseWords, TIMING_SENTENCES, timingSentence } from "../timing";

/** brief 5.1절 「보이는 문구」 표의 글자를 그대로 옮긴 기대값이다. 구현 상수를 가져오지 않는다. */
const SPEC_SENTENCES = {
  ko: {
    early: "일찍 피는 편이에요. 이른 시기에 시작한 일이 길게 힘이 돼요.",
    mid: "한창때 피는 편이에요. 경험이 쌓인 중반에 흐름이 크게 열려요.",
    late: "늦게 피는 편이에요. 천천히 쌓은 것이 뒤로 갈수록 빛을 봐요.",
  },
  en: {
    early: "You tend to bloom early. What you start early keeps carrying you for a long time.",
    mid: "You tend to bloom in your prime. Things open up once experience has built up.",
    late: "You tend to bloom late. What you build slowly shines brighter over time.",
  },
} as const;

const LOCALES = ["ko", "en"] as const;
const BANDS = ["early", "mid", "late"] as const;

describe("시기 고정 문장", () => {
  it("한국어와 영어 여섯 문장이 화면 명세 표와 글자 그대로 같다", () => {
    for (const locale of LOCALES) {
      for (const band of BANDS) {
        expect(TIMING_SENTENCES[locale][band], `${locale} ${band}`).toBe(SPEC_SENTENCES[locale][band]);
      }
    }
  });

  it("여섯 문장에 반각·전각 숫자가 하나도 없다", () => {
    for (const locale of LOCALES) {
      for (const band of BANDS) {
        expect(TIMING_SENTENCES[locale][band], `${locale} ${band}`).not.toMatch(/[0-9０-９]/);
      }
    }
  });

  it("구간과 언어를 주면 그 칸의 문장을 돌려준다", () => {
    for (const locale of LOCALES) {
      for (const band of BANDS) {
        expect(timingSentence(band, locale), `${locale} ${band}`).toBe(SPEC_SENTENCES[locale][band]);
      }
    }
  });
});

describe("현재 국면 낱말 검사", () => {
  it("낱말 목록이 한국어 다섯 개와 영어 다섯 개로 비어 있지 않다", () => {
    expect([...CURRENT_PHASE_WORDS.ko].sort()).toEqual(["국면", "올해", "요즘", "지금", "현재"]);
    expect([...CURRENT_PHASE_WORDS.en].sort()).toEqual(["current", "now", "phase", "these days", "this year"]);
  });

  it("영어는 대문자·괄호·마침표가 붙거나 공백이 여럿이어도 낱말로 찾는다", () => {
    expect(findCurrentPhaseWords("NOW.", "en")).toEqual(["now"]);
    expect(findCurrentPhaseWords("It is (now) fine", "en")).toEqual(["now"]);
    expect(findCurrentPhaseWords("This   year is long", "en")).toEqual(["this year"]);
    expect(findCurrentPhaseWords("these\ndays", "en")).toEqual(["these days"]);
  });

  it("영어는 다른 낱말의 일부로 든 철자를 찾지 않는다", () => {
    for (const text of ["You know it", "currently", "snow", "phases", "nowhere", "now_here", "now2"]) {
      expect(findCurrentPhaseWords(text, "en"), text).toEqual([]);
    }
  });

  it("한국어는 조사가 붙은 낱말도 찾는다", () => {
    expect(findCurrentPhaseWords("지금은 쉬어요", "ko")).toEqual(["지금"]);
    expect(findCurrentPhaseWords("올해의 일", "ko")).toEqual(["올해"]);
  });

  it("같은 낱말이 두 번 나와도 한 번만 돌려주고 빈 문장에서는 빈 목록을 돌려준다", () => {
    expect(findCurrentPhaseWords("지금 지금 요즘", "ko")).toEqual(["지금", "요즘"]);
    expect(findCurrentPhaseWords("now and NOW", "en")).toEqual(["now"]);
    expect(findCurrentPhaseWords("", "ko")).toEqual([]);
    expect(findCurrentPhaseWords("", "en")).toEqual([]);
  });
});
