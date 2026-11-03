// @vitest-environment node
/**
 * 다시 쓴 한국어 결과 문장 전체에 문체 규칙 위반이 0건인지 본다(TC-025).
 *
 * 규칙 목록이나 문장 목록이 비어 "위반 0" 이 빈 순회로 통과하지 않게 두 목록의 길이를 먼저 단언한다.
 */

import { expect, it, vi } from "vitest";

import { describeError, settle } from "../open-to-unlock/support/assert-helpers";
import { expectFixturesReady } from "./head-checks";

vi.setConfig({ testTimeout: 60_000 });
vi.mock("@/node_modules/server-only/index.js", () => ({}));

const LONG_TIMEOUT = 300_000;

it("TC-result-expectation-gap-025 다시 쓴 한국어 결과 문장 전체에 문체 규칙 위반이 0건이다", async () => {
  const { STYLE_RULES_KO, findStyleViolations } = await import("@/server/results/style-rules");
  expect(STYLE_RULES_KO.length, "STYLE_RULES_KO 길이").toBeGreaterThan(0);
  expect(STYLE_RULES_KO.filter((rule) => rule.source.trim() === "").map((rule) => rule.id), "source 가 빈 규칙").toEqual([]);

  const { listKoreanResultSentences } = await import("@/server/results/korean-sentences");
  const sentences = listKoreanResultSentences();
  expect(sentences.length, "listKoreanResultSentences 길이").toBeGreaterThan(0);

  await expectFixturesReady();

  const violating = sentences.filter((sentence) => findStyleViolations(sentence.text).length > 0);
  expect(violating.map((sentence) => sentence.key), "위반 글").toEqual([]);

  // 고른 한국어 문장이 모두 목록에 드는지: 목록이 고르기 대상 사전을 덮는다
  const { SELECTION_FIXTURE_INPUTS, SELECTION_REFERENCE_TIME, dumpSelection } = await import("@/server/results/selection-snapshot");
  const listed = new Set(sentences.map((sentence) => sentence.text));
  const outsiders: string[] = [];
  for (const { id, input } of SELECTION_FIXTURE_INPUTS) {
    const dumped = await settle(() => dumpSelection(input, "ko", SELECTION_REFERENCE_TIME));
    expect(dumped.ok, dumped.ok ? "" : `${id} ko 뽑기: ${describeError(dumped.error)}`).toBe(true);
    if (!dumped.ok) continue;
    for (const section of dumped.value.sections) {
      for (const text of section.texts) if (!listed.has(text)) outsiders.push(`${id} ${section.sectionId}: ${text}`);
    }
  }
  expect(outsiders, "목록에 없는 고른 문장").toEqual([]);

  // 대조: 금지어 규칙 첫째의 문자열을 담은 글은 그 규칙 id 로 걸린다
  const banned = STYLE_RULES_KO.find((rule) => rule.kind === "banned_word" && typeof rule.match === "string");
  expect(banned, "banned_word 규칙").toBeDefined();
  if (banned !== undefined && typeof banned.match === "string") {
    const hits = findStyleViolations(`앞 글 ${banned.match} 뒤 글`);
    expect(hits.length, "대조 글의 위반 수").toBeGreaterThanOrEqual(1);
    expect(hits.map((hit) => hit.ruleId), "대조 글의 규칙 id").toContain(banned.id);
  }
}, LONG_TIMEOUT);
