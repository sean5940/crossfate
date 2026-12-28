import { describe, expect, it } from "vitest";
import { DDI_NAMES, type SamjaeStage } from "@crossfate/engines";

import {
  BASIS_SPLIT_TEXT,
  DDI_BASIS_TEXT,
  DDI_YEAR_READINGS,
  ddiYearReading,
  listNewyearTexts,
  NEWYEAR_DISCLAIMER,
  SAMJAE_STAGE_TEXTS,
  TOJEONG_BASIS_TEXT,
  TOJEONG_READINGS,
  tojeongReading,
} from "../readings";

/** 「설명·설정」 같은 낱말의 일부가 아닌 「설」. 테스트 계획 1절의 규칙이다. */
const SEOL = /설(?![명정계득치문립])/;

/** 글이 그 단계를 부르는 말이다. */
const STAGE_NAMES: readonly [SamjaeStage, string][] = [
  ["deul", "들삼재"],
  ["nul", "눌삼재"],
  ["nal", "날삼재"],
  ["none", "삼재가 아니에요"],
];

// 테스트 계획 TC-newyear-tojeong-ddi-008 의 금지 낱말. 그 시험은 144괘가 모두 모인 뒤에야 통과해 여기서 먼저 건다.
const FORBIDDEN_WORDS = [
  "죽음", "죽을", "죽는", "사망", "횡사", "객사", "사고", "질병", "병에 걸", "중병", "불치",
  "수술", "입원", "병원", "투자", "주식", "코인", "가상화폐", "부동산", "대출", "매수", "매도",
  "로또", "재앙", "저주", "파멸", "파산", "망한다", "큰일 난다", "피를 본", "흉사", "화를 당",
  "반드시", "피할 수 없는",
];

const CONNECTIVE_COMMA = /(다가|는데|지만|면서|어서|아서|니까|고|며|면), /;

describe("신년 고정 글", () => {
  it("토정비결 기준 글이 세 괘와 태세를 밝힌다", () => {
    for (const word of ["상괘", "중괘", "하괘", "태세"]) expect(TOJEONG_BASIS_TEXT).toContain(word);
  });

  it("띠 기준 글과 갈림 글이 입춘과 설을 모두 밝힌다", () => {
    for (const text of [DDI_BASIS_TEXT, BASIS_SPLIT_TEXT]) {
      expect(text).toContain("입춘");
      expect(text).toMatch(SEOL);
    }
  });

  it("참고용 문장이 오락과 참고를 밝힌다", () => {
    for (const word of ["오락", "참고"]) expect(NEWYEAR_DISCLAIMER).toContain(word);
  });

  it("삼재 단계 글마다 그 단계 이름이 든다", () => {
    for (const [stage, name] of STAGE_NAMES) expect(SAMJAE_STAGE_TEXTS[stage]).toContain(name);
  });

  it("2027 띠 글은 지지 순 열둘이고 저마다 띠 이름으로 시작한다", () => {
    const texts = DDI_YEAR_READINGS[2027] ?? [];
    expect(texts).toHaveLength(12);
    expect(new Set(texts).size).toBe(12);
    texts.forEach((text, branch) => {
      // 「말」 처럼 다른 낱말에도 드는 이름이 있어 자리로 확인한다.
      expect(text.startsWith(`${DDI_NAMES[branch]}띠`), `띠 ${branch}`).toBe(true);
      expect(text).toContain("2027");
    });
  });
});

