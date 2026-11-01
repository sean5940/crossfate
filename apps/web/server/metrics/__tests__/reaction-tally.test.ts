import { describe, expect, it } from "vitest";

import { parsePeriod } from "@/server/metrics/period";
import { formatReactionTally, tallyReactions } from "@/server/metrics/reaction-tally";
import type { ReactionRecord } from "@/server/reactions/reaction-store";

const S = "2026-11-02T00:00:00+09:00";
const E = "2026-11-09T00:00:00+09:00";
const period = parsePeriod(S, E);

function record(itemKey: string, value: "yes" | "no", reactedAt: string, resultId = "res-1"): ReactionRecord {
  return { resultId, itemKey, value, reactedAt: new Date(reactedAt) };
}

describe("tallyReactions", () => {
  it("시작과 같은 순간의 반응은 세고 끝과 같은 순간의 반응은 세지 않는다", () => {
    const { rows } = tallyReactions(
      [
        record("a", "yes", S),
        record("a", "yes", E),
        record("a", "yes", "2026-11-01T23:59:59+09:00"),
      ],
      period,
    );
    expect(rows).toEqual([{ itemKey: "a", yes: 1, no: 0, yesRatePercent: 100 }]);
  });

  it("맞다 비율은 소수 둘째 자리까지 반올림하고 항목 키 순서로 줄을 늘어놓는다", () => {
    const { rows } = tallyReactions(
      [
        record("b", "no", "2026-11-03T00:00:00+09:00"),
        record("b", "no", "2026-11-03T01:00:00+09:00"),
        record("a", "yes", "2026-11-03T02:00:00+09:00"),
        record("a", "no", "2026-11-03T03:00:00+09:00"),
        record("a", "no", "2026-11-03T04:00:00+09:00"),
      ],
      period,
    );
    expect(rows).toEqual([
      { itemKey: "a", yes: 1, no: 2, yesRatePercent: 33.33 },
      { itemKey: "b", yes: 0, no: 2, yesRatePercent: 0 },
    ]);
  });

  it("기간 안에 반응이 없는 항목 키는 줄이 없다", () => {
    const { rows } = tallyReactions([record("a", "yes", "2026-12-01T00:00:00+09:00")], period);
    expect(rows).toEqual([]);
  });
});

describe("formatReactionTally", () => {
  it("첫 줄에 기간을 쓰고 끝 줄에 기간과 집계 줄을 담은 JSON 을 쓴다", () => {
    const result = tallyReactions([record("a", "yes", "2026-11-03T00:00:00+09:00")], period);
    const lines = formatReactionTally(result);

    expect(lines).toHaveLength(3);
    expect(lines[0]).toBe("기간 2026-11-02T00:00:00+09:00 ~ 2026-11-09T00:00:00+09:00 (끝 제외)");
    expect(JSON.parse(lines[2] ?? "")).toEqual({
      from: "2026-11-02T00:00:00+09:00",
      to: "2026-11-09T00:00:00+09:00",
      rows: result.rows,
    });
  });
});
