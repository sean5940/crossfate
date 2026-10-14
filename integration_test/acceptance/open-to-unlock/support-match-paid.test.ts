// @vitest-environment node
/**
 * 인수 테스트가 함께 쓰는 가짜 궁합 유료 항목(match-paid-items.ts)이 약속한 모양인지 확인하는 파일이다.
 * 카드는 강점과 부딪힘이 이 순서로 둘이고 점수는 87이다. 카드 문장과 조언 문장은 모두 10자 이상이고 서로 다르다.
 * 리포트 본문 문장과는 어느 쪽도 상대의 부분 문자열이 아니다. 궁합이 아닌 subjectId 에는 null 이다.
 * 본문 금지 목록 시험이 이 픽스처를 쓰므로 약속한 모양을 먼저 확인한다.
 *
 * 뒤쪽에는 금지 목록 도우미(match-paid-forbidden.ts)를 확인하는 시험이 있다.
 * 이름표는 스텁이 아니라 견본을 시험이 직접 넘긴다. 스텁은 빈 이름표를 돌려주고 구현 task 가 채우면 값이 바뀌기 때문이다.
 */

import { describe, expect, it } from "vitest";

import type { MatchPaidItemsLabels } from "@/components/open-step/messages";
import type { MatchPaidItems } from "@/server/open-step/match-paid-items-source";
import type { ReportContent } from "@/server/open-step/report-content-source";

import { FIXTURE_SUBJECTS, MISSING_SUBJECT_ID, allFixtureReports } from "./support/fixtures";
import { FORBIDDEN_SENTENCES } from "./support/forbidden";
import { allFixtureMatchPaidItems, fixtureMatchPaidItems } from "./support/match-paid-items";
import { buildForbiddenPaidItems, labelProbes, scoreText, titleCollisions } from "./support/match-paid-forbidden";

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

const SAMPLE_LABELS: MatchPaidItemsLabels = {
  score: "궁합 점수 {score}점",
  strength: "잘 맞는 부분",
  friction: "부딪히는 부분",
  adviceHeading: "오래 가려면",
};

describe("env: 궁합 유료 항목 금지 목록", () => {
  it("env: 금지 목록은 카드 문장 여섯과 조언 문장 셋과 궁합 점수 87점 하나로 이루어진다", () => {
    const forbidden = buildForbiddenPaidItems(allFixtureMatchPaidItems(), SAMPLE_LABELS);

    expect([...forbidden].sort()).toEqual([...allSentences(), "궁합 점수 87점"].sort());
  });

  it("env: 궁합 점수 87점은 9자라도 금지 목록에 든다", () => {
    const score = "궁합 점수 87점";
    const forbidden = buildForbiddenPaidItems(allFixtureMatchPaidItems(), SAMPLE_LABELS);

    expect({ length: score.length, listed: forbidden.includes(score) }).toEqual({ length: 9, listed: true });
  });

  it("env: 궁합 유료 항목 배열이 비어 있으면 금지 목록을 만들 때 던진다", () => {
    expect(() => buildForbiddenPaidItems([], SAMPLE_LABELS)).toThrow("항목 배열이 비었다");
  });
});

describe("env: 점수 틀과 이름표 조각", () => {
  it("env: 점수 틀이 비었거나 {score} 가 없으면 점수 문자열을 만들 때 던진다", () => {
    expect(() => scoreText("", 87)).toThrow("{score}");
    expect(() => scoreText("궁합 점수 점", 87)).toThrow("{score}");
  });

  it("env: 이름표 조각 넷은 강점·부딪힘·조언 머리말 순서이고 마지막은 공백을 뗀 점수 앞 글자 궁합 점수다", () => {
    expect(labelProbes(SAMPLE_LABELS)).toEqual(["잘 맞는 부분", "부딪히는 부분", "오래 가려면", "궁합 점수"]);
  });

  it("env: 이름표 네 칸 가운데 하나라도 비면 이름표 조각을 만들 때 던진다", () => {
    const blanked: MatchPaidItemsLabels[] = [
      { ...SAMPLE_LABELS, strength: "" },
      { ...SAMPLE_LABELS, friction: "" },
      { ...SAMPLE_LABELS, adviceHeading: "" },
      { ...SAMPLE_LABELS, score: "" },
      { ...SAMPLE_LABELS, score: "{score}점" },
    ];
    const throws = (run: () => unknown) => {
      try {
        run();
        return false;
      } catch {
        return true;
      }
    };

    const notThrown = blanked.filter((labels) => !throws(() => labelProbes(labels)));

    expect(notThrown).toEqual([]);
  });
});

describe("env: 이름표 조각과 리포트 제목", () => {
  it("env: 견본 이름표 조각은 어느 리포트 제목에도 들어 있지 않다", () => {
    expect(titleCollisions(labelProbes(SAMPLE_LABELS))).toEqual([]);
  });

  it("env: 조각이 리포트 제목이나 섹션 제목에 들면 그 제목이 돌아오고 본문에만 있으면 돌아오지 않는다", () => {
    const first = allFixtureReports()[0] as ReportContent;
    const sectionTitle = (first.sections[0] as { title: string }).title;
    const bodyOnly = "아침 지하철";

    const collided = titleCollisions([first.title, sectionTitle, bodyOnly]);

    expect(collided).toEqual([first.title, sectionTitle]);
  });
});
