import { describe, expect, it } from "vitest";

import type { Stem } from "./calendar-math";
import type { FortunePerson } from "./person-source";
import { YEAR_DEEP_SECTION_TITLES, yearDeepSections, yearFortune } from "./year-content";

/** 인수 테스트 픽스처 PAIR_X 의 a 와 같은 사람이다. 1995-03-04 일간 갑이다. */
const PERSON_A: FortunePerson = { birth: { year: 1995, month: 3, day: 4 }, dayMaster: 0 };

function personOf(dayMaster: number): FortunePerson {
  return { ...PERSON_A, dayMaster: dayMaster as Stem };
}

/** 마침표·느낌표·물음표 뒤 공백과 줄바꿈으로 문장을 나눈다. */
function sentencesOf(year: number, person: FortunePerson): Set<string> {
  const bodies = yearDeepSections(person, year).map((section) => section.body);
  return new Set(bodies.flatMap((body) => body.split(/(?<=[.!?])\s+|\n/)).filter((sentence) => sentence !== ""));
}

describe("올해 상세 풀이 세 섹션", () => {
  it("제목이 올해의 큰 흐름과 달마다 흐름과 올해의 조언 순서이고 본문이 모두 차 있다", () => {
    const sections = yearDeepSections(PERSON_A, 2026);

    expect(sections.map((section) => section.title)).toEqual([...YEAR_DEEP_SECTION_TITLES]);
    expect(sections.every((section) => section.body.trim() !== "")).toBe(true);
  });

  it("달마다 흐름 본문이 줄바꿈으로 나눈 열두 줄이고 줄마다 해당 월로 시작한다", () => {
    const lines = (yearDeepSections(PERSON_A, 2026)[1]?.body ?? "").split("\n");

    expect(lines).toHaveLength(12);
    lines.forEach((line, i) => expect(line.startsWith(`${i + 1}월 `)).toBe(true));
  });

  it("올해의 조언은 해당 연도와 '년에는' 으로 시작한다", () => {
    expect(yearDeepSections(PERSON_A, 2027)[2]?.body.startsWith("2027년에는 ")).toBe(true);
  });

  it("같은 입력으로 두 번 부르면 같은 결과가 나온다", () => {
    expect(yearDeepSections(PERSON_A, 2030)).toEqual(yearDeepSections(PERSON_A, 2030));
  });
});

describe("올해 상세 풀이 문장의 해 사이 겹침", () => {
  it("일간 열 개 모두 연속한 두 해의 세 섹션에 같은 문장이 없다", () => {
    for (let dayMaster = 0; dayMaster < 10; dayMaster += 1) {
      const person = personOf(dayMaster);
      for (let year = 2026; year <= 2034; year += 1) {
        const next = sentencesOf(year + 1, person);
        const shared = [...sentencesOf(year, person)].filter((sentence) => next.has(sentence));
        expect(shared, `일간 ${dayMaster} ${year}년과 ${year + 1}년`).toEqual([]);
      }
    }
  });

  it("어느 섹션 문장도 같은 해 올해 운세를 이루는 문장과 같지 않다", () => {
    for (let dayMaster = 0; dayMaster < 10; dayMaster += 1) {
      const person = personOf(dayMaster);
      for (let year = 2026; year <= 2035; year += 1) {
        const deep = sentencesOf(year, person);
        const fortuneSentences = yearFortune(person, year).split(/(?<=[.!?])\s+/);
        expect(fortuneSentences.filter((sentence) => deep.has(sentence))).toEqual([]);
      }
    }
  });
});
