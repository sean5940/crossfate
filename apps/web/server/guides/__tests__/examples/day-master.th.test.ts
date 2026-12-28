// @vitest-environment node
/** 태국어 ดิถี 글의 표와 방콕의 자정 시각을 엔진과 태국어 이름에서 다시 얻어 견준다. */
import { computePillars, computeSajuBirth, pillarClock, STEMS, type BirthInput } from "@crossfate/engines";
import { computeManseTable } from "@crossfate/engines/date-tools";
import { branchName, sajuElementName, stemName, tenGodName } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { stemElement, stemPolarity } from "../../../../../../packages/engines/src/saju/ganzhi";
import { getGuideArticles } from "@/server/guides/guide-source";

const SEOUL = { place: { country: "KR", city: 1835848, name: "โซล", tz: "Asia/Seoul" }, lat: 37.5665, lon: 126.978 } as const satisfies Partial<BirthInput>;
const BANGKOK = {
  place: { country: "TH", city: 1609350, name: "กรุงเทพมหานคร", tz: "Asia/Bangkok" },
  lat: 13.754,
  lon: 100.501,
  tzOffsetMinutes: 420,
} as const satisfies Partial<BirthInput>;
const SPRING: BirthInput = { date: "1993-03-24", time: "09:40", ...SEOUL };
const AUTUMN: BirthInput = { date: "1993-09-20", time: "09:40", ...SEOUL };

const body = getGuideArticles().find(({ lang, slug }) => lang === "th" && slug === "day-master")?.body ?? [];
const tables = body.flatMap((block) => (block.kind === "table" ? [block.rows] : []));
const text = body.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");
const stem = (name: string | null) => stemName((name ?? "").charAt(0), "th");
const branch = (name: string | null) => branchName((name ?? "").charAt(1), "th");
const pillar = (name: string | null) => stem(name) + branch(name);

describe("태국어 해설 글 day-master 의 보기", () => {
  it("지어낸 생일의 네 기둥이 엔진과 같다", () => {
    const { year, month, day, hour } = computePillars(SPRING);
    expect(text).toContain(`สี่เสาคือปี${pillar(year)} เดือน${pillar(month)} วัน${pillar(day)} ยาม${pillar(hour)}`);
    expect(tables[0]?.map((row) => row[2])).toEqual([stem(day), branch(day), pillar(day), `${branch(year)} (ระกา)`]);
    expect(text).toContain(`วันที่ 24 มีนาคม 2537 เป็นวัน${pillar(computePillars({ date: "1994-03-24" }).day)}`);
  });

  it("열 가지 일간의 오행과 음양이 엔진과 같다", () => {
    const rows = STEMS.map((s) => [stemName(s, "th"), sajuElementName(stemElement(s), "th"), stemPolarity(s) === "양" ? "หยาง" : "หยิน"]);
    expect(tables[1]?.map((row) => row.slice(0, 3))).toEqual(rows);
  });

  it("일간이 같은 두 사람의 표가 엔진과 같다", () => {
    const column = (input: BirthInput) => {
      const { month, day } = computePillars(input);
      const { elements } = computeSajuBirth(input).raw;
      const manse = computeManseTable(input);
      if (!manse.ok) throw new Error("만세력 표를 만들지 못했다");
      const element = sajuElementName(stemElement(month.charAt(0) as (typeof STEMS)[number]), "th");
      return [pillar(day), pillar(month), `${element}สองตัว`, `${elements.목} ตัว`, `${elements.금} ตัว`, tenGodName(manse.month.branchTenGod, "th")];
    };
    const [spring, autumn] = [column(SPRING), column(AUTUMN)];
    expect(tables[2]?.map((row) => row.slice(1))).toEqual(spring.map((cell, i) => [cell, autumn[i]]));
  });

  it("자정 무렵의 일간이 서울과 방콕에서 글과 같다", () => {
    const stemAt = (time: string, place: Partial<BirthInput>) => stem(computePillars({ date: "1993-03-25", time, ...place }).day);
    expect(pillarClock({ date: "1993-03-25", time: "00:20", ...SEOUL })?.time).toBe("23:47");
    expect(["00:20", "00:32", "00:33"].map((time) => stemAt(time, SEOUL))).toEqual(["กะ", "กะ", "อิก"]);
    expect(["00:17", "00:18"].map((time) => stemAt(time, BANGKOK))).toEqual(["กะ", "อิก"]);
    expect(text).toContain("ที่กรุงเทพฯ เราลบราว 18 นาที คืนเดียวกันนี้จึงเป็น “อิก” ตั้งแต่ 0.18 น.");
  });
});
