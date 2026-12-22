/** 유입 판정 순수 함수의 단위 시험 (ADR-0076 2.5·6절) */
import { describe, expect, it } from "vitest";
import {
  classifyEntry,
  entryBeaconStep,
  entryLang,
  entryPageType,
  entryViewParams,
  isSearchEngineReferrer,
  SEARCH_ENGINE_HOSTS,
} from "../entry-source";

const HOST = "crossfate.app";

describe("유입 판정", () => {
  it("entry classification share > search > direct > other, same host is null", () => {
    const google = "https://www.google.com/";
    expect(classifyEntry({ search: "?share=match", referrer: google, currentHost: HOST })).toBe("share");
    expect(classifyEntry({ search: "?share=zzz", referrer: google, currentHost: HOST })).toBe("search");
    expect(classifyEntry({ search: "", referrer: "", currentHost: HOST })).toBe("direct");
    expect(classifyEntry({ search: "", referrer: "https://t.co/abc", currentHost: HOST })).toBe("other");
    expect(classifyEntry({ search: "", referrer: "주소 아님", currentHost: HOST })).toBe("other");
    // 우리 화면에서 넘어온 것은 표지가 있어도 유입이 아니다
    expect(classifyEntry({ search: "?share=match", referrer: `https://${HOST}/ko`, currentHost: HOST })).toBeNull();
  });

  it("search engine referrers include google ccTLDs and exclude gemini.google.com", () => {
    const yes = ["google.com", "www.google.co.kr", "www.google.com.hk", "m.google.de", ...SEARCH_ENGINE_HOSTS];
    for (const host of yes) expect(isSearchEngineReferrer(`https://${host}/`), host).toBe(true);
    const no = [
      "gemini.google.com",
      "mail.google.com",
      "notgoogle.com",
      "google.com.evil.example",
      "google.evil.example",
      "blog.naver.com",
    ];
    for (const host of no) expect(isSearchEngineReferrer(`https://${host}/`), host).toBe(false);
    expect(isSearchEngineReferrer("https://M.Search.Naver.com/search?q=a")).toBe(true);
    expect(isSearchEngineReferrer("android-app://com.google.android.googlequicksearchbox/")).toBe(true);
    expect(isSearchEngineReferrer("android-app://com.google.android.gm/")).toBe(false);
    expect(isSearchEngineReferrer("")).toBe(false);
  });

  it("언어와 페이지 종류를 경로에서 읽고 모르는 것은 null 이다", () => {
    expect(["/", "/ko", "/en/type", "/ja/type", "/compare/a"].map(entryLang)).toEqual(["ko", "ko", "en", null, "ko"]);
    const types = {
      "/": "home",
      "/en": "home",
      "/ko/guides/a": "guide",
      "/ko/system/saju": "system",
      "/compare/a": "compare",
      "/en/type/x": "type",
      "/ko/omikuji": "omikuji",
      "/ko/result/a": "result",
      "/match/a": "result",
      "/ko/group/a": "result",
      "/ko/invite/a": "result",
      "/ko/privacy": null,
      "/ko/typeface": null,
    };
    for (const [path, type] of Object.entries(types)) expect(entryPageType(path), path).toBe(type);
  });

  it("정하지 못한 칸은 키를 두지 않는다", () => {
    expect(entryViewParams({ href: `https://${HOST}/ja/privacy`, referrer: "" })).toStrictEqual({ entry: "direct" });
    expect(entryViewParams({ href: `https://${HOST}/en/omikuji?share=omikuji`, referrer: "" })).toStrictEqual({
      entry: "share",
      lang: "en",
      page_type: "omikuji",
    });
    expect(entryViewParams({ href: `https://${HOST}/ko`, referrer: `https://${HOST}/` })).toBeNull();
    expect(entryViewParams({ href: "주소 아님", referrer: "" })).toBeNull();
  });

  it("entry beacon step waits on null consent and drops on denied", () => {
    const params = { entry: "direct" } as const;
    expect(entryBeaconStep({ consent: null, alreadySent: false, params })).toBe("wait");
    expect(entryBeaconStep({ consent: "denied", alreadySent: false, params })).toBe("drop");
    expect(entryBeaconStep({ consent: "granted", alreadySent: false, params })).toBe("send");
    expect(entryBeaconStep({ consent: "granted", alreadySent: true, params })).toBe("drop");
    expect(entryBeaconStep({ consent: null, alreadySent: false, params: null })).toBe("drop");
    expect(entryBeaconStep({ consent: "granted", alreadySent: false, params: null })).toBe("drop");
  });
});
