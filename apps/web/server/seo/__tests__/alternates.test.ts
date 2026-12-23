import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { alternatesMetadata, pageAlternates } from "../alternates";
import type { SiteLocale } from "../locales";
import type { PublicPage } from "../public-pages";
import { SiteOriginError } from "../site-origin";

const state = vi.hoisted(() => ({ released: true }));

vi.mock("../release", () => ({ isIndexingReleased: () => state.released }));

const ORIGIN = "https://crossfate.app";

function pageOf(paths: [SiteLocale, string][]): PublicPage {
  return { key: "test", kind: "type", slug: "x", paths: new Map(paths), lastModified: null };
}

const PAIR = pageOf([["ko", "/type/a"], ["en", "/en/type/b"]]);

beforeEach(() => {
  state.released = true;
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("대표 주소와 대체 주소", () => {
  it("한국어·영어 짝 페이지는 어느 언어판에서 불러도 같은 대체 주소 집합을 낸다", () => {
    const expected = { ko: `${ORIGIN}/type/a`, en: `${ORIGIN}/en/type/b`, "x-default": `${ORIGIN}/type/a` };
    expect(pageAlternates(PAIR, "ko").languages).toEqual(expected);
    expect(pageAlternates(PAIR, "en").languages).toEqual(expected);
  });

  it("대표 주소는 부른 언어판의 절대 주소다", () => {
    expect(pageAlternates(PAIR, "en").canonical).toBe(`${ORIGIN}/en/type/b`);
  });

  it("홈의 한국어 대표 주소는 끝 슬래시를 지킨다", () => {
    expect(pageAlternates(pageOf([["ko", "/"], ["en", "/en"]]), "ko").canonical).toBe(`${ORIGIN}/`);
  });

  it("영어 경로만 있는 페이지는 x-default 를 내지 않는다", () => {
    expect(pageAlternates(pageOf([["en", "/en/guides/a"]]), "en").languages).toEqual({ en: `${ORIGIN}/en/guides/a` });
  });

  it("한국어 경로만 있는 페이지는 ko 와 x-default 만 낸다", () => {
    expect(pageAlternates(pageOf([["ko", "/legal/terms"]]), "ko").languages).toEqual({
      ko: `${ORIGIN}/legal/terms`,
      "x-default": `${ORIGIN}/legal/terms`,
    });
  });

  it("만세력·오늘의 일진·택일은 대표 주소만 내고 대체 주소를 내지 않는다", () => {
    const page: PublicPage = { key: "date_tool:manse", kind: "date_tool", slug: "manse", paths: new Map([["ko", "/manse"]]), lastModified: null };
    expect(pageAlternates(page, "ko")).toEqual({ canonical: `${ORIGIN}/manse`, languages: {} });
  });

  it("경로가 없는 언어판으로 부르면 던진다", () => {
    expect(() => pageAlternates(pageOf([["ko", "/legal/terms"]]), "en")).toThrow();
  });
});

describe("표지에 따른 alternates 메타", () => {
  it("표지가 켜져 있으면 대표 주소와 대체 주소를 낸다", () => {
    expect(alternatesMetadata(PAIR, "ko")).toEqual({
      canonical: `${ORIGIN}/type/a`,
      languages: { ko: `${ORIGIN}/type/a`, en: `${ORIGIN}/en/type/b`, "x-default": `${ORIGIN}/type/a` },
    });
  });

  it("표지가 꺼져 있으면 운영 주소가 없어도 던지지 않고 빈 객체를 낸다", () => {
    state.released = false;
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    expect(alternatesMetadata(PAIR, "ko")).toEqual({});
  });

  it("표지가 켜져 있어도 등록표에 없는 언어판이면 던지지 않고 빈 객체를 낸다", () => {
    expect(alternatesMetadata(PAIR, "ja")).toEqual({});
  });

  it("표지가 켜져 있는데 운영 주소가 없으면 SiteOriginError 를 던진다", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    expect(() => alternatesMetadata(PAIR, "ko")).toThrow(SiteOriginError);
  });
});
