/**
 * 궁합 유료 항목을 다루는 시험이 이름표를 쓰기 전에 거는 가드와 금지 목록, 호출 감시 도우미다.
 *
 * `getMatchPaidItemsLabels('ko')` 가 사전을 채우기 전에는 네 칸이 모두 빈 문자열이다.
 * match-paid-forbidden.ts 의 도우미(`scoreText`·`labelProbes`·`buildForbiddenPaidItems`)는 빈 칸에 던진다.
 * 던진 오류가 실패 사유로 나오면 어느 단언이 막았는지 알 수 없다.
 * 그래서 이름표를 쓰는 시험은 이름표를 쓰는 첫 줄보다 앞에서 `expectLabelsFilled(labels)` 를 부른다.
 * 빈 칸이 있으면 이 단언이 실패해서 사유가 assertion 으로 남고 이름표가 채워지면 그냥 지나간다.
 *
 * `paidForbidden(labels)` 는 열기 전 응답이나 화면에 나오면 안 되는 문장의 전체 목록이다.
 * 리포트 본문 문장(forbidden.ts)과 궁합 유료 항목 문장(카드·조언·점수 문자열)을 합친다.
 * `leakedFragments(haystack, paidForbidden(labels))` 로 쓴다. 이름표를 인자로 받으니 모듈 최상위에서 부르지 않는다.
 *
 * `watchLoadMatchPaidItems()` 는 report-content 의 `loadMatchPaidItems` 호출 수를 센다.
 * page-env.ts 의 `watchLoadReportSections` 와 같은 모양이고 시험은 `afterEach` 에서 `restore()` 를 부른다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import { expect, vi } from "vitest";

import type { MatchPaidItemsLabels } from "@/components/open-step/messages";

import { FORBIDDEN_SENTENCES } from "./forbidden";
import { buildForbiddenPaidItems } from "./match-paid-forbidden";
import { allFixtureMatchPaidItems } from "./match-paid-items";

const SCORE_PLACEHOLDER = "{score}";

/**
 * 이름표 네 칸이 모두 채워졌고 점수 틀에 `{score}` 자리표시와 그 앞 글자가 있다고 단언한다.
 * 스텁의 빈 이름표에서는 assertion 으로 실패한다.
 */
export function expectLabelsFilled(labels: MatchPaidItemsLabels): void {
  expect(labels.strength, "궁합 유료 항목 이름표 strength 칸이 채워져야 한다").not.toBe("");
  expect(labels.friction, "궁합 유료 항목 이름표 friction 칸이 채워져야 한다").not.toBe("");
  expect(labels.adviceHeading, "궁합 유료 항목 이름표 adviceHeading 칸이 채워져야 한다").not.toBe("");
  expect(labels.score, "궁합 유료 항목 이름표 score 틀에 자리표시가 있어야 한다").toContain(SCORE_PLACEHOLDER);
  const scorePrefix = labels.score.slice(0, labels.score.indexOf(SCORE_PLACEHOLDER)).trim();
  expect(scorePrefix, "score 틀에서 자리표시 앞에 글자가 있어야 한다").not.toBe("");
}

/** 열기 전에 나오면 안 되는 문장 전체다. 리포트 본문 문장과 궁합 유료 항목 문장을 합친다. 이름표가 비면 던지므로 가드 뒤에 부른다. */
export function paidForbidden(labels: MatchPaidItemsLabels): string[] {
  return [...FORBIDDEN_SENTENCES, ...buildForbiddenPaidItems(allFixtureMatchPaidItems(), labels)];
}

/**
 * `report-content` 의 `loadMatchPaidItems` 를 감싸 호출 수를 센다. 호출은 그대로 원래 함수로 간다.
 * 시험은 `afterEach` 에서 `restore()` 를 부른다.
 */
export async function watchLoadMatchPaidItems(): Promise<{ calls: () => number; restore: () => void }> {
  const reportContent = await import("@/server/open-step/report-content");
  const spy = vi.spyOn(reportContent, "loadMatchPaidItems");
  return { calls: () => spy.mock.calls.length, restore: () => spy.mockRestore() };
}
