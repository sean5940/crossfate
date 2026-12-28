/** 베트남어 합 보는 글의 표를 엔진과 베트남어 화면의 이름에서 다시 얻어 견준다. 비율은 한국어 시험이 센다. */
import { BRANCHES, computeSajuBirth, isStemUnion, STEMS, type BirthInput, type Element } from "@crossfate/engines";
import { tiesOf, type ZodiacTie } from "@crossfate/engines/zodiac-match";
import { describe, expect, it } from "vitest";

import { dateToolScreenCopy } from "@/content/date-tools";
import { getGuideArticles } from "@/server/guides/guide-source";

const NAMES = dateToolScreenCopy("vi").names;
const CHI = BRANCHES.map((branch) => NAMES.branches[branch]);
const ELEMENTS: readonly Element[] = ["목", "화", "토", "금", "수"];
const SEOUL = { lat: 37.5665, lon: 126.978, tzOffsetMinutes: 540, place: { country: "KR", city: 1835848, name: "Seoul", tz: "Asia/Seoul" } };
const KHANH: BirthInput = { date: "1990-08-18", time: "11:50", ...SEOUL };
const GIANG: BirthInput = { date: "1994-08-02", time: "19:50", ...SEOUL };

const body = getGuideArticles().find(({ lang, slug }) => lang === "vi" && slug === "compatibility")?.body ?? [];
const tables = body.flatMap((block) => (block.kind === "table" ? [block.rows] : []));

const sajuOf = (input: BirthInput) => computeSajuBirth(input).raw;
type Pillar = ReturnType<typeof sajuOf>["year"];
const nameOf = ({ stem, branch }: Pillar) => `${NAMES.stems[stem]} ${NAMES.branches[branch]}`;
const pairsOf = (tie: ZodiacTie) => CHI.flatMap((a, i) => CHI.slice(i + 1).flatMap((b, j) => (tiesOf(i, i + 1 + j).includes(tie) ? [`${a}–${b}`] : [])));

describe("베트남어 합 보는 글의 셈", () => {
  const [khanh, giang] = [sajuOf(KHANH), sajuOf(GIANG)];

  it("두 사람의 네 기둥과 다섯 기운이 엔진과 같다", () => {
    expect(tables[0]).toEqual([
      ["Trụ năm", nameOf(khanh.year), nameOf(giang.year)],
      ["Trụ tháng", nameOf(khanh.month), nameOf(giang.month)],
      ["Trụ ngày", nameOf(khanh.day), nameOf(giang.day)],
      ["Trụ giờ", nameOf(khanh.hour!), nameOf(giang.hour!)],
    ]);
    expect(tables[2]).toEqual(ELEMENTS.map((e) => [NAMES.elements[e], ...[khanh.elements[e], giang.elements[e], khanh.elements[e] + giang.elements[e]].map(String)]));
  });

  it("글자 짝 표가 엔진과 같다", () => {
    const cells = (tables[1] ?? []).map((row) => row[1] ?? "");
    expect(cells[0]).toBe(STEMS.flatMap((a, i) => STEMS.slice(i + 1).flatMap((b) => (isStemUnion(a, b) ? [`${NAMES.stems[a]}–${NAMES.stems[b]}`] : []))).join(", "));
    expect([cells[1], cells[3], cells[4]]).toEqual((["yukhap", "chung", "wonjin"] as const).map((tie) => pairsOf(tie).join(", ")));
    const trios = (cells[2] ?? "").replace("Hai chữ trong ", "").split(", ").map((trio) => trio.split("–"));
    const inTrios = trios.flatMap((trio) => trio.flatMap((a, i) => trio.slice(i + 1).map((b) => [a, b].toSorted((x, y) => CHI.indexOf(x as never) - CHI.indexOf(y as never)).join("–"))));
    expect(inTrios.toSorted()).toEqual(pairsOf("samhap").toSorted());
  });

  it("시각을 바꾸면 달라지는 일주가 본문과 같다", () => {
    const early = sajuOf({ ...GIANG, time: "00:10" });
    expect(nameOf(early.day)).toBe("Kỷ Mùi");
    expect(tiesOf(BRANCHES.indexOf(khanh.day.branch), BRANCHES.indexOf(early.day.branch))).toContain("samhap");
    const unknown = sajuOf({ date: GIANG.date, lat: SEOUL.lat, lon: SEOUL.lon, tzOffsetMinutes: SEOUL.tzOffsetMinutes, place: SEOUL.place });
    expect([unknown.elements["화"], unknown.elements["토"]]).toEqual([0, 2]);
  });
});
