/**
 * TC-002 가 엔지니어 도움(`diff*`)에 더해 시험이 직접 견주는 값이다. 이 모듈 안에서는 단언하지 않는다.
 * 경로 꼴은 엔지니어 도움과 같다(`personal.<id>.<로캘>.<칸>`).
 */

import type { SentenceSource } from "@/server/result-view/result-reading-source";
import type { SubtypeRegressionBase } from "@/test-support/subtype-regression";
import type { SubtypeKindFixture } from "@/test-support/subtype-sample";

import { LOCALES } from "./regression-heads";

/** 모든 개인 결과의 반응 항목 키·개수·순서가 다른 경로다. 글은 보지 않는다. */
export function diffReactionKeys(before: SubtypeRegressionBase, after: SubtypeRegressionBase): readonly string[] {
  const paths: string[] = [];
  for (const id of new Set([...Object.keys(before.personal), ...Object.keys(after.personal)])) {
    for (const locale of LOCALES) {
      const left = before.personal[id]?.[locale]?.reactionItems.map((item) => item.itemKey);
      const right = after.personal[id]?.[locale]?.reactionItems.map((item) => item.itemKey);
      if (JSON.stringify(left) !== JSON.stringify(right)) paths.push(`personal.${id}.${locale}.reactionItems`);
    }
  }
  return paths;
}

/** 나눌 수 있는 대유형 결과(`undivided` 가 아닌 갈래)의 반응 항목이 글까지 다른 경로다. */
export function diffDividedReactionTexts(before: SubtypeRegressionBase, after: SubtypeRegressionBase, fixtures: readonly SubtypeKindFixture[]): readonly string[] {
  const paths: string[] = [];
  for (const fixture of fixtures.filter((candidate) => candidate.kind !== "undivided")) {
    for (const locale of LOCALES) {
      if (JSON.stringify(before.personal[fixture.id]?.[locale]?.reactionItems) !== JSON.stringify(after.personal[fixture.id]?.[locale]?.reactionItems)) {
        paths.push(`personal.${fixture.id}.${locale}.reactionItems`);
      }
    }
  }
  return paths;
}

export interface ChangedSentence {
  fixtureId: string;
  locale: string;
  where: string;
  before: string;
  after: string;
  section: "personality" | "wealth";
  source: SentenceSource;
}

export interface ChangedReaction {
  fixtureId: string;
  locale: string;
  where: string;
  before: string;
  after: string;
  itemKey: string;
}

/**
 * 나눌 수 없는 대유형 결과(`undivided` 갈래)의 성격·재물 구획 문장 가운데 `before` 와 글이 다른 것을 직접 모은다.
 * 개수가 다르거나 칸이 없는 곳은 `lengthMismatch` 에 담는다. 견준 문장 수를 `compared`, 견준 개인 결과 칸 수를 `cells` 로 센다.
 */
export function collectUndividedSentenceChanges(
  before: SubtypeRegressionBase,
  after: SubtypeRegressionBase,
  fixtures: readonly SubtypeKindFixture[],
): { changed: ChangedSentence[]; lengthMismatch: string[]; compared: number; cells: number } {
  const changed: ChangedSentence[] = [];
  const lengthMismatch: string[] = [];
  let compared = 0;
  let cells = 0;
  for (const fixture of fixtures.filter((candidate) => candidate.kind === "undivided")) {
    for (const locale of LOCALES) {
      cells += 1;
      for (const section of ["personality", "wealth"] as const) {
        const left = before.personal[fixture.id]?.[locale]?.subtypeSections[section];
        const right = after.personal[fixture.id]?.[locale]?.subtypeSections[section];
        const where = `personal.${fixture.id}.${locale}.subtypeSections.${section}`;
        if (left === undefined || right === undefined || left.length !== right.length) {
          lengthMismatch.push(where);
          continue;
        }
        left.forEach((sentence, index) => {
          compared += 1;
          const other = right[index]!;
          if (sentence.text !== other.text) {
            changed.push({ fixtureId: fixture.id, locale, where: `${where}.${index}`, before: sentence.text, after: other.text, section, source: other.source });
          }
        });
      }
    }
  }
  return { changed, lengthMismatch, compared, cells };
}

/** 나눌 수 없는 대유형 결과의 반응 항목 가운데 `before` 와 글이 다른 것을 직접 모은다. */
export function collectUndividedReactionChanges(
  before: SubtypeRegressionBase,
  after: SubtypeRegressionBase,
  fixtures: readonly SubtypeKindFixture[],
): { changed: ChangedReaction[]; lengthMismatch: string[]; compared: number } {
  const changed: ChangedReaction[] = [];
  const lengthMismatch: string[] = [];
  let compared = 0;
  for (const fixture of fixtures.filter((candidate) => candidate.kind === "undivided")) {
    for (const locale of LOCALES) {
      const left = before.personal[fixture.id]?.[locale]?.reactionItems;
      const right = after.personal[fixture.id]?.[locale]?.reactionItems;
      const where = `personal.${fixture.id}.${locale}.reactionItems`;
      if (left === undefined || right === undefined || left.length !== right.length) {
        lengthMismatch.push(where);
        continue;
      }
      left.forEach((item, index) => {
        compared += 1;
        const other = right[index]!;
        if (item.text !== other.text) {
          changed.push({ fixtureId: fixture.id, locale, where: `${where}.${index}`, before: item.text, after: other.text, itemKey: other.itemKey });
        }
      });
    }
  }
  return { changed, lengthMismatch, compared };
}
