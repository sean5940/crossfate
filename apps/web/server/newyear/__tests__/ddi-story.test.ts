/** 띠 열두 쪽의 긴 글과 그 곁의 화면 문구를 본다. 글 파일을 더하면 이 시험이 그 언어까지 돈다. */
import fs from "node:fs";
import { describe, expect, it } from "vitest";

import { NEWYEAR_LOCALES, type NewyearLocale } from "@/i18n/newyear-locales";
import { big5Chars } from "@/test-support/big5";

import { ageInTargetYear, DDI_SLUGS, ddiBirthYears, NEWYEAR_TARGET_YEAR, type DdiSlug } from "../constants";
import {
  DDI_STORY_UPDATED,
  DDI_TIES,
  ddiStoryCopy,
  GREETING_KINDS,
  loadDdiStories,
  loadDdiStory,
  solarMonthRange,
  solarMonthText,
  type DdiStory,
} from "../ddi-story";

const FILES = fs
  .readdirSync(new URL("../../../content/newyear/ddi/", import.meta.url))
  .map((name) => name.replace(/\.json$/, "") as NewyearLocale);
const stories = await Promise.all(FILES.map(async (locale) => [locale, (await loadDdiStories(locale))!] as const));
const cells = stories.flatMap(([locale, all]) =>
  DDI_SLUGS.map((slug): [string, DdiSlug, DdiStory] => [`${locale} ${slug}`, slug, all[slug]]),
);

/** 띠 하나의 글을 모두 모은다. */
function sentencesOf({ lead, why, born, months, greetings }: DdiStory): string[] {
  return [...lead, why.title, ...why.sentences, ...[...born, ...months].flatMap(({ sentences }) => sentences), ...Object.values(greetings)];
}

describe("띠 글 파일", () => {
  it("고친 날 표의 언어와 글 파일의 언어가 같고 파일이 실제로 불린다", () => {
    expect(FILES).toContain("ko");
    for (const [locale, all] of stories) {
      expect(NEWYEAR_LOCALES).toContain(locale);
      expect(Object.keys(all).sort(), locale).toEqual([...DDI_SLUGS].sort());
    }
    expect(Object.keys(DDI_STORY_UPDATED).sort()).toEqual([...FILES].sort());
    for (const date of Object.values(DDI_STORY_UPDATED)) expect(date).toMatch(/^202\d-\d\d-\d\d$/);
  });

  it("고친 날 표에 없는 언어는 파일을 부르지 않고 null 이다", async () => {
    for (const locale of NEWYEAR_LOCALES.filter((one) => DDI_STORY_UPDATED[one] === undefined)) {
      expect(await loadDdiStory(locale, "rat"), locale).toBeNull();
    }
  });

  it.each(cells)("%s 는 태어난 해마다 글이 있고 달 넷과 인사 셋이 빠짐없다", (_, slug, story) => {
    expect(story.lead).toHaveLength(2);
    expect(story.why.sentences.length).toBeGreaterThan(2);
    expect(story.born.map(({ year }) => year)).toEqual(ddiBirthYears(DDI_SLUGS.indexOf(slug)));
    expect(story.months).toHaveLength(4);
    const order = story.months.map(({ year, month }) => year * 12 + month);
    expect(order).toEqual([...new Set(order)].sort((a, b) => a - b));
    // 절기로 센 2027년은 2027년 2월부터 2028년 1월까지다.
    for (const at of order) {
      expect(at).toBeGreaterThanOrEqual(NEWYEAR_TARGET_YEAR * 12 + 2);
      expect(at).toBeLessThanOrEqual(NEWYEAR_TARGET_YEAR * 12 + 13);
    }
    expect(Object.keys(story.greetings).sort()).toEqual([...GREETING_KINDS].sort());
    for (const text of sentencesOf(story)) {
      expect(text.trim()).toBe(text);
      expect(text).not.toBe("");
      expect(text).not.toMatch(/\p{Extended_Pictographic}|\{\w+\}/u);
    }
  });
});

const TENS: Readonly<Record<string, number>> = { 서른: 30, 마흔: 40, 쉰: 50, 예순: 60, 칠순: 70, 일흔: 70, 여든: 80 };
const ONES: Readonly<Record<string, number>> = { 하나: 1, 둘: 2, 셋: 3, 넷: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9 };
const NUMBER_WORD = `(${Object.keys(TENS).join("|")})(${Object.keys(ONES).join("|")})?`;

