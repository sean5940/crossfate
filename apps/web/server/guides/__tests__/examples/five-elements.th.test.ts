// @vitest-environment node
/** 태국어 ห้าธาตุ 글의 글자 표와 지어낸 생일을 엔진과 태국어 이름에서 다시 얻어 견준다. */
import { BRANCHES, computeSajuBirth, STEMS, type BirthInput, type Element } from "@crossfate/engines";
import { branchName, sajuElementName, stemName } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { branchElement, stemElement } from "../../../../../../packages/engines/src/saju/ganzhi";
import { getGuideArticles } from "@/server/guides/guide-source";

const ELEMENTS: readonly Element[] = ["목", "화", "토", "금", "수"];
const EXAMPLE: BirthInput = { date: "1994-11-23", time: "18:10", place: { country: "KR", city: 1835848, name: "โซล", tz: "Asia/Seoul" }, lat: 37.5665, lon: 126.978 };

const body = getGuideArticles().find(({ lang, slug }) => lang === "th" && slug === "five-elements")?.body ?? [];
const tables = body.flatMap((block) => (block.kind === "table" ? [block.rows] : []));
const text = body.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");
const element = (e: Element) => sajuElementName(e, "th");

describe("태국어 해설 글 five-elements 의 보기", () => {
  it("글자마다 붙은 오행이 엔진과 같다", () => {
    const rows = ELEMENTS.map((e) => [
      element(e),
      STEMS.filter((s) => stemElement(s) === e).map((s) => stemName(s, "th")).join(" "),
      BRANCHES.filter((b) => branchElement(b) === e).map((b) => branchName(b, "th")).sort((a, b) => a.localeCompare(b, "th")),
    ]);
    const shown = tables[0]?.map(([name, upper, lower = ""]) => [name, upper, lower.split(" ").sort((a, b) => a.localeCompare(b, "th"))]);
    expect(shown).toEqual(rows);
  });

  it("소리가 비슷한 세 글자의 오행이 엔진과 같다", () => {
    expect([stemName("신", "th"), branchName("신", "th"), branchName("진", "th")]).toEqual(["ซิง", "ซิม", "ซิ้ง"]);
    expect([stemElement("신"), branchElement("신"), branchElement("진")].map(element)).toEqual(["ทอง", "ทอง", "ดิน"]);
    expect(text).toContain("ซิงเป็นตัวบน ธาตุทอง ซิมเป็นตัวล่าง ธาตุทองเหมือนกัน");
  });

  it("지어낸 생일의 여덟 글자가 표와 같다", () => {
    const { year, month, day, hour } = computeSajuBirth(EXAMPLE).raw;
    const rows = [year, month, day, hour!].map(({ stem, branch }) => {
      const [upper, lower] = [stemName(stem, "th"), branchName(branch, "th")];
      return [`${upper}${lower}`, `${upper} = ${element(stemElement(stem))}`, `${lower} = ${element(branchElement(branch))}`];
    });
    expect(tables[1]?.map((row) => row.slice(1))).toEqual(rows);
  });
});
