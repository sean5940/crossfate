// 옮긴 해설 글의 표에서 숫자가 든 칸이 한국어와 같은지 본다. 나라에 맞춰 다시 센 표는 `examples/<slug>.<언어>.test.ts` 가 엔진으로 견준다.
import { describe, expect, it } from "vitest";

import { guidesOf } from "../guide-routing";
import { getGuideArticles } from "../guide-source";
import { GUIDE_LANGS, type GuideArticle, type GuideBlock, type GuideLang } from "../guide-types";

type Table = Extract<GuideBlock, { kind: "table" }>;

/**
 * 그 나라의 달력이나 도시로 다시 센 표다. 열쇠는 「언어/글」, 값은 그 글에서 몇 번째 표인지(0부터)다.
 * 상승궁의 두 표는 도시가 달라 모든 언어에서 다르다. 태국의 띠 표는 설날이 아니라 중국 설로 셌다.
 */
const RECOUNTED: Readonly<Record<string, readonly number[]>> = {
  "en/rising-sign": [0, 1],
  "en/zodiac-year-cutoff": [0, 1],
  "ja/birth-time-unknown": [1],
  "ja/five-elements": [2],
  "ja/rising-sign": [0, 1],
  "ja/zodiac-year-cutoff": [0, 1],
  "th/rising-sign": [0, 1],
  "th/zodiac-year-cutoff": [0, 1],
  "vi/rising-sign": [0, 1],
  "vi/zodiac-year-cutoff": [0, 1],
  "zh-hant/birth-time-unknown": [1],
  "zh-hant/five-elements": [2],
  "zh-hant/rising-sign": [0, 1],
  "zh-hant/zodiac-year-cutoff": [0, 1],
};

/** 줄의 차례만 바꾼 표다. 값은 그 언어의 줄마다 한국어 표의 몇 번째 줄인지다. 영어는 태양 별자리를 먼저 적었다. */
const REORDERED: Readonly<Record<string, readonly number[]>> = { "en/birth-time-unknown/0": [3, 4, 5, 0, 1, 2, 7, 6] };

const MONTHS: Partial<Record<GuideLang, readonly string[]>> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  th: ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."],
};

/** 칸의 숫자를 작은 것부터 늘어놓는다. 달 이름, 오전·오후, 불기, 천 단위와 소수점의 꼴을 한 가지로 맞춘다. */
function numbersIn(cell: string, lang: GuideLang): number[] {
  let text = cell.normalize("NFKC");
  // 불기의 해는 쉼표가 없는 네 자리다. 「2,434일」 같은 개수와 헷갈리지 않게 쉼표를 떼기 전에 바꾼다.
  if (lang === "th") text = text.replace(/(?<![\d,])2[45]\d\d(?!\d)/g, (year) => String(Number(year) - 543));
  if (lang === "en") text = text.replace(/\bnoon\b/g, "12").replace(/\bmidnight\b/g, "0");
  text = lang === "vi" ? text.replace(/(\d)\.(?=\d{3})/g, "$1").replace(/(\d),(\d)/g, "$1.$2") : text.replace(/(\d),(?=\d{3})/g, "$1");
  MONTHS[lang]?.forEach((name, index) => {
    text = text.replace(lang === "en" ? new RegExp(`\\b${name}[a-z]*`, "g") : name, ` ${index + 1} `);
  });
  const half = /\b(AM|PM)\b/.exec(text)?.[1];
  return (text.replace(/(\d):(\d)/g, "$1 $2").match(/\d+(?:\.\d+)?/g) ?? [])
    .map(Number)
    .map((value) => (half === undefined ? value : (value % 12) + (half === "PM" ? 12 : 0)))
    .toSorted((a, b) => a - b);
}

const tablesOf = (article: GuideArticle): Table[] => article.body.filter((block) => block.kind === "table");
const ko = guidesOf(getGuideArticles(), "ko");

describe.each(GUIDE_LANGS.filter((lang) => lang !== "ko"))("%s 해설 글의 표", (lang) => {
  const articles = guidesOf(getGuideArticles(), lang);

  it.each(ko.map((article) => [article.slug, article] as const))("%s 의 숫자가 한국어 표와 같다", (slug, korean) => {
    const translated = tablesOf(articles.find((article) => article.slug === slug)!);
    const recounted = RECOUNTED[`${lang}/${slug}`] ?? [];
    expect(translated).toHaveLength(tablesOf(korean).length);

    const cells = (tables: readonly Table[], from: GuideLang) =>
      tables.map((table, index) => (recounted.includes(index) ? "다시 센 표" : table.rows.map((row) => row.map((cell) => numbersIn(cell, from)))));
    const expected = cells(tablesOf(korean), "ko").map((rows, index) => {
      const order = REORDERED[`${lang}/${slug}/${index}`];
      return typeof rows === "string" || order === undefined ? rows : order.map((row) => rows[row]!);
    });
    // 한국어가 말로 적은 수는 다른 언어가 숫자로 적을 수 있다. 한국어 칸에 숫자가 없으면 견주지 않는다.
    const actual = cells(translated, lang).map((rows, index) => {
      const same = expected[index]!;
      return typeof rows === "string" || typeof same === "string" ? rows : rows.map((row, r) => row.map((cell, c) => (same[r]![c]!.length === 0 ? [] : cell)));
    });
    expect(actual).toEqual(expected);
  });
});

it("다시 센 표의 이름은 있는 글과 표만 가리킨다", () => {
  for (const [key, indexes] of Object.entries(RECOUNTED)) {
    const [lang, slug] = key.split("/");
    const article = getGuideArticles().find((one) => one.lang === lang && one.slug === slug);
    expect(article, key).toBeDefined();
    expect(Math.max(...indexes), key).toBeLessThan(tablesOf(article!).length);
  }
});
