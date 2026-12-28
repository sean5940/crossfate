// @vitest-environment node
/** 영어 해설 글 「What are the five elements in the Chinese zodiac?」 의 표를 엔진에서 다시 얻어 견준다. 비율은 한국어 시험이 센다. */
import { BRANCHES, computeSajuBirth, STEMS, type BirthInput, type Element } from "@crossfate/engines";
import { yearGanji } from "@crossfate/engines/birth-year";
import { HIDDEN_STEMS } from "@crossfate/engines/date-tools";
import { describe, expect, it } from "vitest";

import { branchElement, stemElement } from "../../../../../../packages/engines/src/saju/ganzhi";
import { dateToolScreenCopy } from "@/content/date-tools";
import { getGuideArticles } from "@/server/guides/guide-source";

const ELEMENTS: readonly Element[] = ["목", "화", "토", "금", "수"];
const NAMES = dateToolScreenCopy("en").names;
const EXAMPLE: BirthInput = {
  date: "1994-11-23",
  time: "18:10",
  place: { country: "KR", city: 1835848, name: "Seoul", tz: "Asia/Seoul" },
  lat: 37.5665,
  lon: 126.978,
};

const article = (lang: "ko" | "en") => getGuideArticles().find((a) => a.lang === lang && a.slug === "five-elements");
const tablesOf = (lang: "ko" | "en") => (article(lang)?.body ?? []).flatMap((block) => (block.kind === "table" ? [block] : []));
const tables = tablesOf("en");
const text = [article("en")?.shortAnswer ?? "", ...(article("en")?.body ?? []).flatMap((b) => (b.kind === "paragraph" ? [b.text] : []))].join("\n");

const yearElement = (year: number): Element => stemElement(STEMS[yearGanji(year).stem]!);

describe("영어 해설 글 five-elements 의 보기", () => {
  it("해의 끝자리와 글자의 오행이 엔진과 같다", () => {
    const years = Array.from({ length: 200 }, (_, index) => 1900 + index);
    const expected = ELEMENTS.map((element) => [
      NAMES.elements[element],
      [...new Set(years.filter((year) => yearElement(year) === element).map((year) => year % 10))].toSorted((a, b) => a - b).join(", "),
      STEMS.filter((stem) => stemElement(stem) === element).map((stem) => NAMES.stems[stem]).join(", "),
      BRANCHES.filter((branch) => branchElement(branch) === element).map((branch) => NAMES.branches[branch]).toSorted().join(", "),
    ]);
    const sortedCell = (cell = "") => cell.split(", ").toSorted().join(", ");
    expect(tables[0]?.rows.map(([element, digit, stems, branches]) => [element, digit, stems, sortedCell(branches)])).toEqual(expected);
  });

  it("보기로 든 세 해의 오행과 동물이 엔진과 같다", () => {
    const ANIMALS = { 4: "Dragon", 6: "Horse", 7: "Goat" } as const satisfies Record<number, string>;
    const nameOf = (year: number) => {
      const { branch } = yearGanji(year);
      return `${NAMES.elements[yearElement(year)]} ${ANIMALS[branch as keyof typeof ANIMALS]}`;
    };
    expect([2024, 2026, 2027].map(nameOf)).toEqual(["Wood Dragon", "Fire Horse", "Fire Goat"]);
    for (const year of [2024, 2026, 2027]) expect(text).toContain(nameOf(year));
  });

  it("지어낸 생일의 여덟 글자가 엔진과 같다", () => {
    const { raw } = computeSajuBirth(EXAMPLE);
    const rows = [raw.year, raw.month, raw.day, raw.hour!].map(({ stem, branch }) => {
      const [top, bottom] = [NAMES.stems[stem], NAMES.branches[branch]];
      return [`${top}-${bottom}`, `${top} is ${NAMES.elements[stemElement(stem)]}`, `${bottom} is ${NAMES.elements[branchElement(branch)]}`];
    });
    expect(tables[1]?.rows.map((row) => row.slice(1))).toEqual(rows);
    expect(NAMES.stems[raw.day.stem]).toBe("Gye");
    expect(Object.values(HIDDEN_STEMS).every((hidden) => hidden.length === 2 || hidden.length === 3)).toBe(true);
    expect(HIDDEN_STEMS.술.map((stem) => NAMES.stems[stem])).toEqual(["Sin", "Jeong", "Mu"]);
  });

  it("가짓수 비율이 한국어 표와 같다", () => {
    expect(tables[2]?.rows.map((row) => row.slice(1))).toEqual(tablesOf("ko")[2]?.rows.map((row) => row.slice(1)));
  });
});