describe("한국어 띠 글", () => {
  const ko = stories.find(([locale]) => locale === "ko")![1];
  const born = DDI_SLUGS.flatMap((slug) => ko[slug].born.map(({ year, sentences }) => ({ year, text: sentences.join(" ") })));

  it("글에 적은 나이가 나이표와 맞는다", () => {
    let checked = 0;
    for (const { year, text } of born) {
      const { full, counted } = ageInTargetYear(year);
      for (const [, kind, tens, ones] of text.matchAll(new RegExp(`(세는나이|만으로)(?:로)? ${NUMBER_WORD}`, "g"))) {
        checked += 1;
        expect(TENS[tens!]! + (ones === undefined ? 0 : ONES[ones]!), `${year} ${kind}`).toBe(kind === "만으로" ? full : counted);
      }
      for (const [, age] of text.matchAll(/만 (\d+)세/g)) expect(Number(age), String(year)).toBe(full);
    }
    expect(checked).toBeGreaterThan(5);
  });

  it("글에 적은 학년이 태어난 해와 맞는다", () => {
    // 2027년에 1학년이 되는 해다.
    const firstGrade: Readonly<Record<string, number>> = { 초등학교: 2020, 중학교: 2014, 고등학교: 2011 };
    let checked = 0;
    for (const { year, text } of born) {
      for (const [, school, grade] of text.matchAll(/(초등학교|중학교|고등학교) (\d)학년/g)) {
        checked += 1;
        expect(year, `${year} ${school} ${grade}학년`).toBe(firstGrade[school!]! - Number(grade) + 1);
      }
      if (text.includes("성년의 날")) expect(year).toBe(2008);
    }
    expect(checked).toBeGreaterThan(7);
  });

  it("띠 이름과 해 뒤의 조사가 받침과 맞는다", () => {
    for (const slug of DDI_SLUGS) {
      for (const text of sentencesOf(ko[slug])) {
        expect(text, slug).not.toMatch(/띠(은|을|과|으로|이에요)(?![가-힣])/);
        expect(text, slug).not.toMatch(/년생(는|를|와|가|예요)(?![가-힣])/);
        expect(text, slug).not.toMatch(/(?<![가-힣])(쥐|소|호랑이|토끼|돼지|원숭이|개)(은|을|과)(?![가-힣])/);
        expect(text, slug).not.toMatch(/(?<![가-힣])(용|뱀|말|양|닭)(는|를|와|가)(?![가-힣])/);
      }
    }
  });
});

it("영어 글에 적은 나이가 나이표와 맞는다", async () => {
  const en = (await loadDdiStories("en"))!;
  let checked = 0;
  for (const slug of DDI_SLUGS) {
    for (const { year, sentences } of en[slug].born) {
      for (const [, age] of sentences.join(" ").matchAll(/\b(?:turn|turns|turning) (\d+)\b/g)) {
        checked += 1;
        expect(Number(age), `${slug} ${year}`).toBe(ageInTargetYear(year).full);
      }
    }
  }
  expect(checked).toBeGreaterThan(30);
});

describe("번체와 태국어 띠 글", () => {
  const bornOf = (locale: NewyearLocale) => {
    const all = stories.find(([one]) => one === locale)![1];
    return DDI_SLUGS.flatMap((slug) => all[slug].born.map(({ year, sentences }) => ({ year, text: sentences.join(" ") })));
  };

  it.each([
    ["zh-hant", /\u6eff(\d+)/g, 9],
    ["th", /ครบ (\d+)/g, 6],
  ] as const)("%s 글에 적은 나이가 나이표와 맞는다", (locale, pattern, atLeast) => {
    let checked = 0;
    for (const { year, text } of bornOf(locale)) {
      // 2027년에 태어난 양띠의 글은 그해 예순이 되는 어른을 함께 부른다.
      const expected = year === NEWYEAR_TARGET_YEAR ? 60 : ageInTargetYear(year).full;
      for (const [, age] of text.matchAll(pattern)) {
        checked += 1;
        expect(Number(age), `${year}`).toBe(expected);
      }
    }
    expect(checked).toBeGreaterThan(atLeast);
  });

  it("태국어 글은 태어난 해를 불기로 적고 번체는 서기로 적는다", () => {
    for (const { year, text } of bornOf("th")) {
      const shown = (text.match(/\d{4}/g) ?? []).map(Number);
      expect(shown, String(year)).toContain(year + 543);
      expect(shown.filter((one) => one !== year + 543 && one !== NEWYEAR_TARGET_YEAR + 543), String(year)).toEqual([]);
    }
    for (const { year, text } of bornOf("zh-hant")) {
      const shown = (text.match(/\d{4}/g) ?? []).map(Number);
      expect(shown, String(year)).toContain(year);
      expect(shown.filter((one) => one !== year && one !== NEWYEAR_TARGET_YEAR), String(year)).toEqual([]);
    }
  });

  it("다른 나라 글자가 섞이지 않는다", () => {
    const textOf = (locale: NewyearLocale) => {
      const all = stories.find(([one]) => one === locale)![1];
      return DDI_SLUGS.flatMap((slug) => sentencesOf(all[slug])).join("");
    };
    const big5 = big5Chars();
    expect((textOf("zh-hant").match(/\p{Script=Han}/gu) ?? []).filter((char) => !big5.has(char))).toEqual([]);
    expect(textOf("zh-hant")).not.toMatch(/[가-힣\u0e00-\u0e7f\u3040-\u30fa]/);
    expect(textOf("th")).not.toMatch(/[가-힣\u3040-\u30ff]|\p{Script=Han}/u);
  });
});

