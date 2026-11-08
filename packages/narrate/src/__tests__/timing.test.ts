import { describe, expect, it } from "vitest";

import { copyBook } from "../copy";
import { axisNames } from "../names";
import {
  CURRENT_PHASE_WORDS,
  E2_E3_TRAIT_SENTENCES,
  findCurrentPhaseWords,
  TIMING_SENTENCES,
  TIMING_TYPE_NAME_KEYS,
  timingSentence,
} from "../timing";
import {
  TYPE_KEYS,
  TYPE_NAME_PREFIX_MIN_SPLITS,
  TYPE_NAME_PREFIXES,
  shownTypeName,
  typeName,
  typeNameFor,
  typeNamePrefix,
  typeNames,
} from "../typeNames";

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

  it.each([
    ["현재", "현재로선 괜찮아요"],
    ["지금", "지금은 쉬어요"],
    ["올해", "올해의 일"],
    ["요즘", "요즘 들어"],
    ["국면", "새 국면이에요"],
  ])("한국어 낱말 %s 를 문장 %s 에서 찾는다", (word, text) => {
    expect(findCurrentPhaseWords(text, "ko")).toEqual([word]);
  });

  it.each([
    ["now", "Right Now"],
    ["current", "the CURRENT job"],
    ["phase", "A new Phase."],
    ["this year", "this year"],
    ["these days", "These days, maybe"],
  ])("영어 낱말 %s 를 대소문자와 상관없이 %s 에서 찾는다", (word, text) => {
    expect(findCurrentPhaseWords(text, "en")).toEqual([word]);
  });

  it("영어는 붙임표와 아포스트로피를 낱말 경계로 본다", () => {
    expect(findCurrentPhaseWords("a phase-out plan", "en")).toEqual(["phase"]);
    expect(findCurrentPhaseWords("now's the time", "en")).toEqual(["now"]);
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

describe("E2·E3 특징 문장 사전", () => {
  it("두 언어 판 모두 E2 세 구간과 E3 양음에 문장이 있다", () => {
    for (const locale of LOCALES) {
      const { e2, e3 } = E2_E3_TRAIT_SENTENCES[locale];
      for (const band of BANDS) expect(e2[band].length, `${locale} E2 ${band}`).toBeGreaterThan(0);
      expect(e3.positive.length, `${locale} E3 positive`).toBeGreaterThan(0);
      expect(e3.negative.length, `${locale} E3 negative`).toBeGreaterThan(0);
    }
  });

  it("이른·늦은 구간과 E3 양음은 축 문장 글을 그대로 쓰고 중간 구간만 따로 쓴 글이다", () => {
    for (const locale of LOCALES) {
      const { e2, e3 } = E2_E3_TRAIT_SENTENCES[locale];
      const book = copyBook(locale);
      expect(e2.early, `${locale} 이른`).toEqual([book.E2.positive.headline, ...book.E2.positive.points]);
      expect(e2.late, `${locale} 늦은`).toEqual([book.E2.negative.headline, ...book.E2.negative.points]);
      expect(e3.positive, `${locale} E3 positive`).toEqual([book.E3.positive.headline, ...book.E3.positive.points]);
      expect(e3.negative, `${locale} E3 negative`).toEqual([book.E3.negative.headline, ...book.E3.negative.points]);
      expect(e2.mid, `${locale} 중간`).not.toEqual(e2.early);
      expect(e2.mid, `${locale} 중간`).not.toEqual(e2.late);
    }
  });

  it("E2·E3 의 사전 문장과 축 글과 축 이름에 현재 국면 낱말과 숫자가 없다", () => {
    const found: string[] = [];
    for (const locale of LOCALES) {
      const book = copyBook(locale);
      const texts: [string, string][] = [];
      for (const [band, lines] of Object.entries(E2_E3_TRAIT_SENTENCES[locale].e2)) lines.forEach((t, i) => texts.push([`E2 ${band} ${i}`, t]));
      for (const [sign, lines] of Object.entries(E2_E3_TRAIT_SENTENCES[locale].e3)) lines.forEach((t, i) => texts.push([`E3 ${sign} ${i}`, t]));
      for (const id of ["E2", "E3"] as const) {
        texts.push([`${id} about`, book[id].about], [`${id} splitTitle`, book[id].splitTitle], [`${id} split`, book[id].split]);
        const names = axisNames(id, locale);
        texts.push([`${id} label`, names.label], [`${id} negative 이름`, names.negative], [`${id} positive 이름`, names.positive]);
      }
      for (const [label, text] of texts) {
        const words = findCurrentPhaseWords(text, locale);
        if (words.length > 0) found.push(`${locale} ${label}: ${words.join(", ")}`);
        if (/[0-9０-９]/.test(text)) found.push(`${locale} ${label}: 숫자`);
      }
    }
    expect(found).toEqual([]);
  });
});

describe("시기 유형 이름", () => {
  it("유형 이름 키가 유형 키 서른두 개 전부이고 두 언어 이름 예순네 개에 현재 국면 낱말이 없다", () => {
    expect([...TIMING_TYPE_NAME_KEYS].sort()).toEqual([...TYPE_KEYS].sort());
    // 서른두 개 전부를 넣은 근거는 키의 다섯째 칸이 시기 조각이라는 것이다. 그 근거를 따로 확인한다.
    for (const key of TIMING_TYPE_NAME_KEYS) {
      expect(["조기", "만기"], `${key} 의 다섯째 칸`).toContain(key.split("-")[4]);
    }
    const found: string[] = [];
    for (const locale of LOCALES) {
      for (const key of TIMING_TYPE_NAME_KEYS) {
        const words = findCurrentPhaseWords(typeName(key, locale), locale);
        if (words.length > 0) found.push(`${locale} ${key}: ${words.join(", ")}`);
      }
    }
    expect(found).toEqual([]);
  });

  it("유형 설명과 장면에서 낱말이 걸리는 곳은 강물 이야기의 영어 설명 하나뿐이다", () => {
    const found: string[] = [];
    for (const locale of LOCALES) {
      for (const [key, entry] of Object.entries(typeNames(locale))) {
        for (const field of ["blurb", "scene"] as const) {
          const words = findCurrentPhaseWords(entry[field], locale);
          if (words.length > 0) found.push(`${locale} ${key} ${field}: ${words.join(", ")}`);
        }
      }
    }
    expect(found).toEqual(["en 발산-축적-만전-확장-조기 blurb: current"]);
  });

  it("유형 이름 앞말이 두 언어 판 모두 있고 현재 국면 낱말이 없으며 앞말을 붙인 이름에도 없다", () => {
    const found: string[] = [];
    for (const locale of LOCALES) {
      const prefixes = TYPE_NAME_PREFIXES[locale];
      expect(prefixes.length, `${locale} 앞말 수`).toBeGreaterThan(0);
      prefixes.forEach((text, i) => {
        const words = findCurrentPhaseWords(text, locale);
        if (words.length > 0) found.push(`${locale} 앞말 ${i}: ${words.join(", ")}`);
      });
      // 앞말을 고르는 식이 모든 앞말에 닿게 갈림 수를 최소값부터 앞말 수만큼 돈다.
      for (const key of TYPE_KEYS) {
        for (let n = TYPE_NAME_PREFIX_MIN_SPLITS; n < TYPE_NAME_PREFIX_MIN_SPLITS + prefixes.length; n += 1) {
          const words = findCurrentPhaseWords(shownTypeName(key, n, locale), locale);
          if (words.length > 0) found.push(`${locale} ${key} 갈림 ${n}: ${words.join(", ")}`);
        }
      }
    }
    expect(found).toEqual([]);
  });
});

describe("화면 유형 이름 앞말", () => {
  it("갈림 수가 기준보다 적으면 앞말 없이 유형 이름 그대로다", () => {
    for (const locale of LOCALES) {
      for (const key of TYPE_KEYS) {
        for (let n = 0; n < TYPE_NAME_PREFIX_MIN_SPLITS; n += 1) {
          expect(typeNamePrefix(n, locale), `${locale} 갈림 ${n}`).toBeNull();
          expect(shownTypeName(key, n, locale), `${locale} ${key} 갈림 ${n}`).toBe(typeName(key, locale));
        }
      }
    }
  });

  it("갈림 수가 기준 이상이면 앞말 목록에서 고른 앞말을 유형 이름 앞에 띄어 붙이고 기존 typeNameFor 와 같다", () => {
    for (const locale of LOCALES) {
      for (const key of TYPE_KEYS) {
        for (let n = TYPE_NAME_PREFIX_MIN_SPLITS; n <= 19; n += 1) {
          const prefix = typeNamePrefix(n, locale);
          expect(TYPE_NAME_PREFIXES[locale], `${locale} 갈림 ${n}`).toContain(prefix);
          const shown = shownTypeName(key, n, locale);
          expect(shown, `${locale} ${key} 갈림 ${n}`).toBe(`${prefix} ${typeName(key, locale)}`);
          expect(typeNameFor(key, n, locale).name, `${locale} ${key} 갈림 ${n} typeNameFor`).toBe(shown);
        }
      }
    }
  });

  it("앞말은 갈림 수를 앞말 개수로 나눈 나머지 자리의 것이고 한국어 갈림 5 는 「그때그때 다른」 이다", () => {
    const key = "발산-순환-속전-확장-만기";
    // 구현 상수를 가져오지 않고 언어 묶음의 앞말 순서를 글자로 적는다.
    const KO = ["알쏭달쏭한", "종잡을 수 없는", "그때그때 다른"];
    const EN = ["Double", "Blended", "Layered"];
    expect(shownTypeName(key, 5, "ko")).toBe(`그때그때 다른 ${typeName(key, "ko")}`);
    for (let n = TYPE_NAME_PREFIX_MIN_SPLITS; n <= 19; n += 1) {
      expect(typeNamePrefix(n, "ko"), `ko 갈림 ${n}`).toBe(KO[n % KO.length]);
      expect(typeNamePrefix(n, "en"), `en 갈림 ${n}`).toBe(EN[n % EN.length]);
    }
    expect(shownTypeName(key, 6, "en")).toBe(`Double ${typeName(key, "en")}`);
  });
});
