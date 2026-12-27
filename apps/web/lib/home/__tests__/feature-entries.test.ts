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

  it("입구 열이 정한 순서로 주소와 Key 를 갖는다", () => {
    expect(FEATURE_ENTRIES.map(({ key, path, uxKey }) => [key, path, uxKey])).toEqual([
      ["newyear", "/newyear", "ux.crossfate_s3_design_md.01.feature_newyear"],
      ["manseryeok", "/manse", "ux.crossfate_s3_design_md.01.feature_manseryeok"],
      ["iljin", "/iljin", "ux.crossfate_s3_design_md.01.feature_iljin"],
      ["taekil", "/taekil", "ux.crossfate_s3_design_md.01.feature_taekil"],
      ["age", "/age", "ux.birth_year.01.home_entry"],
      ["hwangap", "/hwangap", "ux.hwangap.01.home_entry"],
      ["pair_match", "/match", "ux.pair_match.01.home_entry"],
      ["zodiac_match", "/zodiac-match", "ux.zodiac_match.01.home_entry"],
      ["name_match", "/name-match", "ux.name_match.01.home_entry"],
      ["korean_name", "/korean-name", "ux.korean_name.01.home_entry"],
    ]);
  });
});

describe("openFeatureEntries", () => {
  it("열린 언어마다 입구 넷이 그 언어 주소로 열리고 나이 계산기와 환갑은 한국어에만, 사주 궁합과 이름 궁합은 베트남어만 빼고, 띠 궁합은 한국어와 영어와 일본어에, 한국 이름은 영어와 일본어와 번체와 태국어에만 열린다", () => {
    const all: readonly OperatorLocale[] = ["ko", "en", "ja", "zh-hant", "th", "vi"];
    for (const locale of all) {
      const prefix = locale === "ko" ? "" : `/${locale}`;
      expect(openFeatureEntries(locale, all).map(({ key, href }) => [key, href]), locale).toEqual([
        ["newyear", `${prefix}/newyear`],
        ["manseryeok", `${prefix}/manse`],
        ["iljin", `${prefix}/iljin`],
        ["taekil", `${prefix}/taekil`],
        ...(locale === "ko" ? [["age", "/age"], ["hwangap", "/hwangap"]] : []),
        ...(locale === "vi" ? [] : [["pair_match", `${prefix}/match`]]),
        ...(["ko", "en", "ja"].includes(locale) ? [["zodiac_match", `${prefix}/zodiac-match`]] : []),
        ...(locale === "vi" ? [] : [["name_match", `${prefix}/name-match`]]),
        ...(["en", "ja", "zh-hant", "th"].includes(locale) ? [["korean_name", `${prefix}/korean-name`]] : []),
      ]);
    }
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