describe("절기로 나눈 달", () => {
  it("첫날과 끝날이 한국천문연구원 절기 날짜와 같다", () => {
    // 2027년 입춘·경칩·청명·입하·망종·소서·입추·백로·한로·입동·대설, 2028년 소한·입춘이다. 손으로 적은 값이다.
    const starts = [
      "2027-02-04", "2027-03-06", "2027-04-05", "2027-05-06", "2027-06-06", "2027-07-07", "2027-08-08",
      "2027-09-08", "2027-10-08", "2027-11-08", "2027-12-07", "2028-01-06", "2028-02-04",
    ];
    for (let i = 0; i < 12; i += 1) {
      const { from, to } = i === 11 ? solarMonthRange(2028, 1) : solarMonthRange(2027, i + 2);
      expect(from.toISOString().slice(0, 10)).toBe(starts[i]);
      expect(new Date(to.getTime() + 86_400_000).toISOString().slice(0, 10)).toBe(starts[i + 1]);
    }
    expect(solarMonthText("ko", 2027, 4)).toBe("4월 5일부터 5월 5일까지");
    expect(solarMonthText("ko", 2028, 1)).toBe("2028년 1월 6일부터 2월 3일까지");
  });
});

/** `.a.b` 꼴 길과 글의 짝이다. */
function leaves(node: unknown, path = ""): [string, string][] {
  if (typeof node === "string") return [[path, node]];
  return Object.entries(node as object).flatMap(([key, value]) => leaves(value, `${path}.${key}`));
}

describe.each(NEWYEAR_LOCALES)("띠 화면 문구 %s", (locale) => {
  it("한국어와 같은 자리에 있고 끼우는 값이 같으며 한글이 섞이지 않는다", () => {
    const own = new Map(leaves(ddiStoryCopy(locale)));
    const ko = leaves(ddiStoryCopy("ko"));
    const slots = (text: string) => [...(text.match(/\{\w+\}/g) ?? [])].sort();
    expect([...own.keys()].sort()).toEqual(ko.map(([path]) => path).sort());
    for (const [path, text] of ko) {
      expect(slots(own.get(path)!), path).toEqual(slots(text));
      expect(own.get(path)!.trim(), path).not.toBe("");
      if (locale !== "ko") expect(own.get(path), path).not.toMatch(/[가-힣]/);
    }
  });
});

it("실로 잇는 사이는 지지 번호로 센 짝과 같다", () => {
  const goat = DDI_SLUGS.indexOf("goat");
  DDI_SLUGS.forEach((slug, branch) => {
    const tie = DDI_TIES[slug];
    if (branch === goat) expect(tie).toBe("self");
    else if (branch % 4 === goat % 4) expect(tie, slug).toBe("trio");
    else if (Math.abs(branch - goat) === 6) expect(tie, slug).toBe("opposite");
    // 두 번호의 합을 12 로 나눈 나머지가 육합은 1, 육해는 7 이다.
    else if ((branch + goat) % 12 === 1) expect(tie, slug).toBe("pair");
    else if ((branch + goat) % 12 === 7) expect(tie, slug).toBe("apart");
    else expect(tie, slug).toBe(slug === "snake" ? "season" : slug === "dog" ? "mend" : "none");
  });
});
