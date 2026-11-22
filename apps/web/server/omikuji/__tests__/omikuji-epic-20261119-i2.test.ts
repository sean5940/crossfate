// @vitest-environment node
import { describe, expect, it } from "vitest";

import { resultEffectsDue, type DrawStage, type DrawStageState } from "@/components/omikuji/draw-stage";

/** 연출 단계 상태를 만든다. 움직임·응답 여부는 이 판정과 상관없어 고정한다. */
function at(stage: DrawStage): DrawStageState {
  return { stage, motion: "full", responded: false };
}

describe("epic-20261119-i2 결과 효과 시점 (ADR-0050 2.2)", () => {
  it("omikuji result effects due once at done", () => {
    // 막대가 올라오는 순간에는 아직 내지 않는다.
    expect(resultEffectsDue(at("shake"), at("pull"), false)).toBe(false);
    // 막대 단계가 끝나 결과 단계로 넘어오는 순간에 낸다.
    expect(resultEffectsDue(at("pull"), at("done"), false)).toBe(true);
    // 같은 요청 키로 이미 냈으면 다시 넘어와도 내지 않는다.
    expect(resultEffectsDue(at("pull"), at("done"), true)).toBe(false);
    // 결과 단계에 머무는 동안 다시 그려져도 내지 않는다.
    expect(resultEffectsDue(at("done"), at("done"), false)).toBe(false);
  });
});
