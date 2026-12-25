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

  it("입구 넷이 정한 순서로 주소와 Key 를 갖는다", () => {
    expect(FEATURE_ENTRIES.map(({ key, path, uxKey }) => [key, path, uxKey])).toEqual([
      ["newyear", "/newyear", "ux.crossfate_s3_design_md.01.feature_newyear"],
      ["manseryeok", "/manse", "ux.crossfate_s3_design_md.01.feature_manseryeok"],
      ["iljin", "/iljin", "ux.crossfate_s3_design_md.01.feature_iljin"],
      ["taekil", "/taekil", "ux.crossfate_s3_design_md.01.feature_taekil"],
    ]);
  });
});

describe("openFeatureEntries", () => {
  it("열린 언어마다 입구 넷이 그 언어 주소로 열린다", () => {
    const all: readonly OperatorLocale[] = ["ko", "en", "ja", "zh-hant", "th", "vi"];
    for (const locale of all) {
      const prefix = locale === "ko" ? "" : `/${locale}`;
      expect(openFeatureEntries(locale, all).map(({ key, href }) => [key, href]), locale).toEqual([
        ["newyear", `${prefix}/newyear`],
        ["manseryeok", `${prefix}/manse`],
        ["iljin", `${prefix}/iljin`],
        ["taekil", `${prefix}/taekil`],
      ]);
    }
  });
| "en") => openFeatureEntries(locale, OPEN).map(({ key, href }) => [key, href]);
    expect(summary("ko")).toEqual([
      ["newyear", "/newyear"],
      ["manseryeok", "/manse"],
      ["iljin", "/iljin"],
      ["taekil", "/taekil"],
    ]);
    expect(summary("en")).toEqual([
      ["newyear", "/en/newyear"],
      ["manseryeok", "/en/manse"],
      ["iljin", "/en/iljin"],
      ["taekil", "/en/taekil"],
    ]);
    expect(openFeatureEntries("vi", ["ko", "vi"]).map(({ href }) => href)).toEqual(["/vi/manse", "/vi/iljin", "/vi/taekil"]);
  });

  it("닫힌 언어에는 입구가 없다", () => {
    expect(openFeatureEntries("en", ["ko"])).toEqual([]);
  });

  it("라우트 표에 신년 화면이 없으면 입구도 없다", async () => {
    vi.resetModules();
    vi.doMock("@/lib/i18n/language-links", () => ({ hasLocaleRoute: () => false }));
    const fresh = await import("../feature-entries");
    expect(fresh.openFeatureEntries("ko", OPEN)).toEqual([]);
  });
});
