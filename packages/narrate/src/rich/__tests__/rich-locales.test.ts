import { TYPE_KEYS } from "@crossfate/axes";
import { describe, expect, it, vi } from "vitest";

import { JUDGMENT_AUDIT, judgmentNameOf } from "../../audit/judgment-audit";
import { SUBTYPE_SENTENCES } from "../../subtypes/subtype-sentences";
import { TYPE_PAGE_FIXES, TYPE_PAGE_SECTIONS, typePageFixTargets, typePageOverlaps } from "../../subtypes/type-page-fixes";
import { RICH_LOCALES, isNarrateLocale } from "../locales";
import { RICH_SENTENCES } from "../sentence-packs";
import { RICH_TIMING } from "../timing-packs";

vi.setConfig({ testTimeout: 60_000 });

/** 잎 글마다 `[경로, 글]` 을 낸다. */
function leaves(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (value === null || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([key, child]) => leaves(child, `${path}/${key}`));
}

const HANGUL = /[가-힣ㄱ-ㅎㅏ-ㅣ]/;

describe.each(RICH_LOCALES)("%s 결과 문장 자료", (locale) => {
  const texts = leaves({ ...RICH_SENTENCES[locale], timing: RICH_TIMING[locale] });

  it("빈 글과 한글이 남은 글과 앞뒤 공백이 없다", () => {
    expect(texts.length).toBeGreaterThan(1900);
    expect(texts.filter(([, text]) => text.trim() === "" || text !== text.trim() || HANGUL.test(text))).toEqual([]);
  });

  it("세부형 문장은 유형·세부형·구획마다 한국어와 같은 개수다", () => {
    for (const typeKey of TYPE_KEYS) {
      const own = SUBTYPE_SENTENCES[locale][typeKey];
      const ko = SUBTYPE_SENTENCES.ko[typeKey];
      expect(own?.length, typeKey).toBe(ko?.length);
      ko?.forEach((set, index) => {
        expect(own?.[index]?.personality.length, `${typeKey} ${index}`).toBe(set.personality.length);
        expect(own?.[index]?.wealth.length, `${typeKey} ${index}`).toBe(set.wealth.length);
      });
    }
  });

  it("세부형 문장끼리 같은 문장이 없다", () => {
    const all = TYPE_KEYS.flatMap((typeKey) => (SUBTYPE_SENTENCES[locale][typeKey] ?? []).flatMap((set) => [...set.personality, ...set.wealth]));
    expect(all.length).toBeGreaterThan(0);
    expect(new Set(all).size).toBe(all.length);
  });

  it("유형 화면의 새 문장은 겹치는 자리 전부에 있고 그 밖의 자리에는 없다", () => {
    const targets = typePageFixTargets(locale).map(({ typeKey, section, index }) => `${typeKey}/${section}/${index}`);
    const written = TYPE_KEYS.flatMap((typeKey) =>
      TYPE_PAGE_SECTIONS.flatMap((section) =>
        Object.keys(TYPE_PAGE_FIXES[locale]?.[typeKey]?.[section] ?? {}).map((index) => `${typeKey}/${section}/${index}`),
      ),
    );
    expect(targets.length).toBeGreaterThan(0);
    expect(written.sort()).toEqual([...targets].sort());
  });

  it("유형 화면 문장끼리도 세부형 문장과도 겹치지 않는다", () => {
    expect(typePageOverlaps().filter((overlap) => overlap.locale === locale)).toEqual([]);
  });

  it("시기 문장과 연령대·영역 문장의 칸이 다른 자료 언어와 같다", () => {
    const shape = (l: (typeof RICH_LOCALES)[number]) =>
      leaves({ decades: RICH_SENTENCES[l].decades, domains: RICH_SENTENCES[l].domains, timing: RICH_TIMING[l] })
        .map(([path]) => path)
        // 쓰면 안 되는 낱말은 언어마다 개수가 다르다.
        .filter((path) => !path.includes("currentPhaseWords"));
    expect(shape(locale)).toEqual(shape("ja"));
  });

  it("화면에 이름이 나오는 대조표 줄마다 판정 이름이 있다", () => {
    for (const row of JUDGMENT_AUDIT) {
      // 네 기둥 줄은 결과 화면의 출처 줄에 나오지 않는다.
      if (row.area === "pillars") continue;
      const name = judgmentNameOf(row, locale) ?? "";
      expect(name, row.name).not.toBe("");
      expect(HANGUL.test(name), `${row.name} ${name}`).toBe(false);
    }
  });
});

describe("결과 문장 자료가 있는 언어", () => {
  it("한국어·영어와 자료를 넣은 언어만 참이다", () => {
    for (const locale of ["ko", "en", ...RICH_LOCALES]) expect(isNarrateLocale(locale)).toBe(true);
    const without = ["th", "vi", "zh-hant"].filter((locale) => !RICH_LOCALES.some((rich) => rich === locale));
    for (const locale of [...without, "toString", ""]) expect(isNarrateLocale(locale)).toBe(false);
  });
});
