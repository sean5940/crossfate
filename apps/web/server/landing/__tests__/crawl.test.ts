// @vitest-environment node
import { describe, expect, it } from "vitest";

import { capturingLandingDataset, htmlResponse, landingRequest, throwingLandingDataset } from "@/test-support/landing";

import { CRAWL_BLOB_FIELDS, crawlPathOf, crawlerNameOf, recordCrawl } from "../crawl";

const YETI = "Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd)";
const GOOGLE = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";

function visit(path: string, userAgent: string, cf?: Record<string, unknown>) {
  return landingRequest({ url: `https://crossfate.app${path}`, headers: { "user-agent": userAgent }, cf });
}

describe("로봇 이름 읽기", () => {
  it("검색·미리보기·AI 로봇의 이름을 알아본다", () => {
    expect(crawlerNameOf(YETI)).toBe("naver");
    expect(crawlerNameOf(GOOGLE)).toBe("google");
    expect(crawlerNameOf("Mediapartners-Google")).toBe("google-ads");
    expect(crawlerNameOf("Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) Mobile Safari/537.36 (compatible; AdsBot-Google-Mobile; +http://www.google.com/mobile/adsbot.html)")).toBe("google-ads");
    expect(crawlerNameOf("Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)")).toBe("bing");
    expect(crawlerNameOf("facebookexternalhit/1.1; kakaotalk-scrap/1.0; +https://devtalk.kakao.com/t/scrap/33984")).toBe("kakao");
  });

  it("사람의 브라우저와 이름을 모르는 로봇, 빈 값은 null 이다", () => {
    expect(crawlerNameOf(IPHONE)).toBeNull();
    expect(crawlerNameOf("SomeUnknownBot/1.0")).toBeNull();
    expect(crawlerNameOf(null)).toBeNull();
  });
});

describe("주소 줄이기", () => {
  it("공개 쪽은 그대로 적는다", () => {
    expect(crawlPathOf("/", "ko")).toBe("/");
    expect(crawlPathOf("/en", "en")).toBe("/en");
    expect(crawlPathOf("/newyear/ddi/rat", "ko")).toBe("/newyear/ddi/rat");
    expect(crawlPathOf("/ja/guides/day-master", "ja")).toBe("/ja/guides/day-master");
    expect(crawlPathOf("/sitemap.xml", "ko")).toBe("/sitemap.xml");
    expect(crawlPathOf("/en/bell", "en")).toBe("/en/bell");
  });

  it.each([
    ["/result/abc123", "ko", "/result/*"],
    ["/en/match/abc123", "en", "/en/match/*"],
    ["/invite/abc123", "ko", "/invite/*"],
    ["/group/abc123", "ko", "/group/*"],
    ["/newyear/r/v1.token", "ko", "/newyear/r/*"],
    ["/ja/santong/result/2026-12-25/3", "ja", "/ja/santong/result/*"],
    ["/santong/s/abc123", "ko", "/santong/s/*"],
    ["/omikuji/s/abc123", "ko", "/omikuji/s/*"],
    ["/en/omikuji/result/2026-12-25/3", "en", "/en/omikuji/result/*"],
    ["/bell/abc123", "ko", "/bell/*"],
    ["/bell/wish", "ko", "/bell/*"],
    ["/wish/Zx81Random_Key-9", "ko", "/wish/*"],
    ["/en/wish/Zx81Random_Key-9", "en", "/en/wish/*"],
    ["/zh-hant/wish/Zx81Random_Key-9", "zh-hant", "/zh-hant/wish/*"],
  ])("아이디나 결과가 드는 %s 는 앞부분만 남긴다", (path, locale, expected) => {
    expect(crawlPathOf(path, locale)).toBe(expected);
  });

  it("아주 긴 주소는 120자까지만 적는다", () => {
    expect(crawlPathOf(`/${"a".repeat(400)}`, "ko")).toHaveLength(120);
  });
});

describe("로봇 방문 적기", () => {
  it("네이버 로봇이 읽은 쪽을 여섯 칸으로 적고 쿼리는 싣지 않는다", () => {
    const dataset = capturingLandingDataset();
    recordCrawl(visit("/age?birth=1990", YETI, { verifiedBotCategory: "Search Engine Crawler" }), htmlResponse(), dataset);
    expect(CRAWL_BLOB_FIELDS).toEqual(["crawler", "verified", "status", "path_group", "locale", "path"]);
    expect(dataset.points()).toEqual([{ blobs: ["naver", "1", "200", "other", "ko", "/age"], indexes: ["naver"], doubles: [] }]);
  });

  it("이름만 로봇이고 Cloudflare 가 확인하지 못했으면 0 으로 적는다", () => {
    const dataset = capturingLandingDataset();
    recordCrawl(visit("/en/manse", GOOGLE), htmlResponse({ status: 404 }), dataset);
    expect(dataset.points()[0]?.blobs).toEqual(["google", "0", "404", "other", "en", "/en/manse"]);
  });

  it("사람의 요청과 운영이 아닌 주소는 적지 않는다", () => {
    const dataset = capturingLandingDataset();
    recordCrawl(visit("/age", IPHONE), htmlResponse(), dataset);
    recordCrawl(
      landingRequest({ url: "https://crossfate-preview.example.workers.dev/age", headers: { "user-agent": YETI } }),
      htmlResponse(),
      dataset,
    );
    expect(dataset.points()).toEqual([]);
  });

  it("바인딩이 없거나 쓰기가 실패해도 던지지 않는다", () => {
    expect(() => recordCrawl(visit("/age", YETI), htmlResponse(), null)).not.toThrow();
    expect(() => recordCrawl(visit("/age", YETI), htmlResponse(), throwingLandingDataset())).not.toThrow();
  });
});
