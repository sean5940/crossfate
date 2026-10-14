/**
 * 열기 전 화면과 응답에 나오면 안 되는 궁합 유료 항목의 금지 목록과 이름표 조각을 만드는 도우미다.
 * 새는지 찾는 일은 forbidden.ts 의 `leakedFragments(haystack, forbidden)` 이 한다. 이 파일에는 그 `forbidden` 인자를 만드는 함수가 있다.
 * 열기 전 HTML 검사는 이렇게 쓴다.
 *
 *   leakedFragments(html, [...buildForbiddenPaidItems(items, labels), ...labelProbes(labels)])
 *
 * 열기 전에는 궁합 이름표(잘 맞는 부분 등)도 화면에 나오면 안 되어서 `labelProbes` 의 조각을 금지 목록에 함께 넘긴다.
 * 리포트 제목은 열기 전에도 보인다. 제목에 이름표 조각이 들어 있으면 보여도 되는 제목을 새는 것으로 잘못 세게 된다.
 * 그래서 시험 머리에서 `expect(titleCollisions(labelProbes(labels))).toEqual([])` 로 이 전제를 먼저 확인한다.
 *
 * 이름표를 쓰는 도우미는 이름표를 인자로 받는다. 스텁 `getMatchPaidItemsLabels` 는 네 칸이 모두 빈 문자열이다.
 * 빈 문자열은 `includes` 가 늘 참이라 던지지 않으면 "새는 것 0건" 이 거짓으로 통과하거나 모든 HTML 이 새는 것으로 보인다.
 * 그래서 빈 칸이나 `{score}` 가 없는 점수 틀에는 던진다.
 * 항목 배열이 비었을 때도 던진다. 위 사용례는 이름표 조각 넷이 늘 목록에 남아 목록이 비지는 않는다.
 * 하지만 항목이 없으면 금지 목록에서 카드·조언·점수 문장이 빠져 그 문장이 새는지 검사하지 않게 된다.
 * 그러면 TC 가 궁합 항목을 하나도 못 넘겨도(원천 대체가 안 걸려 null 을 걸러내면 빈 배열이 된다) 이름표만 검사한 채 "새는 것 0건" 이 통과한다.
 * 이 도우미들은 모듈 최상위에서 부르지 않는다. `beforeAll` 이나 시험 안에서 부른다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { MatchPaidItemsLabels } from "@/components/open-step/messages";
import type { MatchPaidItems } from "@/server/open-step/match-paid-items-source";
import type { ReportContent } from "@/server/open-step/report-content-source";

import { allFixtureReports } from "./fixtures";

const SCORE_PLACEHOLDER = "{score}";

/** 점수 틀에서 `{score}` 가 시작하는 위치다. 틀이 비었거나 `{score}` 가 없으면 던진다. */
function scorePlaceholderAt(scoreLabel: string): number {
  const at = scoreLabel.indexOf(SCORE_PLACEHOLDER);
  if (at === -1) throw new Error(`점수 이름표에 ${SCORE_PLACEHOLDER} 가 없다: ${JSON.stringify(scoreLabel)}`);
  return at;
}

/** 점수 틀의 `{score}` 에 숫자를 넣은 문자열이다. 틀이 비었거나 `{score}` 가 없으면 던진다. */
export function scoreText(scoreLabel: string, score: number): string {
  scorePlaceholderAt(scoreLabel);
  return scoreLabel.replace(SCORE_PLACEHOLDER, String(score));
}

/**
 * 이름표 조각 넷이다. 강점 이름표, 부딪힘 이름표, 조언 머리말, 점수 틀에서 `{score}` 앞 글자(양끝 공백을 뺀 값)가 이 순서로 온다.
 * 하나라도 비면 던진다.
 */
export function labelProbes(labels: MatchPaidItemsLabels): string[] {
  const scorePrefix = labels.score.slice(0, scorePlaceholderAt(labels.score)).trim();
  const probes = [labels.strength, labels.friction, labels.adviceHeading, scorePrefix];
  if (probes.some((probe) => probe === "")) {
    throw new Error(`궁합 유료 항목 이름표에 빈 칸이 있다: ${JSON.stringify(labels)}`);
  }
  return probes;
}

/**
 * 카드 문장, 조언 문장, 점수 문자열을 중복 없이 모은다. 항목 배열이 비었으면 던진다.
 * 10자 거르기를 쓰지 않는다. 점수 문자열(견본 틀로 "궁합 점수 87점")이 9자라서 거르면 빠진다.
 */
export function buildForbiddenPaidItems(items: readonly MatchPaidItems[], labels: MatchPaidItemsLabels): string[] {
  if (items.length === 0) {
    throw new Error("궁합 유료 항목 배열이 비었다: 금지 목록이 비면 새는 것 0건이 늘 참이 된다");
  }
  const texts = items.flatMap((item) => [
    ...item.cards.map((card) => card.text),
    item.advice,
    scoreText(labels.score, item.score),
  ]);
  return [...new Set(texts)];
}

/**
 * 리포트 제목과 섹션 제목 가운데 조각이 들어 있는 제목들이다. 본문은 보지 않는다.
 * 기본 `reports` 는 가짜 리포트 여섯 개다. 결과가 빈 배열이면 이름표 조각이 제목과 겹치지 않는다는 전제가 선다.
 */
export function titleCollisions(
  probes: readonly string[],
  reports: readonly ReportContent[] = allFixtureReports(),
): string[] {
  const titles = reports.flatMap((report) => [report.title, ...report.sections.map((section) => section.title)]);
  return titles.filter((title) => probes.some((probe) => title.includes(probe)));
}
