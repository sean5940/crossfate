import { afterEach, describe, expect, it, vi } from "vitest";

import { isIndexingReleased } from "../release";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("색인 표지", () => {
  it.each([
    ["on", "on"],
    ["앞뒤 공백과 대문자가 섞인 ON", " ON "],
  ])("SEO_GEO_AEO_INDEXING 이 %s 이면 켜진 것으로 본다", (_label, value) => {
    vi.stubEnv("SEO_GEO_AEO_INDEXING", value);
    expect(isIndexingReleased()).toBe(true);
  });

  it.each([
    ["off", "off"],
    ["빈 값", ""],
    ["1", "1"],
    ["없음", undefined],
  ])("SEO_GEO_AEO_INDEXING 이 %s 이면 꺼진 것으로 본다", (_label, value) => {
    vi.stubEnv("SEO_GEO_AEO_INDEXING", value);
    expect(isIndexingReleased()).toBe(false);
  });

  it("값을 바꿔 다시 부르면 바뀐 값을 따른다", () => {
    vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
    expect(isIndexingReleased()).toBe(true);
    vi.stubEnv("SEO_GEO_AEO_INDEXING", "off");
    expect(isIndexingReleased()).toBe(false);
  });
});
