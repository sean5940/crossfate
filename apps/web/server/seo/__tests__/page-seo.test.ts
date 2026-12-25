import { TYPE_KEYS } from "@crossfate/axes";
import { typeNames } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import type { AppLocale } from "@/i18n/config";

import { getGuideArticles } from "../../guides/guide-source";
import { GUIDE_UI_COPY } from "../../guides/guide-ui-copy";
import { DDI_SLUGS } from "../../newyear/constants";
import { dateToolPageDescription, newyearDdiPageDescription, newyearFamilyPageDescription, publicPageHeading, publicPageTitle } from "../page-seo";
import type { PublicPage } from "../public-pages";

const COMPARE: PublicPage = {
  key: "compare:saju-vs-thai",
  kind: "compare",
  slug: "saju-vs-thai",
  paths: new Map(),
  lastModified: null,
};

describe("비교 페이지 제목", () => {
  it("한국어 제목은 화면 h1 글과 같이 쉼표 뒤에 공백 없이 질문이 이어진다", () => {
    expect(publicPageHeading(COMPARE, "ko")).toBe("사주와 태국 점성술,무엇이 다른가");
  });

  it("영어 제목도 짝 제목과 질문 사이에 공백이 없다", () => {
    expect(publicPageHeading(COMPARE, "en")).toMatch(/:What's the difference\?$/);
  });
});

describe("유형 허브 페이지 제목", () => {
  const TYPE_INDEX: PublicPage = { key: "type_index", kind: "type_index", slug: null, paths: new Map(), lastModified: null };
  const HUB_TITLE = "사주·별자리·수비학·태국 점성술로 본 32가지 유형";

  it("한국어 페이지 제목과 h1 은 허브 제목 문구다", () => {
    expect(publicPageTitle(TYPE_INDEX, "ko")).toBe(HUB_TITLE);
    expect(publicPageHeading(TYPE_INDEX, "ko")).toBe(HUB_TITLE);
  });

  it("자료가 없는 언어는 제목과 h1 을 구하면 던진다", () => {
    expect(() => publicPageTitle(TYPE_INDEX, "zh-hans" as AppLocale)).toThrow();
    expect(() => publicPageHeading(TYPE_INDEX, "zh-hans" as AppLocale)).toThrow();
  });
});

describe("산통 뽑기 페이지 제목", () => {
  const OMIKUJI: PublicPage = { key: "omikuji", kind: "omikuji", slug: null, paths: new Map(), lastModified: null };
  const DRAW_TITLE = "흔들어 뽑는 오늘의 운세";

  it("한국어 페이지 제목에는 서비스 이름 꼬리가 붙고 h1 은 꼬리가 없다", () => {
    expect(publicPageTitle(OMIKUJI, "ko")).toBe(`${DRAW_TITLE} | 교차운세`);
    expect(publicPageHeading(OMIKUJI, "ko")).toBe(DRAW_TITLE);
  });

  it("영어 페이지 제목에는 Santong 과 서비스 이름이 있고 h1 은 화면 제목이다", () => {
    expect(publicPageTitle(OMIKUJI, "en")).toBe("Santong: Shake a Korean Fortune Stick, Free | Crossfate");
    expect(publicPageHeading(OMIKUJI, "en")).toBe("Shake a Korean fortune stick");
  });

  it("산통 화면이 없는 언어는 제목과 h1 을 구하면 던진다", () => {
    expect(() => publicPageTitle(OMIKUJI, "id")).toThrow();
    expect(() => publicPageHeading(OMIKUJI, "id")).toThrow();
  });
});

describe("만세력·오늘의 일진·택일 페이지 제목", () => {
  const dateTool = (tool: string): PublicPage => ({ key: `date_tool:${tool}`, kind: "date_tool", slug: tool, paths: new Map(), lastModified: null });

  it.each([
    ["manse", "만세력", "무료 만세력, 사주팔자와 오행·대운표 보기"],
    ["iljin", "오늘의 일진", "오늘의 일진, 오늘 간지와 음력 날짜"],
    ["taekil", "택일", "이사·결혼·개업 택일, 내 사주에 맞는 날 고르기"],
  ])("%s 의 제목은 검색에서 뜻이 통하는 글에 서비스 이름 꼬리가 붙고 h1 은 이름만 낸다", (tool, name, title) => {
    expect(publicPageTitle(dateTool(tool), "ko")).toBe(`${title} · 교차운세`);
    expect(publicPageHeading(dateTool(tool), "ko")).toBe(name);
  });

  it("영어 제목은 검색에서 뜻이 통하는 글이고 화면이 없는 언어로 구하면 던진다", () => {
    expect(publicPageTitle(dateTool("manse"), "en")).toBe("Saju Calculator: Free Korean Four Pillars Chart · Crossfate");
    expect(publicPageHeading(dateTool("manse"), "en")).toBe("Saju Calculator");
    expect(() => publicPageTitle(dateTool("manse"), "ar")).toThrow();
  });

  it("검색 설명은 셋이 서로 다르고 저마다 무료임을 밝힌다", () => {
    const descriptions = (["manse", "iljin", "taekil"] as const).map((tool) => dateToolPageDescription(tool, "ko"));
    expect(new Set(descriptions).size).toBe(3);
    for (const text of descriptions) expect(text).toContain("무료");
  });
});

describe("띠별 신년 운세 페이지 제목", () => {
  const ddi = (slug: string): PublicPage => ({ key: `newyear_ddi:${slug}`, kind: "newyear_ddi", slug, paths: new Map(), lastModified: null });

  it("한국어 제목·h1·설명에 해와 띠 이름이 들어간다", () => {
    expect(publicPageTitle(ddi("rat"), "ko")).toBe("2027년 쥐띠 운세, 1960~2020년생 태어난 해별 풀이 · 교차운세");
    expect(publicPageHeading(ddi("rat"), "ko")).toBe("2027 쥐띠 운세");
    expect(newyearDdiPageDescription("rat", "ko")).toBe(
      "2027 정미년 쥐띠의 한 해 운세와 삼재 여부, 1960·1972·1984·1996·2008·2020년생 쥐띠의 나이를 무료로 확인하세요.",
    );
  });

  it("영어 제목·h1·설명은 영어 띠 이름을 쓰고 한글이 없다", () => {
    expect(publicPageTitle(ddi("goat"), "en")).toBe("2027 Goat (Yang) Fortune by Birth Year, 1955 to 2027 | Crossfate");
    expect(publicPageHeading(ddi("goat"), "en")).toBe("2027 Goat (Yang) Fortune");
    for (const slug of DDI_SLUGS) expect(newyearDdiPageDescription(slug, "en")).not.toMatch(/[가-힣]/);
  });

  it("두 언어 열두 띠의 제목 24개와 설명 24개가 저마다 다르다", () => {
    const locales = ["ko", "en"] as const;
    expect(new Set(locales.flatMap((l) => DDI_SLUGS.map((s) => publicPageTitle(ddi(s), l)))).size).toBe(24);
    expect(new Set(locales.flatMap((l) => DDI_SLUGS.map((s) => newyearDdiPageDescription(s, l)))).size).toBe(24);
  });

  it("모르는 띠 이름이면 던진다", () => {
    expect(() => publicPageTitle(ddi("cat"), "ko")).toThrow();
  });
});

describe("가족 띠·삼재 화면 제목", () => {
  const page: PublicPage = { key: "newyear_family", kind: "newyear_family", slug: null, paths: new Map(), lastModified: null };

  it("두 언어의 제목과 h1 이 정해져 있고 영어에는 한글이 없다", () => {
    expect(publicPageTitle(page, "ko")).toBe("2027 가족 띠와 삼재 한눈에 보기 · 교차운세");
    expect(publicPageHeading(page, "ko")).toBe("가족 띠와 삼재 한눈에 보기");
    expect(publicPageTitle(page, "en")).toBe("Family Zodiac Signs and Samjae in 2027 | Crossfate");
    expect(publicPageHeading(page, "en")).toBe("Family signs and samjae");
    expect(newyearFamilyPageDescription("en")).not.toMatch(/[가-힣]/);
  });

  it.each(["ja", "zh-hant", "th", "vi"] as const)("%s 신년 화면의 제목·h1·설명은 저마다 다르고 한글이 없다", (locale) => {
    const texts = [page, ...DDI_SLUGS.map((slug): PublicPage => ({ ...page, key: `newyear_ddi:${slug}`, kind: "newyear_ddi", slug }))].flatMap(
      (each) => [publicPageTitle(each, locale), publicPageHeading(each, locale)],
    );
    const descriptions = [newyearFamilyPageDescription(locale), ...DDI_SLUGS.map((slug) => newyearDdiPageDescription(slug, locale))];
    expect(new Set([...texts, ...descriptions]).size).toBe(39);
    for (const text of [...texts, ...descriptions]) {
      expect(text).not.toMatch(/[가-힣]/);
      expect(text).not.toMatch(/\{\w+\}/);
      // 띠 이름은 「돼지띠」처럼 부르는 말까지 붙어 들어온다. 틀에 그 말을 또 적으면 겹친다.
      expect(text.replaceAll(" ", "")).not.toMatch(/(\u5e74|\u5c6c|ปี|tuổi)\1/i);
    }
  });

  it("화면이 없는 언어면 던진다", () => {
    expect(() => publicPageTitle(page, "zh-hans" as AppLocale)).toThrow();
    expect(() => publicPageHeading(page, "zh-hans" as AppLocale)).toThrow();
  });
});

describe("유형 페이지 제목", () => {
  const typeKey = TYPE_KEYS[0]!;
  const TYPE_PAGE: PublicPage = { key: `type:${typeKey}`, kind: "type", slug: null, paths: new Map(), lastModified: null };

  it("한국어 제목은 유형 이름 뒤에 사주 일간과 별자리를 붙인 풀이 제목에 사이트 이름 꼬리가 붙는다", () => {
    const name = typeNames("ko")[typeKey]!.name;
    expect(publicPageTitle(TYPE_PAGE, "ko")).toMatch(new RegExp(`^${name}: 사주 일간 [가-힣]{2}·[가-힣]+자리 유형 풀이 - 교차운세$`));
  });

  it("영어 제목은 유형 이름 뒤에 일간과 별자리를 붙인 꼴이다", () => {
    const name = typeNames("en")[typeKey]!.name;
    expect(publicPageTitle(TYPE_PAGE, "en")).toMatch(new RegExp(`^${name}: [A-Z][a-z]+ Day Master and [A-Z][a-z]+`));
  });
});

describe("해설 글 목록과 글의 페이지 제목", () => {
  const GUIDE_INDEX: PublicPage = { key: "guide_index", kind: "guide_index", slug: null, paths: new Map(), lastModified: null };

  it("목록 제목은 그 언어 해설 문구의 목록 제목과 같다", () => {
    expect(publicPageTitle(GUIDE_INDEX, "ko")).toBe(GUIDE_UI_COPY.ko.indexTitle);
    expect(publicPageTitle(GUIDE_INDEX, "en")).toBe(GUIDE_UI_COPY.en.indexTitle);
  });

  it("글 제목은 그 언어판 글의 title 과 같다", () => {
    const article = getGuideArticles().find((a) => a.lang === "en")!;
    const page: PublicPage = { key: `guide:${article.slug}`, kind: "guide", slug: article.slug, paths: new Map(), lastModified: null };
    expect(publicPageTitle(page, "en")).toBe(article.title);
  });

  it("그 언어판이 없는 글 이름이면 던진다", () => {
    const page: PublicPage = { key: "guide:no-such-guide", kind: "guide", slug: "no-such-guide", paths: new Map(), lastModified: null };
    expect(() => publicPageTitle(page, "ko")).toThrow();
  });
});
