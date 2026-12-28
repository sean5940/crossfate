/** 베트남어 일간 글의 표를 엔진과 베트남어 화면의 이름에서 다시 얻어 견준다. */
import { computeSajuBirth, STEMS, type BirthInput } from "@crossfate/engines";
import { describe, expect, it } from "vitest";

import { dateToolScreenCopy } from "@/content/date-tools";
import { getGuideArticles } from "@/server/guides/guide-source";

import { stemElement, stemPolarity } from "../../../../../../packages/engines/src/saju/ganzhi";

const NAMES = dateToolScreenCopy("vi").names;
const SEOUL = { lat: 37.5665, lon: 126.978, tzOffsetMinutes: 540, place: { country: "KR", city: 1835848, name: "Seoul", tz: "Asia/Seoul" } };
const body = getGuideArticles().find(({ lang, slug }) => lang === "vi" && slug === "day-master")?.body ?? [];
const tables = body.flatMap((block) => (block.kind === "table" ? [block.rows] : []));
const text = body.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");

const sajuOf = (date: string, time?: string) => computeSajuBirth({ date, ...(time === undefined ? {} : { time }), ...SEOUL } satisfies BirthInput).raw;
const nameOf = ({ stem, branch }: ReturnType<typeof sajuOf>["year"]) => `${NAMES.stems[stem]} ${NAMES.branches[branch]}`;

describe("베트남어 일간 글의 셈", () => {
  const [spring, autumn] = [sajuOf("1993-03-24", "09:40"), sajuOf("1993-09-20", "09:40")];

  it("보기로 든 네 기둥이 엔진과 같다", () => {
    expect(text).toContain(`năm ${nameOf(spring.year)}, tháng ${nameOf(spring.month)}, ngày ${nameOf(spring.day)}, giờ ${nameOf(spring.hour!)}.`);
    expect(nameOf(sajuOf("1994-03-24").day)).toBe("Kỷ Dậu");
    expect(tables[2]?.slice(0, 2)).toEqual([
      ["Trụ ngày", nameOf(spring.day), nameOf(autumn.day)],
      ["Trụ tháng", nameOf(spring.month), nameOf(autumn.month)],
    ]);
    expect(tables[2]?.slice(3, 5).map((row) => row.slice(1))).toEqual((["목", "금"] as const).map((e) => [spring, autumn].map(({ elements }) => String(elements[e]))));
  });

  it("열 일간의 이름, 오행, 음양이 엔진과 같다", () => {
    expect(tables[1]?.map((row) => [row[0], row[1]?.split(" (")[0], row[2]])).toEqual(
      STEMS.map((stem) => [NAMES.stems[stem], NAMES.elements[stemElement(stem)], stemPolarity(stem) === "양" ? "Dương" : "Âm"]),
    );
  });

  it("자정 무렵의 일간이 본문과 같다", () => {
    expect(["00:20", "00:33", undefined].map((time) => NAMES.stems[sajuOf("1993-03-25", time).day.stem])).toEqual(["Giáp", "Ất", "Ất"]);
  });
});
