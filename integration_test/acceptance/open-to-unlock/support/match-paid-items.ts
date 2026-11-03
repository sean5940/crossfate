/**
 * 인수 테스트가 쓰는 가짜 궁합 유료 항목이다. 문장은 화면 문구가 아니라 시험용이다.
 *
 * match-deep 의 subjectId 셋(`FIXTURE_SUBJECTS["match-deep"]`)에만 값이 있고 그 밖에는 null 이다. luck-deep 의 subjectId 도 null 이다.
 * 점수는 셋 모두 87이고 카드는 강점 하나와 부딪힘 하나가 이 순서로 있다.
 *
 * 카드 둘과 조언 하나, 곧 subjectId 마다 문장 셋은 모두 `[<subjectId>]` 머리표를 달고 어간도 서로 다르다. 아홉 문장이 겹치지 않는다.
 * 리포트 픽스처의 어휘(아침 지하철·저녁 산책)와 화면 이름표 값(잘 맞는 부분·부딪히는 부분·오래 가려면·궁합 점수)은 담지 않는다.
 * 이름표나 리포트 본문이 화면에 나온 것을 궁합 유료 항목이 샌 것으로 잘못 세는 일을 막으려는 것이다.
 *
 * `fixtureMatchPaidItems` 는 부를 때마다 새 사본을 돌려준다. 시험이 값을 고쳐도 다음 호출에는 남지 않는다.
 *
 * vi.mock 은 호이스팅 때문에 지원 모듈에서 대신 걸 수 없다. 이 값을 쓰는 시험 파일이 머리에 아래 줄을 복사한다.
 * 상대 경로는 integration_test/acceptance/open-to-unlock/ 바로 아래 시험 파일 기준이다.
 * 이 대체는 모듈 전체를 팩토리로 바꾸므로 server-only 대체 없이도 선다.
 * 다만 report-content 를 함께 불러오는 시험은 server-only 대체 줄이 따로 필요하다(report-source-mock.ts 머리 주석).
 *
 *   vi.mock("@/server/open-step/match-paid-items-source", async () => (await import("./support/match-paid-items")).matchPaidItemsSourceModule);
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { MatchPaidItems, MatchPaidItemsSource } from "@/server/open-step/match-paid-items-source";

import { FIXTURE_SUBJECTS } from "./fixtures";

const SCORE = 87;

interface Stems {
  strength: string;
  friction: string;
  advice: string;
}

/** `FIXTURE_SUBJECTS["match-deep"]` 와 같은 순서다. */
const STEMS: readonly [Stems, Stems, Stems] = [
  {
    strength: "연락이 늦어져도 먼저 안부를 묻는다.",
    friction: "돈 쓰는 기준이 달라 계산할 때 말이 길어진다.",
    advice: "큰 지출은 사흘 전에 알리고 같이 정한다.",
  },
  {
    strength: "낯선 동네를 걷는 일을 둘 다 좋아한다.",
    friction: "약속 시각을 보는 눈높이가 달라 자주 어긋난다.",
    advice: "약속은 십 분 여유를 두고 잡는다.",
  },
  {
    strength: "싸운 날에도 밥은 같이 먹으며 풀어 나간다.",
    friction: "서운한 일을 바로 말하는 쪽과 미루는 쪽으로 갈린다.",
    advice: "서운한 일은 그날 밤 한 줄이라도 적어 보낸다.",
  },
];

/** 부를 때마다 새 사본을 돌려준다. 궁합 subjectId 가 아니면 null 이다. */
export function fixtureMatchPaidItems(subjectId: string): MatchPaidItems | null {
  const index = FIXTURE_SUBJECTS["match-deep"].indexOf(subjectId);
  if (index === -1) return null;

  const stems = STEMS[index] as Stems;
  const head = `[${subjectId}]`;
  return {
    score: SCORE,
    cards: [
      { kind: "strength", text: `${head} ${stems.strength}` },
      { kind: "friction", text: `${head} ${stems.friction}` },
    ],
    advice: `${head} ${stems.advice}`,
  };
}

/** 셋 모두다. 표준 subjectId 가 먼저이고 나머지는 목록 순서다. */
export function allFixtureMatchPaidItems(): MatchPaidItems[] {
  return FIXTURE_SUBJECTS["match-deep"].map((subjectId) => fixtureMatchPaidItems(subjectId) as MatchPaidItems);
}

export const fixtureMatchPaidItemsSource: MatchPaidItemsSource = {
  items: async (subjectId) => fixtureMatchPaidItems(subjectId),
};

/** `vi.mock` 의 factory 가 돌려줄 모듈 값이다. 실제 모듈의 `getMatchPaidItemsSource` 를 대신한다. */
export const matchPaidItemsSourceModule = {
  getMatchPaidItemsSource: (): MatchPaidItemsSource => fixtureMatchPaidItemsSource,
};
