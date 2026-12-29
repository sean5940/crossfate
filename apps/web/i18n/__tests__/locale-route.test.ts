import { describe, expect, it, vi } from "vitest";

import {
  BROWSER_PRERENDER_HEADERS,
  NEXT_PREFETCH_HEADERS,
  NEXT_RSC_NAV_HEADERS,
} from "../../components/global-launch/__tests__/locale-screens";
import {
  classifyRequest,
  parseLocalePref,
  rankedLanguages,
  resolveLocaleRoute,
  type LocaleRouteInput,
  type OperatorLocale,
} from "../locale-route";
import { isNewyearLocale } from "../newyear-locales";

// `locale-screens.tsx` 가 페이지와 결제 폼을 함께 불러오므로 요청 문맥이 필요한 모듈을 대체한다.
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }));
vi.mock("next/navigation", () => ({
  notFound: vi.fn(),
  redirect: vi.fn(),
  usePathname: () => "/",
  useRouter: () => ({}),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/app/actions", () => ({}));

const KO_EN: readonly OperatorLocale[] = ["ko", "en"];
const DOCUMENT_HEADERS = { "Sec-Fetch-Dest": "document", "Sec-Fetch-Mode": "navigate", Accept: "text/html" };

function decide(path: string, over: Partial<LocaleRouteInput> = {}) {
  return resolveLocaleRoute({
    url: new URL(path, "https://example.test"),
    acceptLanguage: null,
    cookieHeader: null,
    requestKind: "document",
    globalLaunch: true,
    open: KO_EN,
    secure: true,
    ...over,
  });
}

describe("rankedLanguages", () => {
  it("rankedLanguages orders by q then header order", () => {
    expect(rankedLanguages("fr;q=0.5, ko, en;q=0.9, ja;q=0.9")).toEqual(["ko", "en", "ja", "fr"]);
    // q=0, 별표, 범위를 벗어나거나 꼴이 틀린 q, 빈 조각은 뺀다.
    expect(rankedLanguages("ko;q=0, *, en;q=1.5, ja;q=abc, , vi;q=0.1")).toEqual(["vi"]);
    expect(rankedLanguages(null)).toEqual([]);
  });
});

describe("parseLocalePref", () => {
  it("parseLocalePref ignores closed and unknown values", () => {
    expect(parseLocalePref("a=1; cf_locale=en; b=2", KO_EN)).toBe("en");
    for (const value of ["ja", "zh-hans", "xx%20q", "EN", ""]) {
      expect(parseLocalePref(`cf_locale=${value}`, KO_EN), value).toBeNull();
    }
    expect(parseLocalePref("x_cf_locale=en", KO_EN)).toBeNull();
    expect(parseLocalePref(null, KO_EN)).toBeNull();
  });
});

describe("classifyRequest", () => {
  it("classifyRequest treats router prefetch, rsc and browser prerender as non-document", () => {
    const url = new URL("https://example.test/ko");
    expect(classifyRequest(new Headers(NEXT_PREFETCH_HEADERS), url)).toBe("prefetch");
    expect(classifyRequest(new Headers(NEXT_RSC_NAV_HEADERS), url)).toBe("rsc");
    expect(classifyRequest(new Headers(BROWSER_PRERENDER_HEADERS), url)).toBe("prefetch");
    expect(classifyRequest(new Headers(DOCUMENT_HEADERS), url)).toBe("document");
  });

  it("쿼리의 _rsc, 문서가 아닌 Sec-Fetch-Dest, 옛 브라우저의 Accept 를 가른다", () => {
    const url = new URL("https://example.test/ko");
    expect(classifyRequest(new Headers(DOCUMENT_HEADERS), new URL("https://example.test/ko?_rsc=1"))).toBe("rsc");
    expect(classifyRequest(new Headers({ "Sec-Fetch-Dest": "iframe", Accept: "text/html" }), url)).toBe("rsc");
    expect(classifyRequest(new Headers({ Accept: "text/html,*/*" }), url)).toBe("document");
    expect(classifyRequest(new Headers({ Accept: "*/*" }), url)).toBe("rsc");
  });
});

describe("resolveLocaleRoute", () => {
  it("resolveLocaleRoute writes no cookie and no signal for rsc and prefetch requests", () => {
    const cookieHeader = "cf_locale=en";
    expect(decide("/ko/santong", { cookieHeader })).toEqual({
      kind: "pass",
      setCookie: "cf_locale=ko; Path=/; Max-Age=31536000; SameSite=Lax; Secure",
      signal: { kind: "switch", from: "en", to: "ko" },
    });
    for (const requestKind of ["rsc", "prefetch"] as const) {
      expect(decide("/ko/santong", { cookieHeader, requestKind }), requestKind).toEqual({
        kind: "pass",
        setCookie: null,
        signal: null,
      });
      expect(decide("/", { acceptLanguage: "ja-JP", requestKind }), requestKind).toMatchObject({
        kind: "redirect",
        location: "/en",
        signal: null,
      });
    }
  });

  it("뿌리 이동은 쿼리를 지키고 조각을 끝에 붙인다", () => {
    expect(decide("/?ref=x", { acceptLanguage: "ja-JP" })).toMatchObject({
      kind: "redirect",
      location: "/en?ref=x#cf-lr=en.ja",
      headers: { Vary: "Accept-Language, Cookie", "Cache-Control": "private, no-store" },
    });
  });

  // 영어판이 없는 화면이라 옮기면 404 다(ADR-0081).
  it("한국어에만 있는 화면은 영어 쿠키와 영어 브라우저에서도 이동하지 않는다", () => {
    for (const path of ["/omikuji", "/group/a1/checkout"]) {
      expect(decide(path, { acceptLanguage: "en-US" }), path).toEqual({ kind: "pass", setCookie: null, signal: null });
      expect(decide(path, { cookieHeader: "cf_locale=en" }), path).toEqual({
        kind: "pass",
        setCookie: null,
        signal: { kind: "pref_ignored", pref: "en", served: "ko" },
      });
      expect(decide(path, { cookieHeader: "cf_locale=en", requestKind: "rsc" }).kind, path).toBe("pass");
    }
    // 그룹과 들어오기는 영어판이 있다. 결제만 한국어에 있다.
    expect(decide("/group/a1/join", { cookieHeader: "cf_locale=en" })).toMatchObject({ location: "/en/group/a1/join" });
    expect(decide("/taekil?a=1", { cookieHeader: "cf_locale=en" })).toMatchObject({ location: "/en/taekil?a=1" });
    expect(decide("/birth", { acceptLanguage: "en-US" })).toMatchObject({ location: "/en/birth" });
  });

  it("뿌리 밖 주소는 고른 언어를 따르고 정적 주소와 api 는 쿠키가 있어도 이동하지 않는다", () => {
    const cookieHeader = "cf_locale=en";
    expect(decide("/birth?a=1", { cookieHeader, acceptLanguage: "ko" })).toMatchObject({ location: "/en/birth?a=1", signal: null });
    expect(decide("/birth", { cookieHeader: "cf_locale=ko", acceptLanguage: "en" })).toEqual({ kind: "pass", setCookie: null, signal: null });
    for (const path of ["/types/a.webp", "/api/open-step/open", "/_next/static/x.js", "/robots.txt"]) {
      expect(decide(path, { cookieHeader }), path).toEqual({ kind: "pass", setCookie: null, signal: null });
    }
  });

  it("고른 언어가 없으면 뿌리 밖 주소도 브라우저 언어 가운데 열린 언어로 보낸다", () => {
    const open: readonly OperatorLocale[] = ["ko", "en", "ja"];
    const go = (path: string, acceptLanguage: string) => {
      const route = decide(path, { open, acceptLanguage });
      return route.kind === "redirect" ? route.location : route.kind;
    };
    expect(go("/result/abc?a=1", "ja-JP,ja;q=0.9,en;q=0.8")).toBe("/ja/result/abc?a=1");
    expect(go("/guides", "ja")).toBe("/ja/guides");
    expect(go("/legal/privacy", "ja")).toBe("/en/legal/privacy");
    expect(go("/type", "ja")).toBe("/ja/type");
    expect(go("/type", "en")).toBe("/en/type");
    expect(go("/type", "ko,ja;q=0.5")).toBe("pass");
    expect(go("/manse", "ja")).toBe("/ja/manse");
    expect(go("/birth", "en-US,ja;q=0.5")).toBe("/en/birth");
    expect(go("/birth", "th,ja;q=0.5")).toBe("/ja/birth");
    expect(go("/birth", "th")).toBe("/en/birth");
    expect(go("/birth", "fr,ko;q=0.5")).toBe("/en/birth");
    expect(go("/birth", "ko,ja;q=0.5")).toBe("pass");
    // 일본어를 닫으면 전처럼 영어로 보낸다.
    expect(decide("/birth", { acceptLanguage: "ja" })).toMatchObject({ location: "/en/birth" });
  });

  it("닫힌 언어 주소는 이동하지 않고 쿠키를 건드리지 않는다", () => {
    for (const path of ["/ja", "/ja/santong", "/zh-hans/birth"]) {
      expect(decide(path, { cookieHeader: "cf_locale=en", acceptLanguage: "en" }), path).toEqual({
        kind: "pass",
        setCookie: null,
        signal: null,
      });
    }
  });

  it("영어판 스위치가 꺼졌으면 이동하지 않고 고른 언어와 다른 화면임을 신호로만 싣는다", () => {
    expect(decide("/", { globalLaunch: false, cookieHeader: "cf_locale=en", acceptLanguage: "en" })).toEqual({
      kind: "pass",
      setCookie: null,
      signal: { kind: "pref_ignored", pref: "en", served: "ko" },
    });
    expect(decide("/", { globalLaunch: false, acceptLanguage: "en" })).toEqual({ kind: "pass", setCookie: null, signal: null });
  });
});

describe("한국어와 영어에만 있는 화면", () => {
  const SIX: readonly OperatorLocale[] = ["ko", "en", "ja", "zh-hant", "th", "vi"];
  const JA = { open: SIX, cookieHeader: "cf_locale=ja" };
  const TH = { open: SIX, cookieHeader: "cf_locale=th" };

  it("일본어를 고른 방문자를 영어 화면으로 보낸다", () => {
    for (const path of ["/legal/privacy", "/result/a/checkout"]) {
      expect(decide(path, JA), path).toMatchObject({ kind: "redirect", location: `/en${path}` });
    }
    expect(decide("/birth", JA)).toMatchObject({ kind: "redirect", location: "/ja/birth" });
  });

  it("산통은 고른 언어의 화면으로 보낸다", () => {
    for (const path of ["/santong", "/santong/s/abc?utm_source=omikuji_share"]) {
      for (const locale of SIX.slice(1)) {
        expect(decide(path, { open: SIX, cookieHeader: `cf_locale=${locale}` }), `${locale} ${path}`).toMatchObject({ kind: "redirect", location: `/${locale}${path}` });
      }
    }
    // 산통이 일본어에도 있으므로 영어로 열면 언어를 바꾼 것이다.
    expect(decide("/en/santong", JA)).toMatchObject({ setCookie: expect.stringContaining("cf_locale=en") });
  });

  it("해설 글과 유형 목록은 글이 있는 언어면 그 언어로 옮긴다", () => {
    expect(decide("/guides", JA)).toMatchObject({ kind: "redirect", location: "/ja/guides" });
    expect(decide("/guides", TH)).toMatchObject({ kind: "redirect", location: "/th/guides" });
    expect(decide("/type", JA)).toMatchObject({ kind: "redirect", location: "/ja/type" });
    expect(decide("/type", TH)).toMatchObject({ kind: "redirect", location: "/th/type" });
  });

  it("신년 운세는 번역이 있는 언어면 그 언어로, 없으면 영어로 보낸다", () => {
    for (const locale of SIX.slice(1)) {
      const served = isNewyearLocale(locale) ? locale : "en";
      for (const path of ["/newyear", "/newyear/ddi/goat", "/newyear/family"]) {
        const decision = decide(path, { open: SIX, cookieHeader: `cf_locale=${locale}` });
        expect(decision, `${locale} ${path}`).toMatchObject({ kind: "redirect", location: `/${served}${path}` });
      }
    }
  });

  it("신년 화면은 여섯 언어에 모두 있어 영어로 열면 언어를 바꾼 것이다", () => {
    for (const locale of SIX.slice(2)) {
      const decision = decide("/en/newyear", { open: SIX, cookieHeader: `cf_locale=${locale}` });
      expect(decision, locale).toMatchObject({ setCookie: expect.stringContaining("cf_locale=en") });
    }
  });

  it("영어로 대신 보는 동안 고른 언어를 바꾸지 않는다", () => {
    expect(decide("/en/legal/privacy", JA)).toEqual({ kind: "pass", setCookie: null, signal: null });
    expect(decide("/en/legal/privacy", TH)).toEqual({ kind: "pass", setCookie: null, signal: null });
    // 고른 언어에도 있는 화면을 영어로 열면 언어를 바꾼 것이다.
    expect(decide("/en/guides", TH)).toMatchObject({ setCookie: expect.stringContaining("cf_locale=en") });
    expect(decide("/en/birth", JA)).toMatchObject({ setCookie: expect.stringContaining("cf_locale=en") });
    expect(decide("/en/legal/privacy", { open: SIX, cookieHeader: "cf_locale=ko" })).toMatchObject({
      setCookie: expect.stringContaining("cf_locale=en"),
    });
  });

  it("고른 언어가 없는 첫 방문은 브라우저 언어로 대신 보기를 가르고 en 을 심지 않는다", () => {
    const first = (path: string, acceptLanguage: string | null) => decide(path, { open: SIX, acceptLanguage });
    const nothing = { kind: "pass", setCookie: null, signal: null };
    for (const lang of ["th-TH,th;q=0.9,en;q=0.8", "zh-TW", "zh-HK"]) {
      for (const path of ["/en/legal/terms", "/en/legal/privacy"]) expect(first(path, lang), `${lang} ${path}`).toEqual(nothing);
    }
    for (const path of ["/en/year/2027", "/en/what-to-call"]) expect(first(path, "vi-VN"), path).toEqual(nothing);
    expect(first("/en/legal/privacy", "ja-JP")).toEqual(nothing);
    // 자기 언어에 있는 화면을 영어로 열었거나, 영어·한국어 브라우저거나, 열린 언어가 없는 브라우저면 전처럼 en 이다.
    const cases: [string, string | null][] = [["/en/lunar", "ja-JP"], ["/en/newyear", "th-TH"], ["/en/year/2027", "zh-TW"], ["/en/what-to-call", "th-TH"], ["/en/lunar", "en-US"], ["/en/lunar", "ko-KR"], ["/en/lunar", "fr-FR"], ["/en/lunar", null]];
    for (const [path, lang] of cases) {
      expect(first(path, lang), `${lang} ${path}`).toMatchObject({ setCookie: expect.stringContaining("cf_locale=en"), signal: null });
    }
    // 닫힌 언어의 브라우저도 전처럼 en 이다.
    expect(decide("/en/lunar", { acceptLanguage: "th-TH" })).toMatchObject({ setCookie: expect.stringContaining("cf_locale=en") });
  });
});
