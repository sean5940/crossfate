// @vitest-environment node
import { describe, expect, it } from "vitest";

import { ITEM_KEY_PATTERN } from "../reaction-items";
import type { ReadingSentence, ResultReading } from "../result-reading-source";
import { TRAIT_AXES, isTimingSource, reactionItemKeysOf, timingItemKey, traitAxisOfSource } from "../timing-item";

function features(count: number): ReadingSentence[] {
  return Array.from({ length: count }, (_, i) => ({
    text: `특징${i}`,
    source: { system: "axis", verdict: "A1_positive", slot: i },
  }));
}

function readingWith(featureCount: number, band: "early" | "mid" | "late" = "mid"): ResultReading {
  return {
    personality: { features: features(featureCount), others: [] },
    timing: { band, text: "시기 문장", source: { system: "axis_e2", verdict: band, slot: 0 } },
  } as unknown as ResultReading;
}

describe("시기 항목 키", () => {
  it("구간마다 axis_e2:<구간>:0 꼴이고 항목 키 형식을 지킨다", () => {
    for (const band of ["early", "mid", "late"] as const) {
      expect(timingItemKey(band)).toBe(`axis_e2:${band}:0`);
      expect(timingItemKey(band)).toMatch(ITEM_KEY_PATTERN);
    }
  });

  it("특징이 5개면 성격 항목 4개와 시기 항목 1개로 키 5개이고 겹치는 키가 없다", () => {
    const keys = reactionItemKeysOf(readingWith(5));

    expect(keys).toHaveLength(5);
    expect(new Set(keys).size).toBe(5);
    expect(keys.at(-1)).toBe("axis_e2:mid:0");
  });

  it("특징이 2개면 성격 항목이 없어 시기 항목 키 하나만 낸다", () => {
    expect(reactionItemKeysOf(readingWith(2, "late"))).toEqual(["axis_e2:late:0"]);
  });
});

describe("시기 출처 판정", () => {
  it("시기 항목 출처와 E2·E3 소축 문장은 참이고 E1·E20 소축 문장은 거짓이다", () => {
    const axis = (verdict: string) => ({ system: "axis", verdict, slot: 0 });

    expect(isTimingSource({ system: "axis_e2", verdict: "early", slot: 0 })).toBe(true);
    expect(isTimingSource(axis("E2_positive"))).toBe(true);
    expect(isTimingSource(axis("E3_negative"))).toBe(true);
    expect(isTimingSource(axis("E1_positive"))).toBe(false);
    expect(isTimingSource(axis("E20_positive"))).toBe(false);
  });

  it("영역 문장은 E2·E3 소축 이름이 판정에 있어도 시기 출처가 아니다", () => {
    expect(isTimingSource({ system: "domain", verdict: "E_positive", slot: 2 })).toBe(false);
  });
});

describe("특징 문장의 소축 대응", () => {
  it("시기 항목은 E2, 소축 문장은 그 소축, 영역 문장은 type 이다", () => {
    expect(traitAxisOfSource({ system: "axis_e2", verdict: "mid", slot: 0 })).toBe("E2");
    expect(traitAxisOfSource({ system: "axis", verdict: "A3_negative", slot: 1 })).toBe("A3");
    expect(traitAxisOfSource({ system: "domain", verdict: "A_positive", slot: 2 })).toBe("type");
  });

  it("소축 문장이 가리키는 소축은 모두 허용 목록 안에 있다", () => {
    for (const verdict of ["A1_positive", "A4_negative", "E2_positive"]) {
      expect(TRAIT_AXES).toContain(traitAxisOfSource({ system: "axis", verdict, slot: 0 }));
    }
  });
});
