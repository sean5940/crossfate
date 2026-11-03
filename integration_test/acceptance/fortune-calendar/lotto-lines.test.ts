// @vitest-environment node
/**
 * 로또 번호 줄의 모양을 궁합 열일곱 개와 52주 모두에서 본다 (순수 함수만 부르므로 Key·문구 대조는 없다).
 */

import { describe, expect, it } from "vitest";

import { formatLottoLine, lottoLines } from "@/server/fortune-calendar/lotto";

import { weeksFrom } from "./support/b09-weeks";
import { FIXTURE_PAIRS } from "./support/pairs";

function lineProblems(line: readonly number[]): string[] {
  const problems: string[] = [];
  if (line.length !== 6) problems.push(`길이 ${line.length}`);
  if (line.some((value) => !Number.isInteger(value) || value < 1 || value > 45)) problems.push(`범위 밖 ${line.join(",")}`);
  if (new Set(line).size !== line.length) problems.push(`중복 ${line.join(",")}`);
  if (line.some((value, index) => index > 0 && value <= (line[index - 1] ?? 0))) problems.push(`오름차순 아님 ${line.join(",")}`);
  return problems;
}

describe("로또 번호 줄", () => {
  it("TC-fortune-calendar-012 로또 번호는 서로 다른 6개 번호의 오름차순 줄 5줄이다", () => {
    const weeks = weeksFrom("2026-01-05", 52);
    const violations: string[] = [];
    let checked = 0;

    for (const { matchId } of FIXTURE_PAIRS) {
      for (const week of weeks) {
        checked += 1;
        const lines = lottoLines(matchId, week);
        if (lines.length !== 5) {
          violations.push(`${matchId} ${week}: 줄 ${lines.length}개`);
          continue;
        }
        const formatted = lines.map(formatLottoLine);
        if (new Set(formatted).size !== 5) violations.push(`${matchId} ${week}: 같은 줄이 있다`);
        lines.forEach((line, index) => {
          for (const problem of lineProblems(line)) violations.push(`${matchId} ${week} ${index + 1}번째 줄: ${problem}`);
          if (formatLottoLine(line) !== line.join(" · ")) violations.push(`${matchId} ${week} ${index + 1}번째 줄: 이은 꼴이 ' · ' 가 아니다`);
        });
      }
    }

    expect(violations.length, violations.slice(0, 5).join("; ")).toBe(0);
    expect(checked).toBe(17 * 52);
  });
});
