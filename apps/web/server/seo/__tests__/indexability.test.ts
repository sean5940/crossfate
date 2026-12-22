import { describe, expect, it } from "vitest";

import {
  checkHreflangSet,
  checkSitemapUrl,
  hreflangLinksOf,
  runIndexCheck,
  type ResponseView,
} from "../indexability";

const ORIGIN = "https://crossfate.app";

function alternate(hreflang: string, path: string): string {
  return `<link rel="alternate" hrefLang="${hreflang}" href="${ORIGIN}${path}"/>`;
}

function view(path: string, head = "", overrides: Partial<ResponseView> = {}): ResponseView {
  return {
    url: `${ORIGIN}${path}`,
    status: 200,
    headers: {},
    html: `<html><head><link rel="canonical" href="${ORIGIN}${path}"/>${head}</head><body></body></html>`,
    ...overrides,
  };
}

const PAIR = alternate("ko", "/a") + alternate("en", "/en/a") + alternate("x-default", "/a");

const reasons = (problems: readonly { reason: string }[]) => problems.map((p) => p.reason);

describe("checkSitemapUrl", () => {
  it("200 이고 canonical 이 자기 주소 하나면 문제가 없다", () => {
    expect(checkSitemapUrl(view("/a"))).toEqual([]);
  });

  it("홈의 끝 슬래시 차이는 같은 주소로 본다", () => {
    expect(checkSitemapUrl(view("/", "", { url: ORIGIN }))).toEqual([]);
  });

  it("200 이 아니면 status 한 줄만 낸다", () => {
    expect(reasons(checkSitemapUrl(view("/a", "", { status: 404, html: "" })))).toEqual(["status"]);
  });

  it("robots 메타와 응답 헤더의 noindex 를 잡고 속성 순서를 가리지 않는다", () => {
    expect(reasons(checkSitemapUrl(view("/a", '<meta content="NOINDEX, nofollow" name="robots">')))).toEqual(["noindex"]);
    expect(reasons(checkSitemapUrl(view("/a", "", { headers: { "x-robots-tag": "noindex" } })))).toEqual(["noindex"]);
    expect(checkSitemapUrl(view("/a", '<meta name="robots" content="index, follow">'))).toEqual([]);
  });

  it("none 과 googlebot 메타도 색인 막힘으로 보고 미리보기 none 은 통과시킨다", () => {
    expect(reasons(checkSitemapUrl(view("/a", '<meta name="googlebot" content="noindex">')))).toEqual(["noindex"]);
    for (const rule of ["none", "googlebot: none", "noarchive, none"]) {
      expect(reasons(checkSitemapUrl(view("/a", "", { headers: { "x-robots-tag": rule } }))), rule).toEqual(["noindex"]);
    }
    expect(checkSitemapUrl(view("/a", '<meta name="robots" content="index, max-image-preview:none">'))).toEqual([]);
  });

  it("canonical 이 없거나 둘이거나 다른 주소면 잡는다", () => {
    const none = view("/a", "", { html: "<head></head>" });
    const two = view("/a", `<link rel="canonical" href="${ORIGIN}/a">`);
    const other = view("/a", "", { html: `<link href='${ORIGIN}/b' rel='canonical'>` });
    for (const v of [none, two, other]) expect(reasons(checkSitemapUrl(v))).toEqual(["canonical"]);
  });

  it("주석과 script 안의 태그는 세지 않는다", () => {
    const head = `<!-- <meta name="robots" content="noindex"> --><script>"<link rel='canonical' href='/b'>"</script>`;
    expect(checkSitemapUrl(view("/a", head))).toEqual([]);
  });
});

describe("hreflang", () => {
  it("대체 언어 링크를 문서 순서로 내고 엔티티를 푼다", () => {
    expect(hreflangLinksOf('<link rel="alternate" hreflang="en" href="/en?a=1&amp;b=2"><link rel="alternate" type="x" href="/rss">')).toEqual([
      { hreflang: "en", href: "/en?a=1&b=2" },
    ]);
  });

  it("서로 가리키면 문제가 없다", () => {
    const views = [view("/a", PAIR), view("/en/a", PAIR)];
    expect(checkHreflangSet(new Map(views.map((v) => [v.url, v])))).toEqual([]);
  });

  it("되가리키지 않는 대상과 404 대상을 나눠 잡는다", () => {
    const oneWay = [view("/a", PAIR), view("/en/a")];
    expect(reasons(checkHreflangSet(new Map(oneWay.map((v) => [v.url, v]))))).toEqual(["hreflang_return"]);
    const gone = [view("/a", PAIR), view("/en/a", "", { status: 404, html: "" })];
    expect(reasons(checkHreflangSet(new Map(gone.map((v) => [v.url, v]))))).toEqual(["hreflang_status"]);
  });
});

describe("runIndexCheck", () => {
  it("사이트맵 주소와 대체 언어 대상을 한 번씩만 받고 두 판정을 함께 낸다", async () => {
    const pages = new Map([view("/a", PAIR), view("/en/a")].map((v) => [v.url, v]));
    const seen: string[] = [];
    const problems = await runIndexCheck({
      sitemapUrls: [`${ORIGIN}/a`, `${ORIGIN}/gone`, `${ORIGIN}/a`],
      fetcher: async (url) => {
        seen.push(url);
        return pages.get(url) ?? { url, status: 404, headers: {}, html: "" };
      },
    });
    expect([...seen].sort()).toEqual([`${ORIGIN}/a`, `${ORIGIN}/en/a`, `${ORIGIN}/gone`]);
    expect(problems.map((p) => [p.reason, p.url])).toEqual([
      ["status", `${ORIGIN}/gone`],
      ["hreflang_return", `${ORIGIN}/a`],
    ]);
  });
});
