import { describe, expect, it } from "vitest";

import { purgeExpired, retentionCutoff } from "../db/retention";
import type { Store } from "../db/types";

describe("보관 기간", () => {
  const now = new Date("2026-09-25T18:00:00.000Z");

  it("기준 시각은 지금에서 그만큼의 해를 뺀 때다", () => {
    expect(retentionCutoff(now, 3)).toBe("2023-09-25T18:00:00.000Z");
    expect(retentionCutoff(now, 5)).toBe("2021-09-25T18:00:00.000Z");
  });

  it("결과는 3년, 구매 기록은 5년 기준으로 지운다", async () => {
    const calls: string[][] = [];
    const store = {
      purgeExpired: async (r: string, p: string) => {
        calls.push([r, p]);
        return { readings: 0, purchases: 0 };
      },
    } as unknown as Store;

    await purgeExpired(store, now);
    expect(calls).toEqual([["2023-09-25T18:00:00.000Z", "2021-09-25T18:00:00.000Z"]]);
  });
});
