// @vitest-environment node
/**
 * 영어·일본어 뽑기 자료가 한국어 자료의 키를 모두 덮고 문구 기준을 지키는지 보는 인수 테스트다.
 * TC-local-expressions-005 를 본다.
 */

import { describe, expect, it, vi } from "vitest";

import {
  EXPRESSION_FORBIDDEN_TERMS_EN,
  EXPRESSION_FORBIDDEN_TERMS_JA,
  expressionPackViolations,
} from "@/content/expressions/check";
import { omikujiExpressions } from "@/content/expressions/index";
import { OMIKUJI_FORTUNE_ITEMS_V2 } from "@/content/omikuji/slips-v2.ko";
import { OMIKUJI_FORTUNE_ITEMS, OMIKUJI_SLIP_GRADES } from "@/content/omikuji/slips.ko";

import { FORBIDDEN, HANGUL, JA_GRADE_NAMES, forbiddenHits, stringsOf } from "./support/expression-tables";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

const LOCALES = ["en", "ja"] as const;
/** 영어 화면은 문구 2판의 열 항목을 쓰고 화면이 없는 일본어 자료는 1판 여덟 항목이다. */
const ITEMS_BY_LOCALE: Readonly<Record<(typeof LOCALES)[number], readonly string[]>> = { en: OMIKUJI_FORTUNE_ITEMS_V2, ja: OMIKUJI_FORTUNE_ITEMS };
const MISFORTUNE_GRADES = ["shokyo", "kyo", "daikyo"] as const;
const FORBIDDEN_CONSTANTS = { en: EXPRESSION_FORBIDDEN_TERMS_EN, ja: EXPRESSION_FORBIDDEN_TERMS_JA };

const filled = (text: string | undefined) => (text ?? "").trim() !== "";

describe("TC-local-expressions-005 영어·일본어 뽑기 자료", () => {
  for (const locale of LOCALES) {
    it(`TC-local-expressions-005 ${locale} 자료가 등급·항목 키를 모두 덮고 칸마다 줄 셋과 등급마다 세 줄 시 셋이 있다`, () => {
      const pack = omikujiExpressions(locale);
      const items: Readonly<Record<string, { name: { value: string } } | undefined>> = pack.items;
      const ITEMS = ITEMS_BY_LOCALE[locale];
      expect(OMIKUJI_SLIP_GRADES, "한국어 등급 수").toHaveLength(10);
      expect(ITEMS, "항목 수").toHaveLength(locale === "en" ? 10 : 8);

      for (const [label, keys] of [["grades", pack.grades], ["lines", pack.lines], ["poems", pack.poems]] as const) {
        expect(Object.keys(keys).sort(), `${label} 등급 키`).toEqual([...OMIKUJI_SLIP_GRADES].sort());
      }
      expect(Object.keys(pack.items).sort(), "항목 키").toEqual([...ITEMS].sort());

      const missing: string[] = [];
      for (const item of ITEMS) if (!filled(items[item]?.name.value)) missing.push(`items.${item}.name`);
      for (const grade of OMIKUJI_SLIP_GRADES) {
        const { name, description } = pack.grades[grade];
        if (!filled(name.value)) missing.push(`grades.${grade}.name`);
        if (!filled(description)) missing.push(`grades.${grade}.description`);
        if (locale === "en" && !/[.!?]/.test(description)) missing.push(`grades.${grade}.description 문장 끝`);
        expect(Object.keys(pack.lines[grade]).sort(), `lines.${grade} 항목 키`).toEqual([...ITEMS].sort());
        for (const item of ITEMS) {
          const lines = (pack.lines[grade] as Readonly<Record<string, readonly string[]>>)[item] ?? [];
          if (lines.length < 3 || !lines.every(filled)) missing.push(`lines.${grade}.${item}`);
        }
        const poems = pack.poems[grade];
        if (poems.length < 3) missing.push(`poems.${grade} 편 수`);
        for (const poem of poems) {
          if (poem.lines.length !== 3 || !poem.lines.every(filled)) missing.push(`poems.${grade}.${poem.no}`);
        }
      }
      expect(missing, "빈 칸이나 모자란 칸").toEqual([]);
    });
  }

  it("TC-local-expressions-005 일본어 등급 이름 열 개가 등급 표와 같다", () => {
    const { grades } = omikujiExpressions("ja");
    expect(Object.fromEntries(OMIKUJI_SLIP_GRADES.map((grade) => [grade, grades[grade].name.value]))).toEqual(JA_GRADE_NAMES);
  });

  for (const locale of LOCALES) {
    it(`TC-local-expressions-005 ${locale} 자료에 한글과 금지 표현이 없고 앱의 검사 함수도 위반을 찾지 않는다`, () => {
      expect(["오", "ㄱ"].every((text) => HANGUL.test(text)), "한글 정규식이 한글을 찾는다").toBe(true);
      expect(["お", "\u5409", "a"].some((text) => HANGUL.test(text)), "한글 정규식이 다른 글자를 찾지 않는다").toBe(false);
      expect(forbiddenHits(FORBIDDEN.en.misfortune, "Beware of disaster."), "영어 금지 표현 대조").toBeGreaterThan(0);
      expect(forbiddenHits(FORBIDDEN.ja.misfortune, "\u4eca\u3059\u3050\u5384\u6255\u3044\u3092"), "일본어 금지 표현 대조").toBeGreaterThan(0);
      for (const table of Object.values(FORBIDDEN.en)) {
        expect(forbiddenHits(table, "Take a short walk and rest."), "영어 허용 문장").toBe(0);
        expect(forbiddenHits(table, "Keep a light diet."), "diet 는 die 가 아니다").toBe(0);
      }
      for (const table of Object.values(FORBIDDEN.ja)) {
        expect(forbiddenHits(table, "\u3088\u304f\u4f11\u307f\u307e\u3057\u3087\u3046"), "일본어 허용 문장").toBe(0);
      }

      const pack = omikujiExpressions(locale);
      const all = stringsOf(pack);
      expect(all.filter(({ text }) => filled(text)).length, "글이 든 칸 수").toBeGreaterThan(0);
      expect(all.filter(({ text }) => HANGUL.test(text)), "한글이 남은 칸").toEqual([]);

      const misfortune = MISFORTUNE_GRADES.flatMap((grade) =>
        stringsOf({ description: pack.grades[grade].description, lines: pack.lines[grade], poems: pack.poems[grade] }, grade),
      );
      const health = OMIKUJI_SLIP_GRADES.flatMap((grade) => stringsOf(pack.lines[grade].health, `${grade}.health`));
      expect(misfortune.length, "흉 등급의 글 수").toBeGreaterThan(0);
      expect(health.length, "건강 항목의 글 수").toBeGreaterThan(0);
      expect(misfortune.filter(({ text }) => forbiddenHits(FORBIDDEN[locale].misfortune, text) > 0), "흉 문구의 금지 표현").toEqual([]);
      expect(health.filter(({ text }) => forbiddenHits(FORBIDDEN[locale].health, text) > 0), "건강 문구의 금지 표현").toEqual([]);

      expect(expressionPackViolations(locale), "검사 함수가 찾은 위반").toEqual([]);
      const terms = [...FORBIDDEN[locale].misfortune.terms, ...FORBIDDEN[locale].health.terms];
      const constant = FORBIDDEN_CONSTANTS[locale].map((term) => term.toLowerCase());
      expect(terms.filter((term) => !constant.includes(term)), "상수에 빠진 낱말").toEqual([]);
    });
  }
});
