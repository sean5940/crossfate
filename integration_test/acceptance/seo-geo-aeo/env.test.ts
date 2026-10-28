// @vitest-environment node
/**
 * seo-geo-aeo 인수 테스트가 기대는 지원 모듈을 확인하는 파일이다.
 * 상수와 공개 주소 조립(pp·expectedPublicUrls), RFC 9309 robots 판정을 본다.
 */

import { describe, expect, it } from "vitest";

import { COMPARE_PATHS, OFF_LOCALES, OFF_LOCALES_JA, PROD_ORIGIN, ROBOTS_UAS, SYSTEM_PATHS, TYPE_NAMES, TYPE_SLUGS } from "./support/constants";
import { expectedPublicUrls, pp } from "./support/public-urls";
import { robotsAllows, robotsSitemaps } from "./support/robots";

describe("env: 상수", () => {
  it("env: 유형 이름은 언어마다 32개이고 주소 조각에 중복이 없다", () => {
    expect(TYPE_NAMES.ko).toHaveLength(32);
    expect(TYPE_NAMES.en).toHaveLength(32);
    expect(new Set(TYPE_SLUGS.ko).size).toBe(32);
    expect(new Set(TYPE_SLUGS.en).size).toBe(32);
  });

  it("env: 영어 유형 이름의 공백은 하이픈이 되고 한국어 이름은 퍼센트 인코딩된다", () => {
    expect(TYPE_SLUGS.en[0]).toBe("Cloudstride-Hawk");
    expect(TYPE_SLUGS.ko[0]).toBe(encodeURIComponent("구름을-딛는-매"));
  });

  it("env: 꺼진 언어 목록은 일곱 개이고 ja 를 켜면 여섯 개가 남는다", () => {
    expect(OFF_LOCALES).toHaveLength(7);
    expect(OFF_LOCALES_JA).toHaveLength(6);
    expect(OFF_LOCALES_JA).not.toContain("ja");
  });

  it("env: 체계 4개·비교 6개·robots 판정 대상 10개를 담는다", () => {
    expect(SYSTEM_PATHS).toHaveLength(4);
    expect(COMPARE_PATHS).toHaveLength(6);
    expect(ROBOTS_UAS).toHaveLength(10);
  });
});

describe("env: 공개 경로 도우미", () => {
  it("env: 한국어 홈은 슬래시이고 영어 유형 경로에는 en 접두가 붙는다", () => {
    expect(pp("ko", "")).toBe("/");
    expect(pp("ko", "/type/x")).toBe("/type/x");
    expect(pp("en", "/type/x")).toBe("/en/type/x");
  });

  it("env: 한국어 기대 주소의 유형 항목은 32개이고 전체에 중복이 없다", () => {
    const urls = expectedPublicUrls(["ko"], []);
    expect(urls.filter((u) => u.includes("/type/"))).toHaveLength(32);
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("env: 해설 글을 뺀 한국어 기대 주소는 46개이고 영어는 약관 없이 43개다", () => {
    const withoutGuides = (urls: string[]) => urls.filter((u) => !u.includes("/guides"));
    expect(withoutGuides(expectedPublicUrls(["ko"], []))).toHaveLength(46);
    expect(withoutGuides(expectedPublicUrls(["en"], []))).toHaveLength(43);
  });

  it("env: 해설 글 목록과 그 언어 글만 기대 주소에 더해진다", () => {
    const article = (slug: string, lang: "ko" | "en") => ({
      slug,
      lang,
      title: "",
      summary: "",
      shortAnswer: "",
      targetQuery: "",
      datePublished: "",
      dateModified: "",
      body: [],
    });
    const urls = expectedPublicUrls(["ko", "en"], [article("a", "ko"), article("b", "en")]);
    expect(urls).toContain(`${PROD_ORIGIN}/guides/a`);
    expect(urls).not.toContain(`${PROD_ORIGIN}/guides/b`);
    expect(urls).toContain(`${PROD_ORIGIN}/en/guides/b`);
    expect(urls).toContain(`${PROD_ORIGIN}/en/guides`);
  });

  it("env: 켜지지 않은 언어는 유형 항목 없이 홈·체계·비교만 낸다", () => {
    const urls = expectedPublicUrls(["ja"], []);
    expect(urls).toHaveLength(1 + 4 + 6);
    expect(urls).toContain(`${PROD_ORIGIN}/ja`);
  });
});

describe("env: robotsAllows", () => {
  it("env: 이름이 맞는 묶음이 있으면 * 묶음보다 그것을 따른다", () => {
    const text = "User-agent: *\nDisallow: /\n\nUser-agent: GPTBot\nAllow: /\n";
    expect(robotsAllows(text, "gptbot", "/guides")).toBe(true);
    expect(robotsAllows(text, "Googlebot", "/guides")).toBe(false);
  });

  it("env: 더 긴 접두 규칙이 이긴다", () => {
    const text = "User-agent: *\nDisallow: /a\nAllow: /a/b\n";
    expect(robotsAllows(text, "*", "/a/b/c")).toBe(true);
    expect(robotsAllows(text, "*", "/a/x")).toBe(false);
  });

  it("env: 접두 길이가 같으면 Allow 가 이긴다", () => {
    const text = "User-agent: *\nDisallow: /x\nAllow: /x\n";
    expect(robotsAllows(text, "*", "/x/y")).toBe(true);
  });

  it("env: 빈 Disallow 이거나 규칙 없는 묶음은 전부 허용한다", () => {
    expect(robotsAllows("User-agent: *\nDisallow:\n", "*", "/anything")).toBe(true);
    expect(robotsAllows("User-agent: *\n", "*", "/anything")).toBe(true);
  });

  it("env: 연속한 User-agent 줄은 한 묶음이고 Sitemap 줄은 판정에서 빠진다", () => {
    const text = "User-agent: GPTBot\nUser-agent: CCBot\nDisallow: /p\nSitemap: https://a.example/sitemap.xml\n";
    expect(robotsAllows(text, "CCBot", "/p/1")).toBe(false);
    expect(robotsAllows(text, "GPTBot", "/p/1")).toBe(false);
    expect(robotsSitemaps(text)).toEqual(["https://a.example/sitemap.xml"]);
  });
});
