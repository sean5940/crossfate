/** 영어 글 「What is saju compatibility?」 의 표를 엔진과 영어 화면의 이름에서 다시 얻어 견준다. 비율은 한국어 시험이 센다. */
import { BRANCHES, computeSajuBirth, isStemUnion, STEMS, type BirthInput, type Element } from "@crossfate/engines";
import { tiesOf, type ZodiacTie } from "@crossfate/engines/zodiac-match";
import { describe, expect, it } from "vitest";

import { dateToolScreenCopy } from "@/content/date-tools";
import zodiacCopy from "@/content/zodiac/en.json";
import { readPair } from "@/lib/pair-match/read";
import { getGuideArticles } from "@/server/guides/guide-source";

const NAMES = dateToolScreenCopy("en").names;
const ANIMALS = (zodiacCopy.signs as readonly { name: string }[]).map(({ name }) => name);
const ELEMENTS: readonly Element[] = ["목", "화", "토", "금", "수"];
const SEOUL = { lat: 37.5665, lon: 126.978, tzOffsetMinutes: 540, place: { country: "KR", city: 1835848, name: "Seoul", tz: "Asia/Seoul" } };
const ROBIN: BirthInput = { date: "1990-08-18", time: "11:50", ...SEOUL };
const JAMIE: BirthInput = { date: "1994-08-02", time: "19:50", ...SEOUL };

const body = getGuideArticles().find(({ lang, slug }) => lang === "en" && slug === "compatibility")?.body ?? [];
const tables = body.flatMap((block) => (block.kind === "table" ? [block.rows] : []));
const text = body.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");

const sajuOf = (input: BirthInput) => computeSajuBirth(input).raw;
type Pillar = ReturnType<typeof sajuOf>["year"];
const nameOf = ({ stem, branch }: Pillar) => `${NAMES.stems[stem]}-${NAMES.branches[branch]}`;

/** 이름 하나가 붙는 동물 짝이다. 삼합은 셋 묶음으로 적혀 있어 따로 견준다. */
const animalPairs = (tie: ZodiacTie) =>
  ANIMALS.flatMap((a, i) => ANIMALS.slice(i + 1).flatMap((b, j) => (tiesOf(i, i + 1 + j).includes(tie) ? [`${a}–${b}`] : [])));

describe("영어 사주 궁합 글의 셈", () => {
  const [robin, jamie] = [sajuOf(ROBIN), sajuOf(JAMIE)];

  it("두 사람의 네 기둥과 다섯 기운이 엔진과 같다", () => {
    expect(tables[0]).toEqual([
      ["Year", nameOf(robin.year), nameOf(jamie.year)],
      ["Month", nameOf(robin.month), nameOf(jamie.month)],
      ["Day", nameOf(robin.day), nameOf(jamie.day)],
      ["Hour", nameOf(robin.hour!), nameOf(jamie.hour!)],
    ]);
    expect(tables[2]).toEqual(ELEMENTS.map((e) => [NAMES.elements[e], ...[robin.elements[e], jamie.elements[e], robin.elements[e] + jamie.elements[e]].map(String)]));
  });

  it("글자 짝 표가 엔진과 같다", () => {
    const rows = tables[1] ?? [];
    expect(rows[0]?.[1]).toBe(STEMS.flatMap((a, i) => STEMS.slice(i + 1).flatMap((b) => (isStemUnion(a, b) ? [`${NAMES.stems[a]}–${NAMES.stems[b]}`] : []))).join(", "));
    expect([rows[1], rows[3], rows[4]].map((row) => row?.[1])).toEqual((["yukhap", "chung", "wonjin"] as const).map((tie) => animalPairs(tie).join(", ")));
    const trios = (rows[2]?.[1] ?? "").replace("Any two of ", "").split(", ").map((trio) => trio.split("–"));
    const inTrios = trios.flatMap((trio) => trio.flatMap((a, i) => trio.slice(i + 1).map((b) => [a, b].toSorted((x, y) => ANIMALS.indexOf(x) - ANIMALS.indexOf(y)).join("–"))));
    expect(inTrios.toSorted()).toEqual(animalPairs("samhap").toSorted());
    expect(text).toContain(BRANCHES.map((branch, i) => `${NAMES.branches[branch]} ${ANIMALS[i]}`).join(", "));
  });

  it("두 사람 사이에 붙는 이름이 본문과 같다", () => {
    const { day, sign, people } = readPair(ROBIN, JAMIE);
    expect(day).toMatchObject({ stemUnion: true, ties: ["wonjin"] });
    expect(sign.ties).toEqual(["samhap"]);
    expect(people.map((person) => ANIMALS[person.sign])).toEqual(["Horse", "Dog"]);
    const early: BirthInput = { ...JAMIE, time: "00:10" };
    expect(nameOf(sajuOf(early).day)).toBe("Gi-mi");
    expect(readPair(ROBIN, early).day).toMatchObject({ stemUnion: false, ties: ["samhap"] });
  });
});
