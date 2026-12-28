// @vitest-environment node
/** 번체 「일간이란」 글의 표와 날짜를 타이베이로 다시 얻어 견준다. */
import { computePillars, computeSajuBirth, pillarClock, STEMS } from "@crossfate/engines";
import { computeManseTable } from "@crossfate/engines/date-tools";
import { branchName, sajuElementName, stemName, tenGodName } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { stemElement, stemPolarity } from "../../../../../../packages/engines/src/saju/ganzhi";

import { numbersOf, zhBirth, zhGuide, zhPillar } from "./zh-hant-example";

const guide = zhGuide("day-master");
const SPRING = zhBirth("1993-03-24", "09:40");
const AUTUMN = zhBirth("1993-09-20", "09:40");
const dayOf = (date: string, time?: string) => computePillars(zhBirth(date, time)).day;

describe("zh-hant day-master 의 보기", () => {
  it("지어낸 생일의 네 기둥과 이름 넷이 엔진과 같다", () => {
    const { year, month, day, hour } = computePillars(SPRING);
    let from = 0;
    for (const pillar of [year, month, day, hour]) {
      from = guide.text(2).indexOf(zhPillar(pillar), from);
      expect(from).toBeGreaterThan(-1);
    }
    const rows = guide.rows(5);
    expect(rows.map((row) => row[2]!.replace(/\uff08.*/, ""))).toEqual([stemName(day[0]!, "zh-hant"), branchName(day[1]!, "zh-hant"), zhPillar(day), branchName(year[1]!, "zh-hant")]);
    expect(rows.map((row) => numbersOf(row[3]!)[0])).toEqual([10, 12, 60, 12]);
    expect(pillarClock(SPRING)?.time).toBe("09:46");
    expect(guide.numbers(2)).toEqual([1993, 3, 24, 9, 40, 6, 9, 46]);
  });

  it("같은 일간인 날과 한 해 뒤의 일간이 엔진과 같다", () => {
    const days = Array.from({ length: 31 }, (_, i) => i + 1).filter((d) => dayOf(`1993-03-${String(d).padStart(2, "0")}`)[0] === "갑");
    expect(guide.numbers(7)).toEqual([1993, 3, ...days, 1994, 3, 24, 365, 2, 29]);
    expect(guide.text(7)).toContain(zhPillar(dayOf("1994-03-24")));
  });

  it("열 가지 일간의 오행과 음양이 엔진과 같다", () => {
    const rows = guide.rows(10);
    expect(rows.map((row) => row.slice(0, 2))).toEqual(STEMS.map((stem) => [stemName(stem, "zh-hant"), sajuElementName(stemElement(stem), "zh-hant")]));
    // 음양을 적은 글자는 두 가지이고 하나씩 번갈아 나온다.
    const [yang, yin] = [rows[0]![2], rows[1]![2]];
    expect(yang).not.toBe(yin);
    expect(rows.map((row) => row[2])).toEqual(STEMS.map((stem) => (stemPolarity(stem) === "양" ? yang : yin)));
  });

  it("일간이 같은 두 사람의 표가 엔진과 같다", () => {
    const rows = guide.rows(14);
    [SPRING, AUTUMN].forEach((input, i) => {
      const { raw } = computeSajuBirth(input);
      const { day, month } = computePillars(input);
      const manse = computeManseTable(input);
      if (!manse.ok) throw new Error("만세력 표를 만들지 못했다");
      const cells = rows.map((row) => row[i + 1]!);
      expect([cells[0], cells[1], cells[5]]).toEqual([zhPillar(day), zhPillar(month), tenGodName(manse.month.branchTenGod, "zh-hant")]);
      expect(manse.month.stemTenGod).toBe(manse.month.branchTenGod);
      expect(cells[2]!.at(-1)).toBe(sajuElementName(stemElement(raw.month.stem), "zh-hant"));
      expect([cells[3]!, cells[4]!].flatMap(numbersOf)).toEqual([raw.elements.목, raw.elements.금]);
    });
    const [a, b] = [computePillars(SPRING), computePillars(AUTUMN)];
    expect([a.year, a.day, a.hour]).toEqual([b.year, b.day, b.hour]);
    expect(guide.numbers(13)).toEqual([1993, 9, 20, 9, 40, (Date.parse(AUTUMN.date) - Date.parse(SPRING.date)) / 86_400_000, 60]);
  });

  it("타이베이는 밤 11시 54분부터 이튿날 일간이다", () => {
    expect(pillarClock(zhBirth("1993-03-24", "23:54"))).toMatchObject({ date: "1993-03-25", time: "00:00" });
    expect(["23:53", "23:54", undefined].map((time) => dayOf("1993-03-24", time)[0])).toEqual(["갑", "을", "갑"]);
    expect(guide.numbers(21)).toEqual([1993, 3, 24, 11, 54, 6, 25, 0, 24, 25, 11, 53, 11]);
  });
});
