import { afterEach, describe, expect, it, vi } from "vitest";

import { FEATURE_EXPRESSION_KEYS } from "@/content/expressions/types";
import type { OperatorLocale } from "@/i18n/locale-route";

import { FEATURE_ENTRIES, openFeatureEntries } from "../feature-entries";

const OPEN: readonly OperatorLocale[] = ["ko", "en"];

afterEach(() => {
  vi.doUnmock("@/lib/i18n/language-links");
  vi.resetModules();
});

describe("FEATURE_ENTRIES", () => {
  it("기능 다섯을 한 번씩만 덮는다", () => {
    expect(FEATURE_ENTRIES.flatMap(({ covers }) => covers).sort()).toEqual([...FEATURE_EXPRESSION_KEYS].sort());
  });

  it("화면이 없는 입구에는 Key 도 없다", () => {
    expect(FEATURE_ENTRIES.filter(({ path }) => path === null).map(({ key, uxKey }) => [key, uxKey])).toEqual([
      ["manseryeok", null],
      ["iljin", null],
      ["taekil", null],
    ]);
  });
});

describe("openFeatureEntries", () => {
  it("한국어와 영어에 신년 입구가 하나씩 열린다", () => {
    const summary = (locale: "ko" | "en") => openFeatureEntries(locale, OPEN).map(({ key, href }) => [key, href]);
    expect(summary("ko")).toEqual([["newyear", "/newyear"]]);
    expect(summary("en")).toEqual([["newyear", "/en/newyear"]]);
  });

  it("닫힌 언어에는 입구가 없다", () => {
    expect(openFeatureEntries("en", ["ko"])).toEqual([]);
  });

  it("라우트 표에 신년 화면이 없으면 입구도 없다", async () => {
    vi.resetModules();
    vi.doMock("@/lib/i18n/language-links", () => ({ hasLocaleRoute: () => false }));
    const module = await import("../feature-entries");
    expect(module.openFeatureEntries("ko", OPEN)).toEqual([]);
  });
});
