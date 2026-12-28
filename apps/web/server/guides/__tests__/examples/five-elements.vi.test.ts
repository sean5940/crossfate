/** 베트남어 오행 글의 표를 엔진과 베트남어 화면의 이름에서 다시 얻어 견준다. 사람을 센 비율은 한국어 시험이 센다. */
import { BRANCHES, computeSajuBirth, STEMS, type Element } from "@crossfate/engines";
import { describe, expect, it } from "vitest";

import { dateToolScreenCopy } from "@/content/date-tools";
import { getGuideArticles } from "@/server/guides/guide-source";

import { branchElement, stemElement } from "../../../../../../packages/engines/src/saju/ganzhi";

const NAMES = dateToolScreenCopy("vi").names;
const ELEMENTS: readonly Element[] = ["목", "화", "토", "금", "수"];
const body = getGuideArticles().find(({ lang, slug }) => lang === "vi" && slug === "five-elements")?.body ?? [];
const tables = body.flatMap((block) => (block.kind === "table" ? [block.rows] : []));

describe("베트남어 오행 글의 표", () => {
  it("글자마다 붙은 오행이 엔진과 같다", () => {
    const sorted = (cell: string | undefined) => (cell ?? "").split(", ").toSorted();
    expect(tables[0]?.map((row) => [row[0]?.split(" (")[0], sorted(row[1]), sorted(row[2])])).toEqual(
      ELEMENTS.map((e) => [
        NAMES.elements[e],
        STEMS.filter((stem) => stemElement(stem) === e).map((stem) => NAMES.stems[stem]).toSorted(),
        BRANCHES.filter((branch) => branchElement(branch) === e).map((branch) => NAMES.branches[branch]).toSorted(),
      ]),
    );
  });

  it("지어낸 생일의 여덟 글자가 엔진과 같다", () => {
    const { year, month, day, hour } = computeSajuBirth({ date: "1994-11-23", time: "18:10" }).raw;
    const rows = ([["Trụ năm", year], ["Trụ tháng", month], ["Trụ ngày", day], ["Trụ giờ", hour!]] as const).map(([label, { stem, branch }]) => [
      label,
      `${NAMES.stems[stem]} ${NAMES.branches[branch]}`,
      `${NAMES.stems[stem]} là ${NAMES.elements[stemElement(stem)]}`,
      `${NAMES.branches[branch]} là ${NAMES.elements[branchElement(branch)]}`,
    ]);
    expect(tables[1]).toEqual(rows);
  });
});
