import { describe, expect, it } from "vitest";

import type { SupportedLocale } from "../../../i18n/config";
import {
  birthInputPath,
  findGuide,
  guideAvailability,
  guideIndexLinkLang,
  guideIndexPath,
  guidePath,
  resolveGuideLocation,
} from "../guide-routing";
import type { GuideArticle, GuideLang } from "../guide-types";

function article(slug: string, lang: GuideLang): GuideArticle {
  return {
    slug,
    lang,
    title: `${lang} ${slug}`,
    summary: "요약",
    shortAnswer: "짧은 답",
    targetQuery: `${lang} ${slug}`,
    datePublished: "2026-11-02",
    dateModified: "2026-11-09",
    body: [{ kind: "paragraph", text: "본문" }],
  };
}

const PAIR_KO_EN = [article("pair", "ko"), article("pair", "en"), article("ko-only", "ko"), article("en-only", "en")];
const SLUGS = ["pair", "ko-only", "en-only", "none", null] as const;
const ALL_LOCALES = ["ko", "en", "ja", "zh-hant", "zh-hans", "th", "vi", "id", "ar"] as const;

type Judgment = "render" | "not_found" | `/${string}`;

function judge(articles: readonly GuideArticle[], locale: string, slug: string | null, enabled: readonly SupportedLocale[]): Judgment {
  const result = resolveGuideLocation(locale, slug, guideAvailability(articles), enabled);
  return result.kind === "redirect" ? (result.to as Judgment) : result.kind;
}

// 켜진 언어마다 slug 다섯(위 SLUGS 순서)의 기대 판정이다. 켜지지 않은 언어는 모두 not_found 다.
const EXPECTED: Record<string, Partial<Record<string, readonly Judgment[]>>> = {
  ko: { ko: ["render", "render", "not_found", "not_found", "render"] },
  "ko,en": {
    ko: ["render", "render", "/en/guides/en-only", "not_found", "render"],
    en: ["render", "/guides/ko-only", "render", "not_found", "render"],
  },
  "ko,en,ja": {
    ko: ["render", "render", "/en/guides/en-only", "not_found", "render"],
    en: ["render", "/guides/ko-only", "render", "not_found", "render"],
    ja: ["/en/guides/pair", "/guides/ko-only", "/en/guides/en-only", "not_found", "/en/guides"],
  },
};

describe("해설 글 언어판 판정", () => {
  for (const [name, expectedByLocale] of Object.entries(EXPECTED)) {
    const enabled = name.split(",") as SupportedLocale[];
    it(`켜진 언어가 ${name} 이면 아홉 언어 모두 판정 표대로 나온다`, () => {
      const problems: string[] = [];
      for (const locale of ALL_LOCALES) {
        SLUGS.forEach((slug, index) => {
          const expected = expectedByLocale[locale]?.[index] ?? "not_found";
          const actual = judge(PAIR_KO_EN, locale, slug, enabled);
          if (actual !== expected) problems.push(`${locale} ${slug ?? "(목록)"}: ${actual} (기대 ${expected})`);
        });
      }
      expect(problems).toEqual([]);
    });
  }

  it("영어 글이 한 편도 없으면 일본어 목록과 글은 한국어판으로 이동한다", () => {
    const koOnly = [article("a", "ko")];
    expect(judge(koOnly, "ja", null, ["ko", "en", "ja"])).toBe("/guides");
    expect(judge(koOnly, "ja", "a", ["ko", "en", "ja"])).toBe("/guides/a");
  });

  it("글이 한 편도 없는 언어의 목록은 글이 있는 다른 언어 목록으로 이동한다", () => {
    expect(judge([article("a", "en")], "ko", null, ["ko", "en"])).toBe("/en/guides");
  });

  it("어느 언어에도 글이 없으면 목록은 찾을 수 없음으로 판정한다", () => {
    expect(judge([], "ko", null, ["ko", "en", "ja"])).toBe("not_found");
    expect(judge([], "ja", null, ["ko", "en", "ja"])).toBe("not_found");
  });

  it("영어를 켜지 않은 설정에서 일본어를 켜면 영어판 대신 한국어판으로 이동한다", () => {
    expect(judge(PAIR_KO_EN, "ja", "pair", ["ko", "ja"])).toBe("/guides/pair");
  });
});

describe("해설 글 주소와 목록 링크", () => {
  it("한국어 주소에는 접두어가 없고 영어 주소에는 /en 이 붙는다", () => {
    expect([guidePath("ko", "pair"), guideIndexPath("ko"), birthInputPath("ko")]).toEqual(["/guides/pair", "/guides", "/birth"]);
    expect([guidePath("en", "pair"), guideIndexPath("en"), birthInputPath("en")]).toEqual(["/en/guides/pair", "/en/guides", "/en/birth"]);
  });

  it("언어와 slug 가 모두 맞는 글만 찾는다", () => {
    expect(findGuide(PAIR_KO_EN, "ko", "ko-only")?.slug).toBe("ko-only");
    expect(findGuide(PAIR_KO_EN, "en", "ko-only")).toBeNull();
  });

  it("홈 링크는 글이 있는 한국어·영어에서만 그 언어를 돌려준다", () => {
    expect(guideIndexLinkLang("ko", PAIR_KO_EN)).toBe("ko");
    expect(guideIndexLinkLang("en", PAIR_KO_EN)).toBe("en");
    expect(guideIndexLinkLang("en", [article("a", "ko")])).toBeNull();
    expect(guideIndexLinkLang("ja", PAIR_KO_EN)).toBeNull();
    expect(guideIndexLinkLang("ko", [])).toBeNull();
  });
});
