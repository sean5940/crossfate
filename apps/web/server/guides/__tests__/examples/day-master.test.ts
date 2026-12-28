// @vitest-environment node
/** 해설 글 「사주에서 일간이란」 의 표와 본문 날짜를 엔진에서 다시 얻어 견준다. */
import { computePillars, computeSajuBirth, pillarClock, type BirthInput } from "@crossfate/engines";
import { computeManseTable } from "@crossfate/engines/date-tools";
import { describe, expect, it } from "vitest";

import { branchElement, STEMS, stemElement, stemPolarity } from "../../../../../../packages/engines/src/saju/ganzhi";
import { getGuideArticles } from "@/server/guides/guide-source";

const SEOUL = {
  place: { country: "KR", city: 1835848, name: "서울", tz: "Asia/Seoul" },
  lat: 37.5665,
  lon: 126.978,
} as const satisfies Partial<BirthInput>;
const SPRING: BirthInput = { date: "1993-03-24", time: "09:40", ...SEOUL };
const AUTUMN: BirthInput = { date: "1993-09-20", time: "09:40", ...SEOUL };
const DAY_MS = 86_400_000;

const article = getGuideArticles().find((a) => a.lang === "ko" && a.slug === "day-master");
const body = article?.body ?? [];
const tables = body.flatMap((block) => (block.kind === "table" ? [block] : []));
const text = body.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");

const dayName = (date: string): string => computePillars({ date }).day;
const daysAfter = (days: number): string => dayName(new Date(Date.parse(SPRING.date) + days * DAY_MS).toISOString().slice(0, 10));
/** 천간 차례에서 앞 날짜의 일간부터 뒤 날짜의 일간까지 넘어간 칸 수다. */
const stemSteps = (from: string, to: string): number => {
  const at = (date: string): number => STEMS.findIndex((stem) => stem === dayName(date)[0]);
  return (at(to) - at(from) + 10) % 10;
};

describe("해설 글 day-master 의 보기", () => {
  it("지어낸 생일의 네 기둥이 엔진과 같다", () => {
    const { year, month, day, hour } = computePillars(SPRING);
    expect(text).toContain(`네 기둥은 ${year}년, ${month}월, ${day}일, ${hour}시예요.`);
    expect(tables[0]?.rows.map((row) => row[2])).toEqual([day[0], day[1], day, `${year[1]}(닭)`]);
    expect(9 * 60 + 40 + Math.round(pillarClock(SPRING)?.correctionMinutes ?? 0)).toBe(9 * 60 + 8);
    expect(text).toContain("일주와 시주는 9시 8분쯤으로 셌어요.");
  });

  it("일간은 10일, 일지는 12일, 일주는 60일 만에 처음 돌아온다", () => {
    const first = (same: (name: string) => boolean): number => {
      let days = 1;
      while (!same(daysAfter(days))) days += 1;
      return days;
    };
    const mine = dayName(SPRING.date);
    const yearBranch = (year: number): string | undefined => computePillars({ date: `${year}-03-24` }).year[1];
    let years = 1;
    while (yearBranch(1993 + years) !== yearBranch(1993)) years += 1;
    expect(tables[0]?.rows.map((row) => row[3])).toEqual([
      `${first((name) => name[0] === mine[0])}일마다`,
      `${first((name) => name[1] === mine[1])}일마다`,
      `${first((name) => name === mine)}일마다`,
      `${years}년마다`,
    ]);
  });

  it("같은 일간인 날과 한 해 뒤의 일간이 엔진과 같다", () => {
    const days = Array.from({ length: 31 }, (_, i) => i + 1).filter((d) => dayName(`1993-03-${String(d).padStart(2, "0")}`)[0] === "갑");
    expect(text).toContain(`1993년 3월에는 ${days.map((d) => `${d}일`).join(", ")}이 일간 ‘갑’인 날`);
    expect(text).toContain(`1994년 3월 24일은 ${dayName("1994-03-24")}일이라`);
    expect(stemSteps("1993-03-24", "1994-03-24")).toBe(5);
    // 1996년 2월 29일을 지난다.
    expect(stemSteps("1995-03-24", "1996-03-24")).toBe(6);
  });

  it("열 가지 일간의 오행과 음양이 엔진과 같다", () => {
    expect(tables[1]?.rows.map((row) => [row[0], row[1]?.[0], row[2]])).toEqual(
      STEMS.map((stem) => [stem, stemElement(stem), stemPolarity(stem)]),
    );
  });

  it("일간이 같은 두 사람의 표가 엔진과 같다", () => {
    const column = (input: BirthInput): string[] => {
      const { raw } = computeSajuBirth(input);
      const manse = computeManseTable(input);
      if (!manse.ok) throw new Error("만세력 표를 만들지 못했다");
      const { stem, branch } = raw.month;
      expect(stemElement(stem)).toBe(branchElement(branch));
      expect(manse.month.stemTenGod).toBe(manse.month.branchTenGod);
      return [
        `${raw.day.stem}${raw.day.branch}`,
        `${stem}${branch}`,
        `${stemElement(stem)} 둘`,
        `${raw.elements.목}개`,
        `${raw.elements.금}개`,
        manse.month.branchTenGod,
      ];
    };
    expect(tables[2]?.rows.map((row) => row[1])).toEqual(column(SPRING));
    expect(tables[2]?.rows.map((row) => row[2])).toEqual(column(AUTUMN));

    const [a, b] = [computePillars(SPRING), computePillars(AUTUMN)];
    expect([a.year, a.day, a.hour]).toEqual([b.year, b.day, b.hour]);
    expect((Date.parse(AUTUMN.date) - Date.parse(SPRING.date)) / DAY_MS).toBe(180);
    expect(text).toContain("앞 사람보다 180일 늦어요.");
  });

  it("서울의 0시 20분은 전날 일간이고 0시 33분부터 그날 일간이다", () => {
    const at = (time?: string): BirthInput => ({ date: "1993-03-25", ...(time === undefined ? {} : { time }), ...SEOUL });
    expect(pillarClock(at("00:20"))).toMatchObject({ date: "1993-03-24", time: "23:47" });
    expect(["00:20", "00:32", "00:33", undefined].map((time) => computePillars(at(time)).day[0])).toEqual(["갑", "갑", "을", "을"]);
    expect(text).toContain("24일 밤 11시 47분으로 계산해요.");
    expect(text).toContain("0시 33분부터 ‘을’이 돼요.");
  });
});
