/** 언어마다 쓴 글의 규칙이다. 내부 말과 다른 언어 글자가 섞이지 않게 막는다. */
import { describe, expect, it } from "vitest";

import { ZODIAC_LOCALES } from "@/i18n/zodiac-locales";

import { zodiacCopy } from "..";

function leaves(value: unknown): string[] {
  if (typeof value === "string") return [value];
  return typeof value === "object" && value !== null ? Object.values(value).flatMap(leaves) : [];
}

const slots = (value: unknown): string[] => leaves(value).flatMap((text) => [...text.matchAll(/\{(\w+)\}/g)].map(([, name]) => name ?? ""));

const ko = leaves(zodiacCopy("ko"));

const FORBIDDEN = ["체계", "갈림", "교차", "에너지", "기운", "재물", "시너지", "여러분", "당신", "완벽", "최고", "정확한", "정확하게", "불행", "액운", "부적"];

describe("한국어 글", () => {
  it.each(FORBIDDEN)("「%s」 를 쓰지 않는다", (word) => {
    expect(ko.filter((text) => text.includes(word))).toEqual([]);
  });

  it("연결어미 뒤에 쉼표를 찍지 않고 이모지와 한자를 섞지 않는다", () => {
    expect(ko.filter((text) => /[가-힣](고|며|면서|지만|는데|니까|아서|어서),/.test(text))).toEqual([]);
    expect(ko.filter((text) => /\p{Extended_Pictographic}|\p{Script=Han}/u.test(text))).toEqual([]);
  });

  it("어느 띠와 어느 간지를 넣어도 붙는 조사가 같다", () => {
    // 띠 이름 뒤에는 늘 「띠」 가, 간지 뒤에는 늘 「년」 이 온다. 날짜 뒤의 조사는 「일」 받침에 맞는다.
    const { finder } = zodiacCopy("ko");
    expect(leaves(finder).filter((text) => /\{(after|before)\}(?!띠)|\{ganji\}(?!년)|\{year\}(?!년)|\{newYear\}(?! 전)/.test(text))).toEqual([]);
  });
});

describe.each(["en", "ja", "zh-hant", "th"] as const)("%s 글", (locale) => {
  it("띠 열둘과 천간 열이 있고 채울 자리가 한국어와 같다", () => {
    const copy = zodiacCopy(locale);
    expect([copy.signs.length, copy.stems.length, copy.colors.length]).toEqual([12, 10, 5]);
    expect(copy.signs.every(({ native, say }) => native !== undefined && say !== undefined)).toBe(true);
    expect(copy.signs.map(({ native }) => native)).toEqual(zodiacCopy("ko").signs.map(({ name }) => name));
    for (const part of ["finder", "wheel"] as const) expect(new Set(slots(copy[part])), part).toEqual(new Set(slots(zodiacCopy("ko")[part])));
  });

  it("예순 칸의 글이 있고 육십갑자 쪽으로 보내는 글은 없다", () => {
    const { sixty, toGanji } = zodiacCopy(locale);
    expect(slots(sixty)).toEqual(["from", "to"]);
    expect(toGanji).toBeUndefined();
  });

  it("그 언어에 없는 글자가 없다", () => {
    const mixed = { en: /[\u3040-\u30ff\u3400-\u9fff]/, ja: /[\u0e00-\u0e7f]/, "zh-hant": /[\u3040-\u30ff\u0e00-\u0e7f]/, th: /[\u3040-\u30ff\u3400-\u9fff]/ }[locale];
    expect(leaves(zodiacCopy(locale)).filter((text) => mixed.test(text))).toEqual([]);
  });
});

it("제목은 한국어 40자, 영어 60자 안이다", () => {
  expect(zodiacCopy("ko").seo.title.length).toBeLessThanOrEqual(40);
  expect(zodiacCopy("en").seo.title.length).toBeLessThanOrEqual(60);
  expect(new Set(ZODIAC_LOCALES.map((locale) => zodiacCopy(locale).seo.description)).size).toBe(ZODIAC_LOCALES.length);
});
