// @vitest-environment node
import { kstYear as engineKstYear } from "@crossfate/engines";
import { describe, expect, it } from "vitest";

import { kstYear } from "../kst-period";

describe("kst-period 의 kstYear", () => {
  it.each([
    ["한국 시각 2025년 마지막 밀리초", "2025-12-31T14:59:59.999Z", 2025],
    ["한국 시각 2026년 첫 정각", "2025-12-31T15:00:00.000Z", 2026],
    ["한국 시각 2026년 마지막 밀리초", "2026-12-31T14:59:59.999Z", 2026],
    ["한국 시각 2027년 첫 정각", "2026-12-31T15:00:00.000Z", 2027],
    ["윤년 2월 말일 한국 정오", "2028-02-29T03:00:00.000Z", 2028],
  ])("%s 에는 엔진의 kstYear 와 같은 해를 낸다", (_name, iso, year) => {
    const at = new Date(iso);

    expect(kstYear(at)).toBe(year);
    expect(kstYear(at)).toBe(engineKstYear(at));
  });
});
