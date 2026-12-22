import { TYPE_KEYS } from "@crossfate/axes";
import { typeNames } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { fmt } from "@/i18n/format";
import { getMessages } from "@/i18n/messages";

import { getGuideArticles } from "../../guides/guide-source";
import { GUIDE_UI_COPY } from "../../guides/guide-ui-copy";
import { publicPageHeading, publicPageTitle } from "../page-seo";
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

  it("영어 판은 없어서 제목과 h1 을 구하면 던진다", () => {
    expect(() => publicPageTitle(TYPE_INDEX, "en")).toThrow();
    expect(() => publicPageHeading(TYPE_INDEX, "en")).toThrow();
  });
});

describe("산통 뽑기 페이지 제목", () => {
  const OMIKUJI: PublicPage = { key: "omikuji", kind: "omikuji", slug: null, paths: new Map(), lastModified: null };
  const DRAW_TITLE = "흔들어 뽑는 오늘의 운세";

  it("한국어 페이지 제목에는 서비스 이름 꼬리가 붙고 h1 은 꼬리가 없다", () => {
    expect(publicPageTitle(OMIKUJI, "ko")).toBe(`${DRAW_TITLE} | 교차운세`);
    expect(publicPageHeading(OMIKUJI, "ko")).toBe(DRAW_TITLE);
  });

  it("영어 판은 없어서 제목과 h1 을 구하면 던진다", () => {
    expect(() => publicPageTitle(OMIKUJI, "en")).toThrow();
    expect(() => publicPageHeading(OMIKUJI, "en")).toThrow();
  });
});

describe("유형 페이지 제목", () => {
  const typeKey = TYPE_KEYS[0]!;
  const TYPE_PAGE: PublicPage = { key: `type:${typeKey}`, kind: "type", slug: null, paths: new Map(), lastModified: null };

  it("한국어 제목은 유형 이름 뒤에 사주 일간과 별자리를 붙인 풀이 제목에 사이트 이름 꼬리가 붙는다", () => {
    const name = typeNames("ko")[typeKey]!.name;
    expect(publicPageTitle(TYPE_PAGE, "ko")).toMatch(new RegExp(`^${name}: 사주 일간 [가-힣]{2}·[가-힣]+자리 유형 풀이 - 교차운세$`));
  });

  it("영어 제목은 영어 유형 페이지 메타 제목 문구 그대로다", () => {
    const { ui } = getMessages("en");
    expect(publicPageTitle(TYPE_PAGE, "en")).toBe(fmt(ui.typePage.metaTitle, { name: typeNames("en")[typeKey]!.name }));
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
