// @vitest-environment node
/**
 * 인수 테스트가 함께 쓰는 가짜 리포트(fixtures.ts)가 약속한 모양인지 확인하는 파일이다.
 * 섹션 수는 상품과 subjectId 마다 다르다. 섹션마다 서로 다른 문장이 둘 이상 있다.
 * 문장은 여섯 리포트 전체에서 한 번씩만 나온다.
 * 본문 금지 목록 시험이 이 약속 위에 서므로 먼저 고정해 둔다.
 *
 * 뒤쪽에서는 금지 목록(forbidden.ts)을 본다. 목록에 든 조각이 10자 이상인지, 제목이 빠졌는지,
 * HTML 엔티티나 JSON 이스케이프로 바뀐 문장도 찾아내는지를 확인한다.
 */

import { describe, expect, it } from "vitest";

import { FIXTURE_SUBJECTS, allFixtureReports, fixtureReport } from "./support/fixtures";
import { FORBIDDEN_SENTENCES, buildForbiddenSentences, leakedFragments, splitSentences } from "./support/forbidden";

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

    const distinctCounts = sections.map((section) => new Set(splitSentences(section.body)).size);

    expect(Math.min(...distinctCounts)).toBeGreaterThanOrEqual(2);
  });

  it("env: 문장은 여섯 리포트 전체에서 한 번씩만 나온다", () => {
    const sentences = allFixtureReports().flatMap((report) =>
      report.sections.flatMap((section) => splitSentences(section.body)),
    );

    expect(new Set(sentences).size).toBe(sentences.length);
  });
});

describe("env: 본문 문장 금지 목록", () => {
  it("env: 가짜 리포트 여섯 개로 만든 금지 목록은 비어 있지 않고 모든 조각이 10자 이상이며 개수가 본문 문장 수와 같다", () => {
    const sentenceCount = allFixtureReports().flatMap((report) =>
      report.sections.flatMap((section) => splitSentences(section.body)),
    ).length;

    expect(FORBIDDEN_SENTENCES.length).toBeGreaterThan(0);
    expect(Math.min(...FORBIDDEN_SENTENCES.map((fragment) => fragment.length))).toBeGreaterThanOrEqual(10);
    expect(FORBIDDEN_SENTENCES).toHaveLength(sentenceCount);
  });

  it("env: 문장이 정확히 10자면 금지 목록에 들고 9자면 빠진다", () => {
    const nineChars = `${"가".repeat(8)}.`;
    const tenChars = `${"나".repeat(9)}.`;
    const report = { title: "제목", sections: [{ title: "섹션 제목", body: `${nineChars} ${tenChars}` }] };

    expect(buildForbiddenSentences([report])).toEqual([tenChars]);
  });

  it("env: 섹션 제목과 리포트 제목은 금지 목록에 들지 않고 어떤 조각도 제목의 부분 문자열이 아니다", () => {
    const titles = allFixtureReports().flatMap((report) => [report.title, ...report.sections.map((section) => section.title)]);

    const titlesInList = titles.filter((title) => FORBIDDEN_SENTENCES.includes(title));
    const fragmentsInsideTitles = FORBIDDEN_SENTENCES.filter((fragment) => titles.some((title) => title.includes(fragment)));

    expect({ titlesInList, fragmentsInsideTitles }).toEqual({ titlesInList: [], fragmentsInsideTitles: [] });
  });
});

describe("env: 금지 목록 검색", () => {
  /** 표준 luck-deep 리포트 첫 섹션의 본문이다. 셋째 문장에 `"`·`&`·`'` 가 들어 있다. */
  const firstBody = fixtureReport("luck-deep", FIXTURE_SUBJECTS["luck-deep"][0])?.sections[0]?.body ?? "";
  const [first = "", second = "", third = ""] = splitSentences(firstBody);

  const escapeHtml = (text: string) => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;");
  const foundByRawSearch = (haystack: string) => FORBIDDEN_SENTENCES.filter((fragment) => haystack.includes(fragment));

  it("env: HTML 엔티티로 바뀐 셋째 문장은 원문 검색에서는 안 잡히고 leakedFragments 에서는 잡힌다", () => {
    const html = `<p>${escapeHtml(firstBody)}</p>`;

    expect(foundByRawSearch(html)).toEqual([first, second]);
    expect(leakedFragments(html)).toEqual([first, second, third]);
  });

  it("env: JSON 안에서 따옴표 앞에 역슬래시가 붙은 셋째 문장은 원문 검색에서는 안 잡히고 leakedFragments 에서는 잡힌다", () => {
    const json = JSON.stringify({ body: firstBody });

    expect(foundByRawSearch(json)).toEqual([first, second]);
    expect(leakedFragments(json)).toEqual([first, second, third]);
  });
});
