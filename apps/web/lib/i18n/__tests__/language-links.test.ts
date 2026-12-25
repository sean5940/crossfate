import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { listPublicPages } from "@/server/seo/public-pages";

import { languageLinksFor } from "../language-links";

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("languageLinksFor", () => {
  it("language links carry hreflang only for registry pairs", () => {
    for (const page of listPublicPages()) {
      const ko = page.paths.get("ko");
      const en = page.paths.get("en");
      if (ko !== undefined && en !== undefined) {
        expect(languageLinksFor(ko)).toEqual([{ locale: "en", href: en, hreflang: "en" }]);
        expect(languageLinksFor(en)).toEqual([{ locale: "ko", href: ko, hreflang: "ko" }]);
      } else if (ko !== undefined) {
        expect(languageLinksFor(ko)).toEqual([{ locale: "en", href: "/en", hreflang: null }]);
      }
    }
    expect(languageLinksFor("/ko/santong")).toEqual([{ locale: "en", href: "/en/santong", hreflang: "en" }]);
    expect(languageLinksFor("/ko/type")).toEqual([{ locale: "en", href: "/en/type", hreflang: "en" }]);
    for (const path of ["/birth", "/ko/result/abc"]) {
      expect(languageLinksFor(path), path).toEqual([{ locale: "en", href: "/en", hreflang: null }]);
    }
  });

  it("/ko 접두어와 끝 슬래시가 붙어도 짝을 찾고 인코딩 여부를 가리지 않는다", () => {
    expect(languageLinksFor("/ko/system/saju/")).toEqual([{ locale: "en", href: "/en/system/saju", hreflang: "en" }]);
    const type = listPublicPages().find((p) => p.kind === "type");
    const ko = type?.paths.get("ko") ?? "";
    expect(languageLinksFor(decodeURIComponent(ko))).toEqual(languageLinksFor(encodeURI(decodeURIComponent(ko))));
    expect(languageLinksFor("/type/%E0%A4%A")).toEqual([{ locale: "en", href: "/en", hreflang: null }]);
  });

  it("짝이 없는 해설·체계·비교 주소는 그 언어 해설 목록으로 보낸다", () => {
    for (const path of ["/guides/nope", "/system/nope", "/compare/nope"]) {
      expect(languageLinksFor(path)).toEqual([{ locale: "en", href: "/en/guides", hreflang: null }]);
    }
    expect(languageLinksFor("/en/guides/nope")).toEqual([{ locale: "ko", href: "/guides", hreflang: null }]);
  });

  it("영어가 꺼지면 한국어 화면에 링크가 없다", () => {
    expect(languageLinksFor("/system/saju", { ENABLED_LOCALES: "ko" })).toEqual([]);
  });
});
