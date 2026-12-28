import { readFileSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import { SUPPORTED_LOCALES } from "@/i18n/config";

import { hreflangOf, isSiteLocale } from "../locales";
import { absoluteUrl, getSiteOrigin, SiteOriginError } from "../site-origin";
import { ADSENSE_ACCOUNT_META, siteVerificationMetadata } from "../verification";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("운영 주소", () => {
  it.each([
    ["없음", undefined],
    ["빈 문자열", ""],
    ["ftp 주소", "ftp://x"],
    ["주소가 아닌 글자", "not a url"],
  ])("NEXT_PUBLIC_SITE_URL 이 %s 이면 SiteOriginError 를 던진다", (_label, value) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", value);
    expect(() => getSiteOrigin()).toThrow(SiteOriginError);
  });

  it("경로·쿼리·끝 슬래시가 붙은 값은 origin 만 낸다", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app/a/b?x=1/");
    expect(getSiteOrigin()).toBe("https://crossfate.app");
  });

  it("홈 경로의 절대 주소는 끝 슬래시를 지킨다", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
    expect(absoluteUrl("/")).toBe("https://crossfate.app/");
    expect(absoluteUrl("/en")).toBe("https://crossfate.app/en");
  });

  it("슬래시로 시작하지 않는 경로는 던진다", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
    expect(() => absoluteUrl("en")).toThrow();
  });
});

describe("언어 상수", () => {
  it("지원 언어 아홉 개의 hreflang 태그를 낸다", () => {
    const tags = SUPPORTED_LOCALES.map((l) => hreflangOf(l));
    expect(tags).toEqual(["ko", "en", "ja", "zh-Hant", "zh-Hans", "th", "vi", "id", "ar"]);
  });

  it("화면이 있는 여섯 언어만 검색에 내놓는 언어로 본다", () => {
    expect(isSiteLocale("en")).toBe(true);
    expect(isSiteLocale("ja")).toBe(true);
    expect(isSiteLocale("id")).toBe(false);
  });
});

describe("소유 확인 메타", () => {
  it("구글·네이버 값이 둘 다 있으면 둘 다 낸다", () => {
    expect(siteVerificationMetadata({ GOOGLE_SITE_VERIFICATION: "g1", NAVER_SITE_VERIFICATION: "n1" })).toEqual({
      google: "g1",
      other: { "naver-site-verification": "n1" },
    });
  });

  it("네이버 값만 있으면 네이버만 낸다", () => {
    expect(siteVerificationMetadata({ NAVER_SITE_VERIFICATION: "n1" })).toEqual({
      other: { "naver-site-verification": "n1" },
    });
  });

  it("구글 값이 공백뿐이면 구글을 빼고 앞뒤 공백은 자른다", () => {
    expect(siteVerificationMetadata({ GOOGLE_SITE_VERIFICATION: "  ", NAVER_SITE_VERIFICATION: " n1 " })).toEqual({
      other: { "naver-site-verification": "n1" },
    });
  });

  it("둘 다 비었거나 없으면 undefined 다", () => {
    expect(siteVerificationMetadata({ GOOGLE_SITE_VERIFICATION: "", NAVER_SITE_VERIFICATION: undefined })).toBeUndefined();
  });

  it("애드센스 표지의 번호가 ads.txt 의 게시자 번호와 같다", () => {
    const adsTxt = readFileSync(new URL("../../../public/ads.txt", import.meta.url), "utf8");
    const publisher = /^google\.com, (pub-\d{16}), DIRECT/.exec(adsTxt)?.[1];
    expect(ADSENSE_ACCOUNT_META).toEqual({ "google-adsense-account": `ca-${publisher}` });
  });
});
