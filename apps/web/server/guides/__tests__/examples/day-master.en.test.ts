// @vitest-environment node
/** 영어 해설 글 「What is my day master?」 의 표를 엔진과 영어 화면의 이름에서 다시 얻어 견준다. */
import { computePillars, computeSajuBirth, STEMS, type BirthInput } from "@crossfate/engines";
import { computeManseTable } from "@crossfate/engines/date-tools";
import { stemName } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { stemElement, stemPolarity } from "../../../../../../packages/engines/src/saju/ganzhi";
import { dateToolScreenCopy } from "@/content/date-tools";
import { getGuideArticles } from "@/server/guides/guide-source";

const NAMES = dateToolScreenCopy("en").names;
const SEOUL = {
  time: "09:40",
  place: { country: "KR", city: 1835848, name: "Seoul", tz: "Asia/Seoul" },
  lat: 37.5665,
  lon: 126.978,
} as const satisfies Partial<BirthInput>;
const SPRING: BirthInput = { date: "1993-03-24", ...SEOUL };
const AUTUMN: BirthInput = { date: "1993-09-20", ...SEOUL };

const body = getGuideArticles().find((a) => a.lang === "en" && a.slug === "day-master")?.body ?? [];
const tables = body.flatMap((block) => (block.kind === "table" ? [block.rows] : []));
const text = body.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");

const roman = (pillar: string | null) => {
  if (pillar === null) throw new Error("기둥이 없다");
  const [stem, branch] = pillar as unknown as [keyof typeof NAMES.stems, keyof typeof NAMES.branches];
  return `${NAMES.stems[stem]}-${NAMES.branches[branch]}`;
};

describe("영어 해설 글 day-master 의 보기", () => {
  it("지어낸 생일의 네 기둥이 엔진과 같다", () => {
    const { year, month, day, hour } = computePillars(SPRING);
    expect(text).toContain(`a ${roman(year)} year, an ${roman(month)} month, a ${roman(day)} day and a ${roman(hour)} hour`);
    expect(tables[0]?.map((row) => row[2])).toEqual([...roman(day).split("-"), roman(day), `${roman(year).split("-")[1]} (Rooster)`]);
    expect(text).toContain(`March 24, 1994 is a ${roman(computePillars({ date: "1994-03-24" }).day)} day`);
  });

  it("열 가지 일간의 두 이름과 오행과 음양이 화면과 같다", () => {
    expect(tables[1]?.map((row) => row.slice(0, 3))).toEqual(
      STEMS.map((stem) => [`${NAMES.stems[stem]} (${stemName(stem, "en")})`, NAMES.elements[stemElement(stem)], stemPolarity(stem) === "양" ? "Yang" : "Yin"]),
    );
  });

  it("일간이 같은 두 사람의 표가 엔진과 같다", () => {
    const column = (input: BirthInput): string[] => {
      const { raw } = computeSajuBirth(input);
      const manse = computeManseTable(input);
      if (!manse.ok) throw new Error("만세력 표를 만들지 못했다");
      const { day, month } = computePillars(input);
      return [roman(day), roman(month), `2 ${NAMES.elements[stemElement(raw.month.stem)]}`, `${raw.elements.목}`, `${raw.elements.금}`, NAMES.tenGods[manse.month.branchTenGod]];
    };
    expect(tables[2]?.map((row) => row[1])).toEqual(column(SPRING));
    expect(tables[2]?.map((row) => row[2])).toEqual(column(AUTUMN));
  });
});
