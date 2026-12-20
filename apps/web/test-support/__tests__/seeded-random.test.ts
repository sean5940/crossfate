// @vitest-environment node
// `server/omikuji/__tests__/omikuji.test.ts` 의 「시드 난수」 묶음을 시드 난수와 함께 옮겼다(ADR-0069 2.3).
import { describe, expect, it } from "vitest";

import { createSeededRandom } from "../seeded-random";

describe("시드 난수", () => {
  it("시드 1 의 첫 값은 xorshift32(13·17·5) 손 계산 값 270369 다", () => {
    expect(createSeededRandom(1)()).toBe(270369);
  });

  it("같은 시드로 만든 두 난수는 같은 열을 낸다", () => {
    const a = createSeededRandom(42);
    const b = createSeededRandom(42);
    const first = Array.from({ length: 20 }, () => a());
    expect(Array.from({ length: 20 }, () => b())).toEqual(first);
    expect(new Set(first).size).toBeGreaterThan(1);
  });

  it("시드 0 을 포함해 내는 값은 모두 0 이상 2^32 미만 정수다", () => {
    for (const seed of [0, 1, 2 ** 32 - 1]) {
      const random = createSeededRandom(seed);
      const values = Array.from({ length: 200 }, () => random());
      expect(values.filter((v) => !Number.isInteger(v) || v < 0 || v >= 2 ** 32)).toEqual([]);
      expect(new Set(values).size).toBeGreaterThan(1);
    }
  });
});
