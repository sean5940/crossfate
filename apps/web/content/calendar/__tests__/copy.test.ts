// @vitest-environment node
/** 달력 글이 여섯 언어에 빠짐없이 있고 다른 언어 글자가 섞이지 않았는지 본다. */
import { describe, expect, it } from "vitest";

import { CALENDAR_2027, calendarCopy } from "..";

const FOREIGN = ["en", "ja", "zh-hant", "th", "vi"] as const;

const HANGUL = /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]/;
const THAI = /[\u0e00-\u0e7f]/;
const KANA = /[\u3040-\u30fa\u30fd-\u30ff]/;
const HAN = /[\u3400-\u9fff]/;
/** 그 언어 글에 나오면 안 되는 글자다. */
const MIXED: Readonly<Record<(typeof FOREIGN)[number], readonly RegExp[]>> = {
  en: [HANGUL, THAI, KANA, HAN, /[\u00c0-\u024f\u1e00-\u1eff]/],
  ja: [HANGUL, THAI],
  "zh-hant": [HANGUL, THAI, KANA],
  th: [HANGUL, KANA, HAN],
  vi: [HANGUL, THAI, KANA, HAN],
};

/** 어느 나라 달력인지 밝히는 말이다. 제목과 휴대폰 달력 이름에 꼭 있어야 한다. */
const KOREA: Readonly<Record<(typeof FOREIGN)[number], RegExp>> = {
  en: /Korea/,
  ja: /韓国/,
  "zh-hant": /韓國/,
  th: /เกาหลี/,
  vi: /Hàn Quốc/,
};

function leaves(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => leaves(child, path === "" ? key : `${path}.${key}`));
}

const slots = (text: string): string[] => [...text.matchAll(/\{(\w+)[^}]*\}/g)].map(([, name]) => name ?? "").sort();

/** 칸이 좁아 이름을 뺀 날은 달력 아래 목록에만 적는다. */
const mayBeEmpty = (path: string): boolean => /^(folkNames|termNames)\.\w+\.short$/.test(path);

const korean = leaves(calendarCopy("ko"));

it("한국어 글은 다른 나라 음력 안내 말고는 비지 않는다", () => {
  expect(korean.filter(([, text]) => text.trim() === "").map(([path]) => path)).toEqual(["lunarNote"]);
});

it("한국어 글에 없는 권유와 짐작이 없다", () => {
  const all = korean.map(([, text]) => text).join("\n");
  for (const word of ["연차", "여행", "항공권", "황금연휴", "꿀팁"]) expect(all, word).not.toContain(word);
});

it("열두 달의 풍속 글이 서로 다르다", () => {
  for (const locale of ["ko", ...FOREIGN] as const) {
    const texts = calendarCopy(locale).customs.map(({ text }) => text);
    expect(texts, locale).toHaveLength(12);
    expect(new Set(texts).size, locale).toBe(12);
  }
});

describe.each(FOREIGN)("%s", (locale) => {
  const copy = leaves(calendarCopy(locale));

  it("글의 자리와 채울 칸이 한국어와 같고 빈 글이 없다", () => {
    expect(copy.map(([path]) => path)).toEqual(korean.map(([path]) => path));
    const known = new Map(korean);
    expect(copy.filter(([path, text]) => slots(text).join() !== slots(known.get(path) ?? "").join())).toEqual([]);
    expect(copy.filter(([path, text]) => text.trim() === "" && !mayBeEmpty(path))).toEqual([]);
  });

  it("다른 언어 글자가 섞이지 않는다", () => {
    expect(copy.filter(([, text]) => MIXED[locale].some((letters) => letters.test(text)))).toEqual([]);
  });

  it("한국 달력이라고 밝힌다", () => {
    const { seo, heading, holidays, phone, print } = calendarCopy(locale);
    for (const text of [seo.title, heading, holidays.title, phone.sets.holidays.name, print.subtitle]) expect(text).toMatch(KOREA[locale]);
  });

  it("공휴일과 절기 이름이 서로 다르다", () => {
    const { termNames, folkNames, holidayNames } = calendarCopy(locale);
    for (const names of [termNames, folkNames]) {
      const all = Object.values(names).map(({ name }) => name);
      expect(new Set(all).size).toBe(all.length);
    }
    expect(CALENDAR_2027.holidays.every(({ key }) => holidayNames[key].name.length > 0)).toBe(true);
  });
});
