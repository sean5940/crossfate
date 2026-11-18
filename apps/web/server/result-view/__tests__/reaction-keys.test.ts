// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { REGRESSION_REFERENCE_TIME } from "@/test-support/judgment-regression";
import { syntheticSample604 } from "@/test-support/timing-sample";

import { itemKeyOf, personalityBodySentences, selectReactionItems } from "../reaction-items";
import { buildResultReading } from "../result-reading";
import { reactionItemKeysOf, timingItemKey } from "../timing-item";

// 표본 결과 읽기를 여러 번 만든다. 병렬 부하에서 기본 한도를 넘길 수 있어 시험과 훅 한도를 함께 올린다.
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

describe("반응 항목 키", () => {
  it("reaction keys match selected items", async () => {
    let checked = 0;
    for (const { id, input } of syntheticSample604().slice(0, 30)) {
      const reading = await buildResultReading(input, "ko", REGRESSION_REFERENCE_TIME);
      const items = selectReactionItems(reading.personality.features);
      const timingKey = timingItemKey(reading.timing.band);

      const keys = reactionItemKeysOf(reading);

      expect(keys.filter((key) => key !== timingKey), id).toEqual(items.map((item) => item.itemKey));
      const itemKeys = new Set(items.map((item) => item.itemKey));
      const body = personalityBodySentences(reading.personality, items);
      expect(body.filter((sentence) => itemKeys.has(itemKeyOf(sentence.source))), id).toEqual([]);
      checked += items.length;
    }
    // 반응 항목이 하나도 없으면 키 대조와 본문 대조가 빈 목록끼리만 견준다.
    expect(checked).toBeGreaterThan(0);
  });
});
