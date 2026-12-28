/** 태국어 궁합 글의 네 기둥과 글자 짝 표를 엔진과 태국어 이름에서 다시 얻어 견준다. */
import { BRANCHES, computeSajuBirth, isStemUnion, STEMS, type BirthInput, type Branch, type Element, type Stem } from "@crossfate/engines";
import { tiesOf, type ZodiacTie } from "@crossfate/engines/zodiac-match";
import { branchName, sajuElementName, stemName } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { getGuideArticles } from "@/server/guides/guide-source";

const ELEMENTS: readonly Element[] = ["목", "화", "토", "금", "수"];
const SEOUL = { lat: 37.5665, lon: 126.978, tzOffsetMinutes: 540, place: { country: "KR", city: 1835848, name: "โซล", tz: "Asia/Seoul" } };
const PO: BirthInput = { date: "1990-08-18", time: "11:50", ...SEOUL };
const OM: BirthInput = { date: "1994-08-02", time: "19:50", ...SEOUL };
const TRIOS: readonly (readonly Branch[])[] = [["신", "자", "진"], ["사", "유", "축"], ["인", "오", "술"], ["해", "묘", "미"]];

const body = getGuideArticles().find(({ lang, slug }) => lang === "th" && slug === "compatibility")?.body ?? [];
const tables = body.flatMap((block) => (block.kind === "table" ? [block.rows] : []));
const text = body.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");

const stem = (s: Stem) => stemName(s, "th");
const branch = (b: Branch) => branchName(b, "th");
const pillar = (p: { stem: Stem; branch: Branch } | null) => (p === null ? "" : stem(p.stem) + branch(p.branch));
const pairs = (tie: ZodiacTie) =>
  BRANCHES.flatMap((a, i) => BRANCHES.slice(i + 1).flatMap((b) => (tiesOf(BRANCHES.indexOf(a), BRANCHES.indexOf(b)).includes(tie) ? [`${branch(a)}–${branch(b)}`] : []))).join(", ");

describe("태국어 궁합 글의 셈", () => {
  const [po, om] = [computeSajuBirth(PO).raw, computeSajuBirth(OM).raw];

  it("두 사람의 네 기둥과 다섯 기운이 표와 같다", () => {
    expect(tables[0]).toEqual([
      ["เสาปี", pillar(po.year), pillar(om.year)],
      ["เสาเดือน", pillar(po.month), pillar(om.month)],
      ["เสาวัน", pillar(po.day), pillar(om.day)],
      ["เสายาม", pillar(po.hour), pillar(om.hour)],
    ]);
    expect(tables[2]).toEqual(ELEMENTS.map((e) => [sajuElementName(e, "th"), ...[po.elements[e], om.elements[e], po.elements[e] + om.elements[e]].map(String)]));
    expect(text).toContain(`เสาวันจึงเปลี่ยนเป็น${pillar(computeSajuBirth({ ...OM, time: "00:10" }).raw.day)}`);
  });

  it("글자 짝 표의 이름이 엔진의 짝과 같다", () => {
    const unions = STEMS.flatMap((a, i) => STEMS.slice(i + 1).flatMap((b) => (isStemUnion(a, b) ? [`${stem(a)}–${stem(b)}`] : []))).join(", ");
    expect(tables[1]?.map((row) => row[1])).toEqual([
      unions,
      pairs("yukhap"),
      `สองตัวในชุดเดียวกัน ${TRIOS.map((trio) => trio.map(branch).join("–")).join(", ")}`,
      pairs("chung"),
      pairs("wonjin"),
    ]);
  });
});
