// @vitest-environment node
/**
 * 한국 기능 다섯의 영어·일본어 이름과 소개를 보는 인수 테스트다. TC-local-expressions-007 을 본다.
 */

import { describe, expect, it, vi } from "vitest";

import { featureExpressions } from "@/content/expressions/index";
import { FEATURE_EXPRESSION_KEYS } from "@/content/expressions/types";

import { HANGUL, stringsOf } from "./support/expression-tables";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

/** 언어마다의 소개 길이(코드 포인트), 소개에 들 나라 이름, 토정비결 이름이다. */
const RULES = {
  en: { min: 40, max: 300, country: "Korea", tojeong: "Tojeong" },
  // 나라 이름은 한국, 기능 이름은 토정비결이다.
  ja: { min: 20, max: 150, country: "\u97d3\u56fd", tojeong: "\u571f\u4ead\u79d8\u8a23" },
} as const;

/** 차례로 액년, 육요, 대안과 앞 둘의 로마자다. 일본 풍습 이름이라 한국 기능 이름에 쓰지 않는다. */
const FOREIGN_CUSTOMS = ["\u5384\u5e74", "\u516d\u66dc", "\u5927\u5b89", "yakudoshi", "rokuyo"];

describe("TC-local-expressions-007 한국 기능 소개", () => {
  for (const locale of ["en", "ja"] as const) {
    it(`TC-local-expressions-007 ${locale} 기능 다섯에 이름과 소개가 있고 소개가 한국을 밝히며 남의 풍습 이름과 한글이 없다`, () => {
      const rule = RULES[locale];
      const pack = featureExpressions(locale);
      expect([...FEATURE_EXPRESSION_KEYS], "기능 키").toEqual(["tojeong", "ddi_samjae", "manseryeok", "iljin", "taekil"]);
      expect(Object.keys(pack).sort(), `${locale} 자료의 키`).toEqual([...FEATURE_EXPRESSION_KEYS].sort());

      for (const key of FEATURE_EXPRESSION_KEYS) {
        const name = pack[key].name.value.trim();
        const intro = pack[key].intro.trim();
        expect(name, `${key} 이름`).not.toBe("");
        expect([...intro].length, `${key} 소개 길이`).toBeGreaterThanOrEqual(rule.min);
        expect([...intro].length, `${key} 소개 길이`).toBeLessThanOrEqual(rule.max);
        expect(intro, `${key} 소개의 나라 이름`).toContain(rule.country);
        expect(FOREIGN_CUSTOMS.filter((custom) => name.toLowerCase().includes(custom)), `${key} 이름의 남의 풍습`).toEqual([]);
      }
      expect(pack.tojeong.name.value, "토정비결 이름").toContain(rule.tojeong);
      expect(stringsOf(pack).filter(({ text }) => HANGUL.test(text)), "한글이 남은 칸").toEqual([]);
    });
  }
});
