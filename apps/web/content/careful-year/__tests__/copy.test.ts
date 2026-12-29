/** 다섯 언어 글의 규칙이다. 어느 해를 넣어도 빈자리가 남지 않고 언어마다 같은 열쇠를 가지는지 본다. */
import { describe, expect, it } from "vitest";

import { CAREFUL_YEAR_LOCALES, type CarefulYearLocale } from "@/i18n/careful-year-locales";
import { fillTemplate } from "@/lib/fill-template";
import { carefulYearWords, holdsIn, taiwanSigns } from "@/server/careful-year/words";

import { carefulYearCopy } from "..";

/** 열쇠 길과 글이다. */
function texts(value: unknown, path = ""): [path: string, text: string][] {
  if (typeof value === "string") return [[path, value]];
  return typeof value === "object" && value !== null ? Object.entries(value).flatMap(([key, one]) => texts(one, path === "" ? key : `${path}.${key}`)) : [];
}

const slots = (text: string): string[] => [...text.matchAll(/\{(\w+)\}/g)].map(([, name]) => name ?? "");
const allTexts = (locale: CarefulYearLocale) => texts(carefulYearCopy(locale));

/** 태어난 해를 고를 때나 줄마다 따로 채우는 글이다. 나머지는 그해의 값만으로 다 채워져야 한다. */
const FILLED_LATER = /^(finder|count|result|home\.born|everyone\.(man|woman|both)|years\.yearCell)/;
/** 해에 따라 보이지 않는 글이다. */
function shownIn(locale: CarefulYearLocale, path: string, year: number): boolean {
  const [harm, temple] = [taiwanSigns(year, "harm").length > 0, taiwanSigns(year, "temple").length > 0];
  if (path === "pieces.taiwan.lists.split") return harm && temple;
  if (path === "pieces.taiwan.lists.media") return harm && !temple;
  if (path === "pieces.taiwan.lists.same") return !harm;
  if (path === "pieces.thailand.some") return holdsIn(year, "some");
  const question = /^faq\.items\.(\d+)\./.exec(path)?.[1];
  return question === undefined || holdsIn(year, carefulYearCopy(locale).faq.items[Number(question)]?.when);
}

const YEARS = Array.from({ length: 15 }, (_, index) => 2026 + index);

describe.each(CAREFUL_YEAR_LOCALES)("%s 글", (locale) => {
  it("2026년부터 2040년까지 어느 해를 넣어도 다 채워진다", () => {
    for (const year of YEARS) {
      const words = carefulYearWords(locale, year);
      for (const [path, text] of allTexts(locale)) {
        if (FILLED_LATER.test(path) || !shownIn(locale, path, year)) continue;
        const said = fillTemplate(text, words);
        expect(said, `${year} ${path}`).not.toMatch(/[{}]/);
        for (const slot of slots(text)) expect(String(words[slot]), `${year} ${path} {${slot}}`).not.toBe("");
      }
    }
  });

  it("띠 열둘이 있고 앞뒤 빈칸과 이모지가 없다", () => {
    const { signs, short } = carefulYearCopy(locale);
    expect([new Set(signs).size, new Set(short).size]).toEqual([12, 12]);
    // 이름을 잇는 말은 쉼표 뒤에 빈칸을 품는다.
    const spaced = (path: string, text: string) => path !== "table.taiwan.join" && text.trim() !== text;
    expect(allTexts(locale).filter(([path, text]) => text === "" || spaced(path, text) || /\p{Extended_Pictographic}/u.test(text))).toEqual([]);
  });

  it("출처는 언어마다 저마다의 주소이고 https 로 시작한다", () => {
    const urls = carefulYearCopy(locale).sources.items.map(({ url }) => url);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.filter((url) => !url.startsWith("https://"))).toEqual([]);
  });
});

/** 줄 수를 언어마다 달리 두는 자리다. */
const FREE = /^(lead|pieces\.\w+\.text|faq\.items|sources\.items)\./;
/** 일본어는 액년 나이표가 태어난 해를 다 적어 이 둘이 없다. */
const JAPANESE_SKIPS = ["home.title", "home.born"];

it.each(["en", "ja", "zh-hant", "th"] as const)("%s 글의 열쇠가 한국어와 같다", (locale) => {
  const keys = (one: CarefulYearLocale) =>
    allTexts(one)
      .map(([path]) => path)
      .filter((path) => !FREE.test(path));
  const korean = keys("ko").filter((path) => locale !== "ja" || !JAPANESE_SKIPS.includes(path));
  expect(keys(locale).sort()).toEqual(korean.sort());
});

describe("한국어 글", () => {
  const korean = allTexts("ko").map(([, text]) => text);

  it.each(["체계", "갈림", "교차", "에너지", "기운", "재물", "시너지", "여러분", "당신", "완벽", "최고", "정확한", "정확하게", "불행", "액운", "부적"])("「%s」 를 쓰지 않는다", (word) => {
    expect(korean.filter((text) => text.includes(word))).toEqual([]);
  });

  it("연결어미 뒤에 쉼표를 찍지 않고 한자를 섞지 않는다", () => {
    expect(korean.filter((text) => /[가-힣](고|며|면서|지만|는데|니까|아서|어서),/.test(text))).toEqual([]);
    expect(korean.filter((text) => /\p{Script=Han}/u.test(text))).toEqual([]);
  });
});

/** 나쁜 일이 온다고 겁주거나 절과 부적을 권하는 말이다. */
it.each([
  ["en", /curse|misfortune will|bad luck will|amulet|charm|must visit|should visit/i],
  ["ja", /\u7948\u7977\u3092\u53d7\u3051|\u304a\u5b88\u308a|\u4e0d\u5e78/],
  ["zh-hant", /\u5316\u89e3|\u8b77\u8eab\u7b26|\u5012\u6963/],
  ["th", /แก้ชง|เครื่องราง/],
] as const)("%s 글이 겁주거나 액막이를 권하지 않는다", (locale, scary) => {
  expect(allTexts(locale).filter(([path, text]) => !path.startsWith("sources") && scary.test(text))).toEqual([]);
});

it("검색 결과에 보이는 제목이 언어마다 알맞은 길이다", () => {
  const LIMITS: Readonly<Record<CarefulYearLocale, number>> = { ko: 40, en: 60, ja: 32, "zh-hant": 30, th: 60 };
  for (const locale of CAREFUL_YEAR_LOCALES) {
    for (const year of YEARS) expect(fillTemplate(carefulYearCopy(locale).seo.title, carefulYearWords(locale, year)).length, `${locale} ${year}`).toBeLessThanOrEqual(LIMITS[locale]);
  }
});
