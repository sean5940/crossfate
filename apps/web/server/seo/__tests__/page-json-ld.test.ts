import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { homeJsonLdBlocks, webPageJsonLdBlock } from "../page-json-ld";
import { publicPageHeading } from "../page-seo";
import type { PublicPage } from "../public-pages";

const state = vi.hoisted(() => ({ released: true }));

vi.mock("../release", () => ({ isIndexingReleased: () => state.released }));

const ORIGIN = "https://crossfate.app";

const COMPARE: PublicPage = {
  key: "compare:saju-vs-thai",
  kind: "compare",
  slug: "saju-vs-thai",
  paths: new Map([
    ["ko", "/compare/saju-vs-thai"],
    ["en", "/en/compare/saju-vs-thai"],
  ]),
  lastModified: null,
};

const ONLY_KO: PublicPage = { ...COMPARE, paths: new Map([["ko", "/compare/saju-vs-thai"]]) };

const FAQ_ITEMS = [{ question: "질문", answer: "답" }];

function typesOf(blocks: readonly string[]): string[] {
  return blocks.map((json) => (JSON.parse(json) as { "@type": string })["@type"]);
}

beforeEach(() => {
  state.released = true;
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN);
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("홈 블록", () => {
  it("표지가 꺼지면 운영 주소가 없어도 던지지 않고 블록을 내지 않는다", () => {
    state.released = false;
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    expect(homeJsonLdBlocks("ko", FAQ_ITEMS)).toEqual([]);
  });

  it("표지가 켜지면 WebSite·Organization·FAQPage 순서로 낸다", () => {
    expect(typesOf(homeJsonLdBlocks("ko", FAQ_ITEMS))).toEqual(["WebSite", "Organization", "FAQPage"]);
  });

  it("질문이 없으면 FAQPage 를 빼고 둘만 낸다", () => {
    expect(typesOf(homeJsonLdBlocks("en", []))).toEqual(["WebSite", "Organization"]);
  });

  it("홈에 그 언어 경로가 없으면 블록을 내지 않는다", () => {
    vi.stubEnv("ENABLED_LOCALES", "ko");
    expect(homeJsonLdBlocks("en", FAQ_ITEMS)).toEqual([]);
  });
});

describe("WebPage 블록", () => {
  it("표지가 꺼지면 운영 주소가 없어도 던지지 않고 null 이다", () => {
    state.released = false;
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    expect(webPageJsonLdBlock(COMPARE, "ko", "설명")).toBeNull();
  });

  it("등록표에 페이지가 없으면 null 이다", () => {
    expect(webPageJsonLdBlock(null, "ko", "설명")).toBeNull();
  });

  it("그 언어판 경로가 없는 페이지는 null 이다", () => {
    expect(webPageJsonLdBlock(ONLY_KO, "en", "설명")).toBeNull();
  });

  it("이름은 h1 글, 주소는 대표 주소, 설명은 넘긴 값이다", () => {
    const block = JSON.parse(webPageJsonLdBlock(COMPARE, "en", "넘긴 설명") ?? "null") as Record<string, unknown>;
    expect(block).toMatchObject({
      "@type": "WebPage",
      name: publicPageHeading(COMPARE, "en"),
      url: `${ORIGIN}/en/compare/saju-vs-thai`,
      inLanguage: "en",
      description: "넘긴 설명",
    });
  });
});
