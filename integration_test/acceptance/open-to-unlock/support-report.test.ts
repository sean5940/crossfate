/**
 * 인수 테스트가 함께 쓰는 가짜 리포트(fixtures.ts)가 약속한 모양인지 확인하는 파일이다.
 * 섹션 수는 상품과 subjectId 마다 다르다. 섹션마다 서로 다른 문장이 둘 이상 있다.
 * 문장은 여섯 리포트 전체에서 한 번씩만 나온다.
 * 본문 금지 목록 시험이 이 약속 위에 서므로 먼저 고정해 둔다.
 */

import { describe, expect, it } from "vitest";

import { FIXTURE_SUBJECTS, allFixtureReports, fixtureReport } from "./support/fixtures";

/** 본문을 `.`·`!`·`?` 뒤 공백 기준으로 나눈 문장들이다. */
const sentencesOf = (body: string) => body.split(/(?<=[.!?])\s+/);

describe("env: 가짜 리포트의 섹션 수", () => {
  it("env: 표준 subjectId 의 리포트는 luck-deep 이 섹션 3개 match-deep 이 섹션 4개다", () => {
    const luck = fixtureReport("luck-deep", FIXTURE_SUBJECTS["luck-deep"][0]);
    const match = fixtureReport("match-deep", FIXTURE_SUBJECTS["match-deep"][0]);

    expect({ luck: luck?.sections.length, match: match?.sections.length }).toEqual({ luck: 3, match: 4 });
  });

  it("env: 상품마다 subjectId 셋의 섹션 수는 서로 모두 다르다", () => {
    const countsOf = (product: "luck-deep" | "match-deep") =>
      FIXTURE_SUBJECTS[product].map((subjectId) => fixtureReport(product, subjectId)?.sections.length);

    const luckCounts = countsOf("luck-deep");
    const matchCounts = countsOf("match-deep");

    expect({ luck: new Set(luckCounts).size, match: new Set(matchCounts).size }).toEqual({ luck: 3, match: 3 });
  });
});

describe("env: 가짜 리포트의 문장", () => {
  it("env: 모든 섹션 본문이 서로 다른 문장 둘 이상으로 이뤄진다", () => {
    const sections = allFixtureReports().flatMap((report) => report.sections);

    const distinctCounts = sections.map((section) => new Set(sentencesOf(section.body)).size);

    expect(Math.min(...distinctCounts)).toBeGreaterThanOrEqual(2);
  });

  it("env: 문장은 여섯 리포트 전체에서 한 번씩만 나온다", () => {
    const sentences = allFixtureReports().flatMap((report) =>
      report.sections.flatMap((section) => sentencesOf(section.body)),
    );

    expect(new Set(sentences).size).toBe(sentences.length);
  });
});
