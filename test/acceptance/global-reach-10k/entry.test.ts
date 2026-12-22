// @vitest-environment node
/**
 * 유입 판정 함수가 `fixtures/entry-cases.json` 의 행마다 정한 값을 내는지 본다. TC-global-reach-10k-014.
 */

import { describe, expect, it } from "vitest";

import { classifyEntry, entryLang, entryPageType, entryViewParams, isSearchEngineReferrer } from "@/lib/analytics/entry-source";

import cases from "./fixtures/entry-cases.json";

const KEYS = ["entry", "lang", "page_type"] as const;
/** 같은 호스트에서 온 행은 유입 길이 null 이지만 언어와 페이지 종류는 경로만으로 정해진다. */
const E12_PATH = { lang: "ko", page_type: "guide" } as const;

describe("유입 판정", () => {
  it("TC-global-reach-10k-014 entryViewParams 가 표의 열여덟 행마다 정한 값을 내고 없는 칸은 키를 두지 않는다", () => {
    expect(cases, "표 행 수").toHaveLength(18);
    expect(new Set(cases.flatMap((row) => (row.expected === null ? [] : [row.expected.entry]))), "표에 나오는 유입 길").toEqual(new Set(["share", "search", "direct", "other"]));

    for (const { row, href, referrer, expected } of cases) {
      const result = entryViewParams({ href, referrer });
      expect.soft(result, `${row} 값`).toStrictEqual(expected);
      for (const key of KEYS) expect.soft(key in (result ?? {}), `${row} ${key} 키가 있는가`).toBe(key in (expected ?? {}));
      expect.soft(Object.keys(result ?? {}).filter((key) => !(KEYS as readonly string[]).includes(key)), `${row} 정하지 않은 키`).toEqual([]);
    }
  });

  it("TC-global-reach-10k-014 유입 길·언어·페이지 종류를 따로 물어도 표와 같다", () => {
    for (const { row, href, referrer, expected } of cases) {
      const { search, pathname } = new URL(href);
      const path: { lang?: string; page_type?: string } = expected ?? E12_PATH;
      expect.soft(classifyEntry({ search, referrer, currentHost: "crossfate.app" }), `${row} 유입 길`).toBe(expected?.entry ?? null);
      expect.soft(entryLang(pathname), `${row} 언어`).toBe(path.lang ?? null);
      expect.soft(entryPageType(pathname), `${row} 페이지 종류`).toBe(path.page_type ?? null);
    }
  });

  it("TC-global-reach-10k-014 구글 국가 도메인은 검색으로 보고 구글의 다른 서비스와 비슷한 이름은 검색으로 보지 않는다", () => {
    for (const referrer of ["https://www.google.de/", "https://google.com.au/", "https://m.google.co.jp/"]) {
      expect.soft(isSearchEngineReferrer(referrer), referrer).toBe(true);
    }
    for (const referrer of ["https://gemini.google.com/", "https://mail.google.com/", "https://notgoogle.com/"]) {
      expect.soft(isSearchEngineReferrer(referrer), referrer).toBe(false);
    }
  });
});
