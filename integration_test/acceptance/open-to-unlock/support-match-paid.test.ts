// @vitest-environment node
/**
 * 인수 테스트가 함께 쓰는 가짜 궁합 유료 항목(match-paid-items.ts)이 약속한 모양인지 확인하는 파일이다.
 * 카드는 강점과 부딪힘이 이 순서로 둘이고 점수는 87이다. 카드 문장과 조언 문장은 모두 10자 이상이고 서로 다르다.
 * 리포트 본문 문장과는 어느 쪽도 상대의 부분 문자열이 아니다. 궁합이 아닌 subjectId 에는 null 이다.
 * 본문 금지 목록 시험이 이 약속 위에 서므로 먼저 고정해 둔다.
 */

import { describe, expect, it } from "vitest";

import type { MatchPaidItems } from "@/server/open-step/match-paid-items-source";

import { FIXTURE_SUBJECTS, MISSING_SUBJECT_ID } from "./support/fixtures";
import { FORBIDDEN_SENTENCES } from "./support/forbidden";
import { allFixtureMatchPaidItems, fixtureMatchPaidItems } from "./support/match-paid-items";

const sentencesOf = (items: MatchPaidItems) => [...items.cards.map((card) => card.text), items.advice];
const allSentences = () => allFixtureMatchPaidItems().flatMap(sentencesOf);

describe("env: 가짜 궁합 유료 항목의 모양", () => {
  it("env: 궁합 유료 항목마다 카드가 강점과 부딪힘 순서로 둘 있다", () => {
    const kinds = allFixtureMatchPaidItems().map((items) => items.cards.map((card) => card.kind));

    expect(kinds).toEqual([
      ["strength", "friction"],
      ["strength", "friction"],
      ["strength", "friction"],
    ]);
  });

  it("env: 궁합 유료 항목의 점수는 세 subjectId 모두 87이다", () => {
    const scores = allFixtureMatchPaidItems().map((items) => items.score);

    expect(scores).toEqual([87, 87, 87]);
  });
});

describe("env: 가짜 궁합 유료 항목의 문장", () => {
  it("env: 카드 문장과 조언 문장은 모두 10자 이상이다", () => {
    const shortest = Math.min(...allSentences().map((sentence) => sentence.length));

    expect(shortest).toBeGreaterThanOrEqual(10);
  });

  it("env: 세 subjectId 의 카드 문장 여섯과 조언 문장 셋은 아홉 개 모두 서로 다르다", () => {
    const sentences = allSentences();

    expect({ count: sentences.length, distinct: new Set(sentences).size }).toEqual({ count: 9, distinct: 9 });
  });

  it("env: 궁합 유료 항목 문장과 리포트 본문 문장은 어느 쪽도 상대의 부분 문자열이 아니다", () => {
    const overlaps = FORBIDDEN_SENTENCES.filter((reportSentence) =>
      allSentences().some((paid) => paid.includes(reportSentence) || reportSentence.includes(paid)),
    );

    expect(overlaps).toEqual([]);
  });
});

describe("env: 가짜 궁합 유료 항목의 대상", () => {
  it("env: luck-deep 의 subjectId 와 없는 subjectId 에는 궁합 유료 항목이 null 이다", () => {
    const results = [fixtureMatchPaidItems(FIXTURE_SUBJECTS["luck-deep"][0]), fixtureMatchPaidItems(MISSING_SUBJECT_ID)];

    expect(results).toEqual([null, null]);
  });

  it("env: 돌려받은 궁합 유료 항목을 고쳐도 다음에 부른 값은 처음 모습 그대로다", () => {
    const subjectId = FIXTURE_SUBJECTS["match-deep"][0];
    const first = fixtureMatchPaidItems(subjectId) as MatchPaidItems;
    const pristine = structuredClone(first);

    first.score = 0;
    first.advice = "바뀐 조언";
    for (const card of first.cards) card.text = "바뀐 카드";
    first.cards.push({ kind: "strength", text: "더한 카드" });

    expect(fixtureMatchPaidItems(subjectId)).toEqual(pristine);
  });
});
