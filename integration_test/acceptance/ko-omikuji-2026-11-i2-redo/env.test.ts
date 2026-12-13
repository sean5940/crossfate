// @vitest-environment node
/**
 * ko-omikuji-2026-11-i2-redo 인수 시험이 기대는 환경과 지원 모듈을 확인한다.
 * 환경 값이 운영 값인지, metadata 를 Next 꼴의 머리로 옮기는지, 가짜 fetcher 가 기록·응답하는지 본다.
 * 이 에픽 판정 함수의 결과는 보지 않는다(plan-qa-07).
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { CHECK_USER_AGENTS, ENV_OPS, GOOGLE_TOKEN, NAVER_TOKEN, ORIGIN, SITEMAP_URL, VERIFICATION_ENV, stubOpsEnv } from "./support/constants";
import { fakeFetcher, healthyResponses, keyOf, rejectSitemapForCurl } from "./support/fetcher";
import { documentHtml, headHtml, headMetaContents, pageMetadata } from "./support/response-view";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("env: 운영 환경 값", () => {
  it("env: 운영 주소·색인 표지·켜진 언어·전역 출시 값이 운영 빌드가 채우는 값과 같다", () => {
    expect(ENV_OPS).toEqual({ NEXT_PUBLIC_SITE_URL: "https://crossfate.app", SEO_GEO_AEO_INDEXING: "on", ENABLED_LOCALES: "ko,en", GLOBAL_LAUNCH: "on" });
    expect(SITEMAP_URL).toBe("https://crossfate.app/sitemap.xml");
  });

  it("env: stubOpsEnv 는 운영 값을 넣고 소유 확인 두 값을 비우며 넘긴 값이 덮는다", () => {
    vi.stubEnv("GOOGLE_SITE_VERIFICATION", "leaked");
    stubOpsEnv();
    expect(process.env.NEXT_PUBLIC_SITE_URL).toBe(ORIGIN);
    expect(process.env.ENABLED_LOCALES).toBe("ko,en");
    expect(process.env.GOOGLE_SITE_VERIFICATION).toBeUndefined();
    expect(process.env.NAVER_SITE_VERIFICATION).toBeUndefined();

    stubOpsEnv(VERIFICATION_ENV);
    expect(process.env.GOOGLE_SITE_VERIFICATION).toBe(GOOGLE_TOKEN);
    expect(process.env.NAVER_SITE_VERIFICATION).toBe(NAVER_TOKEN);
  });
});

describe("env: metadata 를 머리로 옮기기", () => {
  it("env: robots 객체는 Next 꼴 content 로, googleBot 은 googlebot 이름으로 옮긴다", async () => {
    const head = await headHtml({ robots: { index: false, follow: true, googleBot: { index: false, follow: false } } }, "/x");
    const html = documentHtml(head);
    expect(headMetaContents(html, "robots")).toEqual(["noindex, follow"]);
    expect(headMetaContents(html, "googlebot")).toEqual(["noindex, nofollow"]);
  });

  it("env: 상대 canonical 은 metadataBase 로 풀고 루트는 끝 슬래시 없는 주소가 된다", async () => {
    const base = new URL(ORIGIN);
    expect(await headHtml({ metadataBase: base, alternates: { canonical: "/type/a" } }, "/type/a")).toBe(`<link rel="canonical" href="${ORIGIN}/type/a"/>`);
    expect(await headHtml({ metadataBase: base, alternates: { canonical: "/" } }, "/")).toBe(`<link rel="canonical" href="${ORIGIN}"/>`);
  });

  it("env: 소유 확인 값은 구글과 그 밖의 이름마다 meta 하나로 옮기고 없으면 아무것도 내지 않는다", async () => {
    const html = documentHtml(await headHtml({ verification: { google: "g", other: { "naver-site-verification": "n" } } }, "/"));
    expect(headMetaContents(html, "google-site-verification")).toEqual(["g"]);
    expect(headMetaContents(html, "naver-site-verification")).toEqual(["n"]);
    expect(await headHtml({}, "/")).toBe("");
  });

  it("env: 맞는 페이지가 없어 나머지 경로로 가는 주소는 404 다", async () => {
    expect(await pageMetadata(`${ORIGIN}/no-such/page`)).toEqual({ status: 404, meta: {} });
  });
});

describe("env: 가짜 fetcher", () => {
  it("env: 받은 인자를 모두 기록하고 끝 슬래시 차이 없이 정해 둔 응답을, 없는 주소는 404 를 낸다", async () => {
    const { fetcher, records } = fakeFetcher(healthyResponses());
    const call = fetcher as unknown as (...args: unknown[]) => ReturnType<typeof fetcher>;

    expect((await fetcher(`${ORIGIN}`, CHECK_USER_AGENTS[1])).status).toBe(200);
    expect((await fetcher(`${ORIGIN}/robots.txt`)).html).toContain(`Sitemap: ${SITEMAP_URL}`);
    expect((await fetcher(`${ORIGIN}/nope`)).status).toBe(404);
    await call(SITEMAP_URL, CHECK_USER_AGENTS[0], { cookie: "a=b" });

    expect(records.map((r) => [r.url, r.userAgent])).toEqual([
      [ORIGIN, CHECK_USER_AGENTS[1]],
      [`${ORIGIN}/robots.txt`, undefined],
      [`${ORIGIN}/nope`, undefined],
      [SITEMAP_URL, CHECK_USER_AGENTS[0]],
    ]);
    expect(records[3]?.extra).toEqual([{ cookie: "a=b" }]);
    expect(keyOf(`${ORIGIN}/`)).toBe(keyOf(ORIGIN));
  });

  it("env: 정상 묶음의 사이트맵은 urlset 을 담고 거절 덮개는 curl 에만 사이트맵 403 을 낸다", async () => {
    const healthy = fakeFetcher(healthyResponses(), rejectSitemapForCurl);
    expect((await healthy.fetcher(SITEMAP_URL, CHECK_USER_AGENTS[1])).html).toContain("<urlset");
    expect((await healthy.fetcher(SITEMAP_URL, CHECK_USER_AGENTS[0])).status).toBe(403);
    expect((await healthy.fetcher(`${ORIGIN}/robots.txt`, CHECK_USER_AGENTS[0])).status).toBe(200);
  });
});
