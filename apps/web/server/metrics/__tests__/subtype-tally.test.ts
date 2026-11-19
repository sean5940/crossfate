import { describe, expect, it } from "vitest";

import { parsePeriod } from "@/server/metrics/period";
import { formatSubtypeTally, tallyReactionsBySubtype, variantOfItemKey } from "@/server/metrics/subtype-tally";
import type { ReactionRecord } from "@/server/reactions/reaction-store";

const period = parsePeriod("2026-11-02T00:00:00+09:00", "2026-11-09T00:00:00+09:00");
const records: ReactionRecord[] = [
  { resultId: "res-1", itemKey: "subtype32:t01-1:2", value: "yes", reactedAt: new Date("2026-11-03T00:00:00+09:00") },
  { resultId: "res-2", itemKey: "axis:A1:0", value: "no", reactedAt: new Date("2026-11-04T00:00:00+09:00") },
];

describe("세부형별 반응 집계 스텁", () => {
  it("항목 키가 무엇이든 세부형 코드는 null 이다", () => {
    expect(variantOfItemKey("subtype32:t01-1:2")).toBeNull();
    expect(variantOfItemKey("")).toBeNull();
  });

  it("반응 행이 있어도 세부형 묶음이 없고 분류하지 못한 쪽도 0과 null 이다", () => {
    expect(tallyReactionsBySubtype(records, period)).toEqual({
      period,
      subtypes: [],
      unclassified: { yes: 0, no: 0, yesRatePercent: null, items: [] },
    });
  });

  it("집계 결과를 출력하면 줄이 하나도 없다", () => {
    expect(formatSubtypeTally(tallyReactionsBySubtype(records, period))).toEqual([]);
  });
});
