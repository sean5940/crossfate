// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  ITEM_KEY_PATTERN,
  REACTION_ITEMS_MAX,
  REACTION_ITEMS_MIN,
  itemKeyOf,
  personalityBodySentences,
  pickReactionItems,
  selectReactionItems,
  selectReactionItemsFor,
} from "../reaction-items";
import type { ReadingSentence } from "../result-reading-source";
import { SUBTYPE_SYSTEM } from "../subtypes";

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

const subtypeSentence = (slot: number): ReadingSentence => ({
  text: `세부형${slot}`,
  source: { system: SUBTYPE_SYSTEM, verdict: "t01-1", slot },
});

describe("세부형 문장을 넣는 반응 항목 고르기", () => {
  it("select reaction items swaps last slot only", () => {
    const list = [...features(4), subtypeSentence(2), subtypeSentence(3)];

    const items = selectReactionItems(list);

    expect(items.map((i) => i.text)).toEqual(["문장0", "문장1", "문장2", "세부형2"]);
    expect(items[3]?.itemKey).toBe(`${SUBTYPE_SYSTEM}:t01-1:2`);
  });

  it("지금 규칙이 고른 앞 항목에 세부형 문장이 있으면 그 항목 그대로다", () => {
    const list = [...features(3), subtypeSentence(2), subtypeSentence(3)];

    expect(selectReactionItems(list)).toEqual(pickReactionItems(list));
  });

  it("특징 문장이 모두 소축 문장이면 지금 규칙이 고른 항목 그대로다", () => {
    expect(selectReactionItems(features(6))).toEqual(pickReactionItems(features(6)));
  });

  it("특징 문장이 2개면 뒤에 세부형 문장이 없어도 항목을 내지 않는다", () => {
    expect(selectReactionItems([features(1)[0]!, subtypeSentence(2)])).toEqual([]);
  });
});

describe("select reaction items for", () => {
  const others = [subtypeSentence(3), subtypeSentence(0), subtypeSentence(1)];

  it("특징 문장이 2개면 others 에 후보가 있어도 항목을 내지 않는다", () => {
    expect(selectReactionItemsFor({ features: features(2), others })).toEqual([]);
  });

  it("특징 문장이 모두 소축 문장이면 others 에서 slot 이 가장 작은 세부형 문장이 마지막 자리로 간다", () => {
    const items = selectReactionItemsFor({ features: features(6), others });

    expect(items.map((i) => i.text)).toEqual(["문장0", "문장1", "문장2", "세부형0"]);
    expect(items[3]?.itemKey).toBe(`${SUBTYPE_SYSTEM}:t01-1:0`);
  });

  it("특징 문장이 3개면 3개 항목의 마지막 자리가 바뀐다", () => {
    const items = selectReactionItemsFor({ features: features(3), others });

    expect(items.map((i) => i.text)).toEqual(["문장0", "문장1", "세부형0"]);
  });

  it("others 에 세부형 문장이 없으면 지금 항목 그대로다", () => {
    const plain = [{ text: "기타", source: { system: "domain", verdict: "A_positive", slot: 0 } }];

    expect(selectReactionItemsFor({ features: features(5), others: plain })).toEqual(pickReactionItems(features(5)));
  });

  it("특징 문장에 세부형 문장이 있으면 select reaction items 와 같다", () => {
    const list = [...features(4), subtypeSentence(2), subtypeSentence(3)];

    expect(selectReactionItemsFor({ features: list, others })).toEqual(selectReactionItems(list));
    expect(selectReactionItemsFor({ features: [...features(3), subtypeSentence(2)], others })).toEqual(
      pickReactionItems([...features(3), subtypeSentence(2)]),
    );
  });
});

describe("성격 설명 본문 문장", () => {
  const others = [{ text: "기타", source: { system: "domain", verdict: "A_positive", slot: 0 } }];

  it("다른 브라우저면 특징 문장 전부 뒤에 나머지 문장을 잇는다", () => {
    const personality = { features: features(5), others };

    expect(personalityBodySentences(personality, null).map((s) => s.text)).toEqual([
      "문장0",
      "문장1",
      "문장2",
      "문장3",
      "문장4",
      "기타",
    ]);
  });

  it("마지막 항목이 세부형 문장으로 바뀌면 자리를 내준 특징 문장은 본문에 남고 세부형 문장은 빠진다", () => {
    const personality = { features: [...features(4), subtypeSentence(2)], others };
    const items = selectReactionItems(personality.features);

    expect(personalityBodySentences(personality, items).map((s) => s.text)).toEqual(["문장3", "기타"]);
  });

  it("others 의 세부형 문장이 반응 항목이 되면 본문에서 빠지고 자리를 내준 특징 문장이 남는다", () => {
    const withCandidate = [...others, subtypeSentence(0), subtypeSentence(1)];
    const personality = { features: features(5), others: withCandidate };
    const items = selectReactionItemsFor(personality);

    expect(items.map((i) => i.text)).toEqual(["문장0", "문장1", "문장2", "세부형0"]);
    expect(personalityBodySentences(personality, items).map((s) => s.text)).toEqual([
      "문장3",
      "문장4",
      "기타",
      "세부형1",
    ]);
  });
});
