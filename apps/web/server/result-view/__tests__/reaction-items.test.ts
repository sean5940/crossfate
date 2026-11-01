// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  ITEM_KEY_PATTERN,
  REACTION_ITEMS_MAX,
  REACTION_ITEMS_MIN,
  itemKeyOf,
  pickReactionItems,
} from "../reaction-items";
import type { ReadingSentence } from "../result-reading-source";

function features(count: number): ReadingSentence[] {
  return Array.from({ length: count }, (_, i) => ({
    text: `문장${i}`,
    source: { system: "axis", verdict: "A1_positive", slot: i },
  }));
}

describe("반응 항목 고르기", () => {
  it("특징 문장이 2개면 항목을 내지 않는다", () => {
    expect(pickReactionItems(features(2))).toEqual([]);
  });

  it("특징 문장이 3개면 3개 모두 항목이 된다", () => {
    expect(pickReactionItems(features(3)).map((i) => i.text)).toEqual(["문장0", "문장1", "문장2"]);
  });

  it("특징 문장이 4개면 4개 모두 항목이 된다", () => {
    expect(pickReactionItems(features(4))).toHaveLength(4);
  });

  it("특징 문장이 6개면 앞 4개만 항목이 된다", () => {
    expect(pickReactionItems(features(6)).map((i) => i.text)).toEqual([
      "문장0",
      "문장1",
      "문장2",
      "문장3",
    ]);
  });

  it("항목은 문장의 출처로 만든 항목 키를 갖는다", () => {
    const [first] = pickReactionItems(features(3));
    expect(first?.itemKey).toBe("axis:A1_positive:0");
    expect(first?.source).toEqual({ system: "axis", verdict: "A1_positive", slot: 0 });
  });

  it("항목 키는 시스템 판정 순번을 콜론으로 이은 꼴이고 항목 키 패턴에 맞는다", () => {
    const key = itemKeyOf({ system: "domain", verdict: "A_negative", slot: 12 });
    expect(key).toBe("domain:A_negative:12");
    expect(ITEM_KEY_PATTERN.test(key)).toBe(true);
    expect(ITEM_KEY_PATTERN.test("axis:한글:0")).toBe(false);
  });

  it("항목 수 상수는 최소 3 최대 4다", () => {
    expect([REACTION_ITEMS_MIN, REACTION_ITEMS_MAX]).toEqual([3, 4]);
  });
});
