import { describe, expect, it } from "vitest";

import { parsePeriod } from "@/server/metrics/period";
import { formatSubtypeTally, tallyReactionsBySubtype, variantOfItemKey } from "@/server/metrics/subtype-tally";
import type { ReactionRecord } from "@/server/reactions/reaction-store";
import { SUBTYPE_CODES, SUBTYPE_SENTENCE_CODES, SUBTYPE_SYSTEM } from "@/server/result-view/subtypes";
import { formatKst } from "@/server/time";

const period = parsePeriod("2026-11-02T00:00:00+09:00", "2026-11-09T00:00:00+09:00");
const IN = new Date("2026-11-03T00:00:00+09:00");
const C1 = SUBTYPE_SENTENCE_CODES[0]!;
const C2 = SUBTYPE_SENTENCE_CODES[1]!;
const key = (code: string, slot: number) => `subtype32:${code}:${slot}`;

let seq = 0;
function rows(itemKey: string, yes: number, no: number, reactedAt: Date = IN): ReactionRecord[] {
  const make = (value: "yes" | "no"): ReactionRecord => ({ resultId: `res-${(seq += 1)}`, itemKey, value, reactedAt });
  return [...Array.from({ length: yes }, () => make("yes")), ...Array.from({ length: no }, () => make("no"))];
}

describe("variantOfItemKey", () => {
  it("세부형 문장 출처의 항목 키는 그 코드를 낸다", () => {
    expect(variantOfItemKey(key(C1, 2))).toBe(C1);
  });

  it("출처 이름과 코드 꼴이 운영 목록과 맞는다", () => {
    for (const code of SUBTYPE_CODES) expect(variantOfItemKey(`${SUBTYPE_SYSTEM}:${code}:0`), code).toBe(code);
    for (const code of ["t00-1", "t33-1", "t01-0", "t01-3", "t1-1", "T01-1"]) {
      expect(variantOfItemKey(`${SUBTYPE_SYSTEM}:${code}:0`), code).toBeNull();
    }
  });

  it("출처가 다르거나 코드 목록 밖이거나 꼴이 아니면 null 이다", () => {
    expect(variantOfItemKey("axis:A1_positive:0")).toBeNull();
    expect(variantOfItemKey(key("t99-9", 0))).toBeNull();
    expect(variantOfItemKey("domain:A_high:2")).toBeNull();
    expect(variantOfItemKey(`subtype32:${C1}`)).toBeNull();
    expect(variantOfItemKey(`${key(C1, 2)}:3`)).toBeNull();
    expect(variantOfItemKey("")).toBeNull();
  });
});

describe("세부형별 반응 집계", () => {
  const all = [
    ...rows(key(C1, 0), 3, 1),
    ...rows(key(C1, 1), 1, 2),
    ...rows(key(C2, 0), 2, 0),
    ...rows("axis:A1_positive:0", 1, 1),
    ...rows(key("t99-9", 0), 1, 0),
    // 경계: 시작은 세고 끝과 시작 이전은 세지 않는다.
    ...rows(key(C2, 1), 1, 0, new Date("2026-11-02T00:00:00+09:00")),
    ...rows(key(C2, 1), 1, 0, new Date("2026-11-09T00:00:00+09:00")),
    ...rows(key(C2, 1), 0, 1, new Date("2026-11-01T23:59:59+09:00")),
  ];

  it("tally by subtype matches hand count", () => {
    const result = tallyReactionsBySubtype(all, period);

    expect(result.subtypes).toEqual([
      {
        variant: C1,
        yes: 4,
        no: 3,
        yesRatePercent: 57.14,
        items: [
          { itemKey: key(C1, 0), yes: 3, no: 1, yesRatePercent: 75 },
          { itemKey: key(C1, 1), yes: 1, no: 2, yesRatePercent: 33.33 },
        ],
      },
      {
        variant: C2,
        yes: 3,
        no: 0,
        yesRatePercent: 100,
        items: [
          { itemKey: key(C2, 0), yes: 2, no: 0, yesRatePercent: 100 },
          { itemKey: key(C2, 1), yes: 1, no: 0, yesRatePercent: 100 },
        ],
      },
    ]);
    expect(result.unclassified).toEqual({
      yes: 2,
      no: 1,
      yesRatePercent: 66.67,
      items: [
        { itemKey: "axis:A1_positive:0", yes: 1, no: 1, yesRatePercent: 50 },
        { itemKey: key("t99-9", 0), yes: 1, no: 0, yesRatePercent: 100 },
      ],
    });
  });

  it("행이 없으면 세부형 묶음이 없고 분류하지 못한 쪽은 0 0 null 이다", () => {
    expect(tallyReactionsBySubtype([], period)).toEqual({
      period,
      subtypes: [],
      unclassified: { yes: 0, no: 0, yesRatePercent: null, items: [] },
    });
  });

  it("출력은 기간 줄로 시작하고 세부형 묶음 줄 뒤에 JSON 한 줄로 끝난다", () => {
    const lines = formatSubtypeTally(tallyReactionsBySubtype(all, period));

    expect(lines[0]).toBe(`기간 ${formatKst(period.from)} ~ ${formatKst(period.to)} (끝 제외)`);
    expect(lines).toContain(`${C1} 맞다 4 아니다 3 맞다 비율 57.14%`);
    expect(lines).toContain(`  ${key(C1, 0)} 맞다 3 아니다 1 맞다 비율 75%`);
    expect(lines).toContain("세부형 코드 없음 맞다 2 아니다 1 맞다 비율 66.67%");
    const parsed = JSON.parse(lines.at(-1) ?? "") as { subtypes: unknown[] };
    expect(parsed.subtypes).toHaveLength(2);
  });

  it("행이 없으면 세부형 코드 없음 줄의 비율은 -다", () => {
    expect(formatSubtypeTally(tallyReactionsBySubtype([], period))).toContain(
      "세부형 코드 없음 맞다 0 아니다 0 맞다 비율 -",
    );
  });
});
