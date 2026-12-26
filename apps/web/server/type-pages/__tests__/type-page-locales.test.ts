import { TYPE_KEYS } from "@crossfate/axes";
import { typeNames } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { TYPE_PAGE_LOCALES } from "@/content/type-pages/locales";

import { typeFaqItems, typePageDescription, typePageTitle, typeSystemRows, validateTypePageCopy } from "../type-page-content";
import { TYPE_PAGE_PACKS } from "../type-page-packs";
import { formatTypeExampleLine, typeProfile } from "../type-profiles";

/** 잎 글마다 `[경로, 글]` 을 낸다. 언어마다 개수가 다른 센 말 목록은 뺀다. */
function leaves(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (value === null || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([key, child]) => (key === "strongWords" ? [] : leaves(child, `${path}/${key}`)));
}

const translated = TYPE_PAGE_LOCALES.filter((locale) => locale !== "ko");

describe.each(translated)("%s 유형 화면 문구", (locale) => {
  const pack = TYPE_PAGE_PACKS[locale];

  it("한국어와 같은 칸을 모두 채우고 빈 글과 한글이 없다", () => {
    const own = leaves(pack);
    expect(own.map(([path]) => path).sort()).toEqual(leaves(TYPE_PAGE_PACKS.ko).map(([path]) => path).sort());
    // 유형 키는 한글이라 경로는 보지 않고 글만 본다.
    expect(own.filter(([, text]) => text.trim() === "" || /[가-힣]/.test(text))).toEqual([]);
    expect(pack.strongWords.length).toBeGreaterThan(0);
  });

  it("32유형 풀이가 값 이름·질문·센 말 규칙을 지킨다", () => {
    expect(validateTypePageCopy(undefined, undefined, locale)).toEqual([]);
  });

  it("체계 넷·문답 셋·예시 수가 한국어와 같고 틀 자리가 남지 않는다", () => {
    for (const typeKey of TYPE_KEYS) {
      const rows = typeSystemRows(typeKey, locale);
      expect(rows.map((row) => row.valueLabels.length), typeKey).toEqual(typeSystemRows(typeKey).map((row) => row.valueLabels.length));
      expect(typeFaqItems(typeKey, locale), typeKey).toHaveLength(typeFaqItems(typeKey).length);
      const texts = [
        typePageTitle(typeKey, locale),
        typePageDescription(typeKey, locale),
        ...typeProfile(typeKey).examples.map((example) => formatTypeExampleLine(example, locale)),
      ];
      for (const text of texts) expect(text, typeKey).not.toMatch(/[{}가-힣]/);
      expect(texts[0]).toContain(typeNames(locale)[typeKey]?.name);
    }
  });

  it("제목과 설명이 유형마다 다르다", () => {
    expect(new Set(TYPE_KEYS.map((typeKey) => typePageTitle(typeKey, locale))).size).toBe(TYPE_KEYS.length);
    expect(new Set(TYPE_KEYS.map((typeKey) => typePageDescription(typeKey, locale))).size).toBe(TYPE_KEYS.length);
  });
});

describe("생년월일 예시 줄", () => {
  it("언어마다 그 언어의 날짜로 적고 성별이 있을 때만 붙인다", () => {
    expect(formatTypeExampleLine({ date: "1992-02-11", gender: "female" }, "ja")).toBe(
      "1992\u5e742\u670811\u65e5\u751f\u307e\u308c \u5973\u6027",
    );
    expect(formatTypeExampleLine({ date: "1992-02-11", gender: null })).toBe("1992년 2월 11일생");
    // 태국어도 입력 칸과 같은 서기로 적는다.
    expect(formatTypeExampleLine({ date: "1985-01-13", gender: null }, "th")).toContain("13 มกราคม ค.ศ. 1985");
  });
});
