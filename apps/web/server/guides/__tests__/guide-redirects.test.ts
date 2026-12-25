import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { GuideArticle, GuideLang } from "../guide-types";

const mode = vi.hoisted(() => ({ released: true, articles: [] as unknown[] }));

vi.mock("../../seo/release", () => ({ isIndexingReleased: () => mode.released }));
vi.mock("../guide-source", () => ({ getGuideArticles: () => mode.articles }));

import nextConfig from "../../../next.config";
import { santongRedirects } from "@/server/omikuji/santong-redirects";
import { buildGuideRedirects, guideRedirectFor, guideRedirectsForConfig } from "../guide-redirects";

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

const ARTICLES = [article("pair", "ko"), article("pair", "en"), article("ko-only", "ko"), article("en-only", "en")];
const ENV_KO_EN = { ENABLED_LOCALES: "ko,en" };
const ENV_KO_EN_JA = { ENABLED_LOCALES: "ko,en,ja" };

beforeEach(() => {
  mode.released = true;
  mode.articles = ARTICLES;
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("해설 글 언어판 영구 이동 규칙", () => {
  it("켜진 언어를 한국어만, 한국어·영어, 일본어까지로 늘리면 규칙이 0개, 2개, 6개가 된다", () => {
    const counts = [["ko"], ["ko", "en"], ["ko", "en", "ja"]].map(
      (enabled) => buildGuideRedirects({ articles: ARTICLES, enabled: enabled as ("ko" | "en" | "ja")[] }).length,
    );
    expect(counts).toEqual([0, 2, 6]);
  });

  it("한국어 쪽 규칙의 도착지는 영어 주소이고 영어 쪽 규칙의 도착지는 접두어 없는 한국어 주소다", () => {
    const rules = buildGuideRedirects({ articles: ARTICLES, enabled: ["ko", "en"] });
    expect(rules).toEqual([
      { source: "/guides/en-only", destination: "/en/guides/en-only", permanent: true },
      { source: "/en/guides/ko-only", destination: "/guides/ko-only", permanent: true },
    ]);
  });

  it("규칙의 source 는 켜진 언어를 늘려도 서로 겹치지 않는다", () => {
    const rules = buildGuideRedirects({ articles: ARTICLES, enabled: ["ko", "en", "ja"] });
    expect(new Set(rules.map((r) => r.source)).size).toBe(rules.length);
  });

  it("끝 빗금이 붙은 글 주소도 같은 이동 결과를 낸다", () => {
    expect(guideRedirectFor("/ja/guides/pair/", ENV_KO_EN_JA)).toEqual({ status: 308, location: "/en/guides/pair" });
    expect(guideRedirectFor("/ja/guides/pair", ENV_KO_EN_JA)).toEqual({ status: 308, location: "/en/guides/pair" });
  });

  it("규칙에 없는 주소와 글 아래 더 깊은 주소는 이동하지 않는다", () => {
    expect(guideRedirectFor("/type/x", ENV_KO_EN)).toBeNull();
    expect(guideRedirectFor("/guides/a/b", ENV_KO_EN)).toBeNull();
  });

  it("공개 표지가 닫혀 있으면 설정 규칙은 비고 어느 주소도 이동하지 않는다", () => {
    mode.released = false;
    expect(guideRedirectsForConfig(ENV_KO_EN_JA)).toEqual([]);
    expect(guideRedirectFor("/ja/guides/pair", ENV_KO_EN_JA)).toBeNull();
  });
});

describe("next.config 의 redirects()", () => {
  it("호스트 이동 규칙 넷 뒤에 옛 뽑기 주소, 해를 적지 않은 달력 주소, 해설 글 규칙을 차례로 붙인다", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en,ja");
    const all = await nextConfig.redirects?.();
    const guide = guideRedirectsForConfig(ENV_KO_EN_JA);
    // 합친 글 규칙 8개(한국어는 접두어 있는 주소까지 넷, 영어·일본어 둘씩)와 언어판 규칙 6개다.
    expect(guide.length).toBe(8 + 6);
    expect(all?.length).toBe(4 + 6 + 3 + 14);
    expect(all?.slice(0, 4).every((r) => "has" in r && r.destination.startsWith("https://crossfate.app/"))).toBe(true);
    expect(all?.slice(4, 10)).toEqual(santongRedirects());
    // 달력은 해마다 옮겨 갈 주소라 영구 이동이 아니다.
    expect(all?.slice(10, 13)).toEqual([
      { source: "/calendar", destination: "/calendar/2027", permanent: false },
      { source: "/en/calendar", destination: "/en/calendar/2027", permanent: false },
      { source: "/ja/calendar", destination: "/ja/calendar/2027", permanent: false },
    ]);
    expect(all?.slice(13)).toEqual(guide);
  });
});
