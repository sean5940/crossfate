import { describe, expect, it } from "vitest";

import { calendarYearPillar, groupIndex, tenGodGroup, type Stem } from "./calendar-math";
import type { FortunePerson } from "./person-source";
import { groupSentenceIndex, workTipYearLine, workYearLine } from "./year-content";
import { WORK_TIP_LINES, WORK_YEAR_LINES, YEAR_PLACEHOLDER } from "./year-dictionary";

function personOf(dayMaster: number, month: number): FortunePerson {
  return { birth: { year: 1990, month, day: 10 }, dayMaster: dayMaster as Stem };
}

/** 그해 천간이 그 사람의 일간과 맺는 무리 번호 둘을 이은 값이다. */
function groupPairOf(viewer: FortunePerson, peer: FortunePerson, year: number): string {
  const stem = calendarYearPillar(year).stem;
  return `${groupIndex(tenGodGroup(viewer.dayMaster, stem))}-${groupIndex(tenGodGroup(peer.dayMaster, stem))}`;
}

describe("일 말투 한 줄과 같이 일하는 요령 사전의 모양", () => {
  it("두 사전 모두 정확히 쉰 문장이고 각각 안에 같은 문장이 없다", () => {
    expect(WORK_YEAR_LINES).toHaveLength(50);
    expect(WORK_TIP_LINES).toHaveLength(50);
    expect(new Set(WORK_YEAR_LINES).size).toBe(50);
    expect(new Set(WORK_TIP_LINES).size).toBe(50);
  });

  it("요령 사전과 일 말투 한 줄 사전에 같은 문장이 없다", () => {
    const yearLines = new Set(WORK_YEAR_LINES);

    expect(WORK_TIP_LINES.filter((line) => yearLines.has(line))).toEqual([]);
  });

  it("어느 문장도 해 자리표시자나 'YYYY년:' 머리를 달고 있지 않다", () => {
    const wrong = [...WORK_YEAR_LINES, ...WORK_TIP_LINES].filter(
      (line) => line.includes(YEAR_PLACEHOLDER) || /^\d{4}년:/.test(line),
    );

    expect(wrong).toEqual([]);
  });
});

describe("연속한 두 해의 일 말투 한 줄과 요령", () => {
  it("보는 사람과 동료의 일간이 어떤 열 개 순서쌍이든 그해 무리 조합이 다른 연속한 두 해는 요령과 일 말투 한 줄이 모두 다르다", () => {
    for (let a = 0; a < 10; a += 1) {
      for (let b = 0; b < 10; b += 1) {
        const viewer = personOf(a, 3);
        const peer = personOf(b, 9);
        for (let year = 2026; year <= 2034; year += 1) {
          if (groupPairOf(viewer, peer, year) === groupPairOf(viewer, peer, year + 1)) continue;
          expect(workTipYearLine(viewer, peer, year), `${a}-${b} ${year}년 요령`).not.toBe(workTipYearLine(viewer, peer, year + 1));
          expect(workYearLine(viewer, peer, year), `${a}-${b} ${year}년 한 줄`).not.toBe(workYearLine(viewer, peer, year + 1));
        }
      }
    }
  });

  it("그룹 픽스처의 보는 사람 B 가 동료 A 와 C 를 2027년과 2028년에 볼 때 요령이 달라지는 동료가 한 명 이상 있다", () => {
    const viewer = personOf(1, 3);
    const changed = [personOf(6, 5), personOf(8, 7)].filter(
      (peer) => workTipYearLine(viewer, peer, 2027) !== workTipYearLine(viewer, peer, 2028),
    );

    expect(changed.length).toBeGreaterThan(0);
  });

  it("고른 문장이 항상 각 사전 항목이고 순번이 0~49 안이다", () => {
    for (let a = 0; a < 10; a += 1) {
      for (let year = 2026; year <= 2035; year += 1) {
        const viewer = personOf(a, 3);
        const peer = personOf((a + 3) % 10, 9);
        const index = groupSentenceIndex(viewer, peer, year);
        expect(index >= 0 && index < 50).toBe(true);
        expect(WORK_YEAR_LINES).toContain(workYearLine(viewer, peer, year));
        expect(WORK_TIP_LINES).toContain(workTipYearLine(viewer, peer, year));
      }
    }
  });
});
