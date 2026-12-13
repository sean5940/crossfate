// @vitest-environment node
/**
 * 색인 조건 판정 함수를 손으로 만든 HTML·XML·robots 글로 본다 (ADR-0064 6절 필수 게이트 시험).
 * 함수마다 참·거짓 쌍을 둔다. robots.txt 와 사이트맵 꼴은 앱의 `buildRobots`·`buildSitemap` 결과로도 한 번 맞춰 본다.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  canonicalOf,
  checkHomeVerification,
  checkRobots,
  checkSitemapUrl,
  classifyLink,
  extractSameSiteLinks,
  hasNoindex,
  parseRobotsTxt,
  robotsTxtFromRules,
  sitemapLocs,
  sitemapXmlFromEntries,
  type ResponseView,
} from "../indexability";
import { isPrivatePath } from "../public-pages";
import { buildRobots, privateDisallowPaths } from "../robots-rules";

const ORIGIN = "https://crossfate.app";

function page(head: string, body = "", status = 200, headers: Record<string, string> = {}): ResponseView {
  return { status, headers, html: `<!DOCTYPE html><html><head>${head}</head><body>${body}</body></html>` };
}

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN);
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("색인 판정 함수", () => {
  it("indexability helpers parse robots, sitemap, canonical and noindex", () => {
    // noindex: 메타 둘·헤더 하나는 참, nofollow 만 있거나 아무것도 없으면 거짓.
    expect(hasNoindex(page('<meta name="robots" content="noindex, follow"/>'))).toBe(true);
    expect(hasNoindex(page('<meta content="NOINDEX" name="googlebot">'))).toBe(true);
    expect(hasNoindex(page("", "", 200, { "x-robots-tag": "noindex" }))).toBe(true);
    expect(hasNoindex(page('<meta name="robots" content="index, nofollow"/>'))).toBe(false);
    expect(hasNoindex(page('<meta name="description" content="noindex 라는 낱말"/>'))).toBe(false);
    expect(hasNoindex(page(""))).toBe(false);

    // canonical: 첫 link 의 href, 없으면 null.
    expect(canonicalOf(page(`<link rel="canonical" href="${ORIGIN}/type"/><link rel="canonical" href="${ORIGIN}/x"/>`).html)).toBe(`${ORIGIN}/type`);
    expect(canonicalOf(page('<link rel="alternate" hreflang="en" href="/en"/>').html)).toBeNull();

    // 사이트맵: buildSitemap 결과를 Next 꼴 XML 로 쓰고 다시 읽으면 주소가 같은 순서로 나온다. urlset 이 없으면 빈 배열.
    const xml = sitemapXmlFromEntries([
      { url: `${ORIGIN}/`, alternates: { languages: { ko: `${ORIGIN}/`, en: `${ORIGIN}/en` } } },
      { url: `${ORIGIN}/guides/a&b`, lastModified: "2026-12-01" },
    ]);
    expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
    expect(sitemapLocs(xml)).toEqual([`${ORIGIN}/`, `${ORIGIN}/guides/a&b`]);
    expect(sitemapLocs("<html><loc>https://x</loc></html>")).toEqual([]);

    // robots.txt: Next 꼴(User-Agent 대문자 A)을 다시 읽는다. * 밖 묶음의 Disallow 는 넣지 않는다.
    const robotsText = robotsTxtFromRules(buildRobots());
    expect(robotsText).toContain("User-Agent: *\nAllow: /\nDisallow: /result/\n");
    const parsed = parseRobotsTxt(robotsText);
    expect(parsed.sitemapLines).toEqual([`${ORIGIN}/sitemap.xml`]);
    expect(parsed.disallowForStar).toEqual([...privateDisallowPaths()]);
    const mixed = parseRobotsTxt("User-agent: GPTBot\nDisallow: /secret/\n\nuser-agent: *\ndisallow: /result/\nSitemap: a\nSitemap: b\n");
    expect(mixed).toEqual({ sitemapLines: ["a", "b"], disallowForStar: ["/result/"] });

    // 첫 화면 링크: 같은 사이트만, 쿼리·# 를 떼고 중복 없이 문서 순서로.
    const home =
      '<a href="/birth?start=group">a</a><a href="/omikuji">b</a><a href="/birth#x">c</a>' +
      `<a href="${ORIGIN}/type">d</a><a href="https://other.example/x">e</a><a href="mailto:a@b.c">f</a><a href="//cdn.example/x">g</a>`;
    expect(extractSameSiteLinks(page("", home).html, ORIGIN)).toEqual(["/birth", "/omikuji", "/type"]);

    // 링크 판정: 네 상태.
    const inMap = new Set([`${ORIGIN}/omikuji`]);
    expect(classifyLink("/omikuji", inMap, ORIGIN, false)).toBe("in_sitemap");
    expect(classifyLink("/birth", inMap, ORIGIN, true)).toBe("noindex");
    expect(classifyLink("/omikuji", inMap, ORIGIN, true)).toBe("both");
    expect(classifyLink("/birth", inMap, ORIGIN, false)).toBe("neither");

    // 사이트맵 주소 하나: 정상이면 빈 배열, noindex·다른 canonical·상태를 문제로.
    const url = `${ORIGIN}/type`;
    expect(checkSitemapUrl(url, page(`<link rel="canonical" href="${url}"/>`))).toEqual([]);
    // Next 는 루트 canonical 을 끝 슬래시 없이 낸다. 사이트맵의 `${ORIGIN}/` 과 같은 주소로 본다.
    expect(checkSitemapUrl(`${ORIGIN}/`, page(`<link rel="canonical" href="${ORIGIN}"/>`))).toEqual([]);
    expect(checkSitemapUrl(url, page(`<link rel="canonical" href="${url}/"/>`)).map((p) => p.reason)).toEqual(["canonical"]);
    expect(checkSitemapUrl(url, page("")).map((p) => p.reason)).toEqual(["canonical"]);
    expect(checkSitemapUrl(url, page(`<meta name="robots" content="noindex"/><link rel="canonical" href="${ORIGIN}/"/>`)).map((p) => p.reason)).toEqual(["noindex", "canonical"]);
    expect(checkSitemapUrl(url, page("", "", 404)).map((p) => p.reason)).toEqual(["status"]);

    // robots 검사: 맞는 글이면 빈 배열. 사이트맵 줄 둘·빠진 Disallow·사이트맵 안 비공개 주소를 문제로.
    const expected = [...privateDisallowPaths()];
    expect(checkRobots(parsed, `${ORIGIN}/sitemap.xml`, expected, [`${ORIGIN}/`])).toEqual([]);
    const broken = checkRobots(
      { sitemapLines: ["a", "b"], disallowForStar: ["/result/"] },
      `${ORIGIN}/sitemap.xml`,
      expected,
      [`${ORIGIN}/en/match/x`, `${ORIGIN}/type`],
    );
    expect(broken.map((p) => `${p.reason} ${p.url}`)).toEqual([
      `robots_sitemap_line ${ORIGIN}/sitemap.xml`,
      "robots_disallow /match/",
      "robots_disallow /invite/",
      "robots_disallow /en/result/",
      "robots_disallow /en/match/",
      "robots_disallow /en/invite/",
      `private_in_sitemap ${ORIGIN}/en/match/x`,
    ]);

    // 사이트맵 안 비공개 주소 판정은 isPrivatePath 와 같다.
    for (const path of ["/result/a", "/en/match/b", "/zh-hant/invite/c", "/resultx", "/type/result", "/", "/ja"]) {
      const flagged = checkRobots({ sitemapLines: ["s"], disallowForStar: [] }, "s", [], [ORIGIN + path]).length > 0;
      expect(flagged, path).toBe(isPrivatePath(path));
    }

    // 소유 확인: 둘이 하나씩 값이 있으면 빈 배열. 빠짐·빈 값·두 개는 문제.
    const google = '<meta name="google-site-verification" content="g"/>';
    const naver = '<meta name="naver-site-verification" content="n"/>';
    expect(checkHomeVerification(page(google + naver).html)).toEqual([]);
    expect(checkHomeVerification(page(google).html).map((p) => p.url)).toEqual(["naver-site-verification"]);
    expect(checkHomeVerification(page(google + google + '<meta name="naver-site-verification" content=" "/>').html)).toHaveLength(2);
    expect(checkHomeVerification(page("", google + naver).html)).toHaveLength(2);
  });
});
