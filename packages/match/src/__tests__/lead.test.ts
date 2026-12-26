import { expect, it, vi } from "vitest";

import { matchRead, matchTier, pickBoard, pickLead } from "../index";
import { madeUpPairs } from "./people";

vi.setConfig({ testTimeout: 60_000 });

const pairs = madeUpPairs(4_000, 20261227).map(([a, b]) => ({ a, b, reading: matchRead(a, b) }));

it("두 사람의 차례를 바꿔도 같은 두 갈래를 고른다", () => {
  for (const { a, b, reading } of pairs.slice(0, 1_000)) {
    expect(pickLead(matchRead(b, a).verdicts)).toEqual(pickLead(reading.verdicts));
  }
});

it("두 문장이 같은 갈래를 말하지 않고 단계와도 맞는다", () => {
  for (const { reading } of pairs) {
    const { fit, work } = pickLead(reading.verdicts);
    const tiers = Object.fromEntries(reading.verdicts.map((v) => [v.def.id, matchTier(v)]));
    const five = ["M1", "M2", "M3", "M4", "M5"].map((id) => tiers[id]);
    expect(tiers[fit.axis] === "high").toBe(fit.kind === "fit");
    if (fit.kind === "best") expect(five).not.toContain("high");
    if (work.kind === "allFit") {
      expect(new Set(five)).toEqual(new Set(["high"]));
      continue;
    }
    expect(work.axis).not.toBe(fit.axis);
    expect(tiers[work.axis]).toBe(work.kind === "clash" ? "low" : "mid");
    if (work.kind === "work") expect(five).not.toContain("low");
  }
});

it("친구 궁합판의 한 줄과 총평이 같은 갈래를 말한다", () => {
  const mismatched = pairs.slice(0, 2_000).filter(({ reading }) => {
    const { fit } = pickLead(reading.verdicts);
    const line = pickBoard([{ id: "m", createdAt: "2026-12-26T00:00:00.000Z", reading }]).lines.m!;
    return line.axis !== fit.axis || (line.kind === "fit") !== (fit.kind === "fit");
  });
  expect(mismatched).toEqual([]);
});

it("가장 흔한 첫 재료도 100쌍에 15쌍을 넘지 않는다", () => {
  const counts = new Map<string, number>();
  for (const { reading } of pairs) {
    const key = JSON.stringify(pickLead(reading.verdicts).fit);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  expect((100 * Math.max(...counts.values())) / pairs.length).toBeLessThan(15);
});
