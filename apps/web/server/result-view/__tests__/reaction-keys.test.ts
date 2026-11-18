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

  it("창작자 본문은 항목 키로 빼도 지금의 앞 n 개를 뺀 나머지와 같다", async () => {
    // 세부형 문장이 아직 없어 반응 항목은 앞 n 개다. 한 결과 안에서 항목 키가 겹치면 키 기준 제거가 더 많이 뺀다.
    for (const { id, input } of syntheticSample604()) {
      const reading = await buildResultReading(input, "ko", REGRESSION_REFERENCE_TIME, { subtypeSentences: false });
      const { features, others } = reading.personality;
      const items = selectReactionItems(features);

      const body = personalityBodySentences(reading.personality, items);

      expect(body, id).toEqual([...features.slice(items.length), ...others]);
    }
  });

  it("세부형의 대유형 키는 화면 유형 키와 같다", async () => {
    for (const { id, input } of syntheticSample604()) {
      const reading = await buildResultReading(input, "ko", REGRESSION_REFERENCE_TIME);

      expect(reading.subtype.typeKey, id).toBe(reading.typeKey);
    }
  });
});
