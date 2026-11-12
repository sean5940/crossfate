import { describe, expect, it } from "vitest";

import { REFERENCE_TIME_2026_09_06 } from "@/test-support/timing-sample";

import { FIXED_READING_REFERENCE_TIME } from "./reading-reference-time";

describe("FIXED_READING_REFERENCE_TIME", () => {
  it("기존 시험이 넘기는 2026-09-06 한국 0시와 같은 순간이다", () => {
    expect(FIXED_READING_REFERENCE_TIME.getTime()).toBe(REFERENCE_TIME_2026_09_06.getTime());
  });

  it("UTC 로 쓰면 2026-09-05 15시다", () => {
    expect(FIXED_READING_REFERENCE_TIME.toISOString()).toBe("2026-09-05T15:00:00.000Z");
  });
});