describe("신년 글 조회", () => {
  it("없는 괘 키는 unknown_gua 다", () => {
    // 뒤의 둘은 객체가 물려받는 이름이라 그냥 찾으면 글이 있는 것으로 잘못 읽힌다.
    for (const key of ["999", "", "constructor", "toString"]) {
      expect(tojeongReading(key), key).toEqual({ ok: false, error: "unknown_gua" });
    }
  });

  it("괘 글에 기준 글과 참고용 문장을 붙여 낸다", () => {
    expect(tojeongReading("111")).toEqual({
      ok: true,
      reading: TOJEONG_READINGS["111"],
      basisText: TOJEONG_BASIS_TEXT,
      disclaimer: NEWYEAR_DISCLAIMER,
    });
  });

  it("글이 없는 해와 없는 띠는 no_text_for_year 다", () => {
    for (const [branch, year] of [[0, 2026], [0, 2028], [12, 2027], [-1, 2027]] as const) {
      expect(ddiYearReading(branch, year, "none", false)).toEqual({ ok: false, error: "no_text_for_year" });
    }
  });

  it("갈림일 때만 갈림 글을 내고 띠 글은 그대로다", () => {
    const base = {
      ok: true,
      yearText: DDI_YEAR_READINGS[2027]?.[7],
      samjaeText: SAMJAE_STAGE_TEXTS.nal,
      basisText: DDI_BASIS_TEXT,
      disclaimer: NEWYEAR_DISCLAIMER,
    };
    expect(ddiYearReading(7, 2027, "nal", true)).toEqual({ ...base, splitText: BASIS_SPLIT_TEXT });
    expect(ddiYearReading(7, 2027, "nal", false)).toEqual({ ...base, splitText: null });
  });
});

describe("신년 글 전체의 문체", () => {
  const texts = listNewyearTexts();

  it("목록에 괘 글과 고정 글이 모두 들고 빈 글이 없다", () => {
    const pieces = Object.values(TOJEONG_READINGS).flatMap(({ overview, months }) => [overview, ...months]);
    const fixed = [
      ...(DDI_YEAR_READINGS[2027] ?? []),
      ...Object.values(SAMJAE_STAGE_TEXTS),
      BASIS_SPLIT_TEXT,
      TOJEONG_BASIS_TEXT,
      DDI_BASIS_TEXT,
      NEWYEAR_DISCLAIMER,
    ];
    expect([...texts].sort()).toEqual([...pieces, ...fixed].sort());
    expect(texts.filter((text) => text.trim() === "")).toEqual([]);
  });

  it("144괘가 빠짐없이 있다", () => {
    const keys = [1, 2, 3, 4, 5, 6, 7, 8].flatMap((upper) =>
      [1, 2, 3, 4, 5, 6].flatMap((middle) => [1, 2, 3].map((lower) => `${upper}${middle}${lower}`)),
    );
    expect(keys.filter((key) => TOJEONG_READINGS[key] === undefined)).toEqual([]);
  });

  it("괘 글이 분량과 달 이름 조건을 지킨다", () => {
    const length = (text: string) => [...text.replace(/\s/g, "")].length;
    const problems = Object.entries(TOJEONG_READINGS).flatMap(([key, { overview, months }]) => [
      ...(length(overview) < 150 ? [`${key} 총평 ${length(overview)}자`] : []),
      ...months.flatMap((text, i) => [
        ...(length(text) < 80 ? [`${key} ${i + 1}월 ${length(text)}자`] : []),
        ...(new RegExp(`(?<![0-9])${i + 1}월`).test(text) ? [] : [`${key} ${i + 1}월 이름 없음`]),
      ]),
    ]);
    // 어긋난 괘를 한 줄로 모아 보여 준다.
    expect(problems.join(" / ")).toBe("");
  });

  it("겁주거나 조언하는 낱말이 없다", () => {
    const hits = texts.flatMap((text) =>
      FORBIDDEN_WORDS.filter((word) => text.includes(word)).map((word) => `${word}: ${text}`),
    );
    expect(hits).toEqual([]);
  });

  it("문장이 모두 해요체로 끝난다", () => {
    const sentences = texts.flatMap((text) => text.split(/(?<=[.!?])\s+/));
    expect(sentences.filter((sentence) => !/요[.!?]$/.test(sentence))).toEqual([]);
  });

  it("연결어미 뒤에 쉼표를 찍지 않는다", () => {
    expect(texts.filter((text) => CONNECTIVE_COMMA.test(text))).toEqual([]);
  });

  it("같은 문장을 두 글에 쓰지 않는다", () => {
    const seen = new Set<string>();
    const repeated: string[] = [];
    for (const sentence of texts.flatMap((text) => text.split(/(?<=[.!?])\s+/))) {
      if (seen.has(sentence)) repeated.push(sentence);
      seen.add(sentence);
    }
    expect(repeated).toEqual([]);
  });
});
