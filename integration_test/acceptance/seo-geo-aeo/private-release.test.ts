// @vitest-environment node
/**
 * 비공개 페이지 막기(009)와 배포 A 설정(033) 인수 테스트.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getGuideArticles } from "@/server/guides/guide-source";

import { ENV_KO, ENV_OPS, PROD_ORIGIN, ROBOTS_UAS, TYPE_SLUGS } from "./support/constants";
import { collectJsonLd } from "./support/json-ld";
import { renderLocaleLayout, renderUrl } from "./support/page-call";
import { pathOf, privateLike } from "./support/paths";
import { resetRequestHost, setRequestHost } from "./support/request-host";
import { robotsAllows } from "./support/robots";
import { resolveSitemap, robotsText } from "./support/serialize";
import { attempt, blocksIndex, errorText, locsOf, mdLinks, metadataOf, stubEnvs } from "./support/tc-helpers";
import { SEED_INVITE_ID, SEED_MATCH_ID, SEED_RESULT_ID, resetSeoStore } from "./fixtures/private-pages";
import { expectedPublicUrls, pp } from "./support/public-urls";

const released = vi.hoisted(() => ({ value: true }));

vi.setConfig({ testTimeout: 120_000 }); // 첫 페이지 렌더가 페이지 모듈 전체를 불러와 전체 실행 부하에서 기본 5초를 넘긴다
// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async () => (await import("./fixtures/private-pages")).seoStoreModule);
vi.mock("@/server/purchases/purchase-store", async () => (await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule);
vi.mock("@/server/seo/release", () => ({ isIndexingReleased: () => released.value, SEO_INDEXING_ENV: "SEO_GEO_AEO_INDEXING" }));

const GOOGLE_TOKEN = "google-token-a";
const NAVER_TOKEN = "naver-token-b";

beforeEach(() => {
  released.value = true;
  stubEnvs({ ...ENV_OPS, NEXT_PUBLIC_SITE_URL: PROD_ORIGIN });
  resetSeoStore();
  setRequestHost(PROD_ORIGIN);
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetRequestHost();
});

const SCHEMA_TYPES = ["WebSite", "Organization", "FAQPage", "Article", "WebPage"];

describe("비공개 페이지", () => {
  it("TC-seo-geo-aeo-009 결과·궁합·초대 페이지는 한국어·영어판 모두 noindex·robots 차단·사이트맵과 llms.txt 제외이고 이 에픽의 JSON-LD 가 없다", async () => {
    const targets = (["ko", "en"] as const).flatMap((l) => [
      `${PROD_ORIGIN}${pp(l, `/result/${SEED_RESULT_ID}`)}`,
      `${PROD_ORIGIN}${pp(l, `/match/${SEED_MATCH_ID}`)}`,
      `${PROD_ORIGIN}${pp(l, `/invite/${SEED_INVITE_ID}`)}`,
    ]);

    for (const url of targets) {
      const meta = await attempt(() => metadataOf(url));
      expect(meta.ok, `${url} 메타데이터 ${meta.ok ? "" : errorText(meta.error)}`).toBe(true);
      expect(blocksIndex(meta.ok ? meta.value.robots : undefined), `${url} 메타 robots 가 색인을 막음`).toBe(true);

      const page = await attempt(() => renderUrl(url));
      expect(page.ok, `${url} 렌더 ${page.ok ? "" : errorText(page.error)}`).toBe(true);
      const html = page.ok ? (page.value.html ?? "") : "";
      expect(html.length, `${url} 렌더 HTML 길이`).toBeGreaterThan(0);
      const types = collectJsonLd(html).map((b) => (b.value as { "@type"?: string })["@type"] ?? "");
      expect(types.filter((t) => SCHEMA_TYPES.includes(t)), `${url} 의 이 에픽 JSON-LD`).toEqual([]);
    }

    const robots = await attempt(async () => (await import("@/app/robots")).default());
    expect(robots.ok, robots.ok ? "" : errorText(robots.error)).toBe(true);
    const text = robotsText(robots.ok ? robots.value : {});
    const privatePaths = targets.map(pathOf);
    const open = ROBOTS_UAS.flatMap((ua) => privatePaths.filter((p) => robotsAllows(text, ua, p)).map((p) => `${ua} ${p}`));
    expect(open, "허용으로 판정된 (user-agent, 비공개 경로)").toEqual([]);

    const pub = await attempt(() => import("@/server/seo/public-pages"));
    expect(pub.ok, pub.ok ? "" : errorText(pub.error)).toBe(true);
    const publicPaths = expectedPublicUrls().map(pathOf);
    const judged = await attempt(() =>
      [...privatePaths, ...publicPaths].map((p) => ({ p, impl: pub.ok ? pub.value.isPrivatePath(p) : null, own: privateLike(p) })),
    );
    expect(judged.ok, `isPrivatePath 호출 ${judged.ok ? "" : errorText(judged.error)}`).toBe(true);
    const rows = judged.ok ? judged.value : [];
    expect(rows.filter((r) => r.impl !== r.own).map((r) => r.p), "isPrivatePath 와 privateLike 가 다른 경로").toEqual([]);
    const publicFour = [
      pp("ko", `/type/${TYPE_SLUGS.ko[0]}`),
      pp("en", `/type/${TYPE_SLUGS.en[0]}`),
      pp("ko", `/guides/${getGuideArticles().find((a) => a.lang === "ko")?.slug}`),
      pp("en", `/guides/${getGuideArticles().find((a) => a.lang === "en")?.slug}`),
    ];
    // 원문: isPrivatePath 는 비공개 여섯 경로에 참, 두 유형 경로와 첫 ko·en 글 경로에 거짓이다.
    expect(rows.filter((r) => privatePaths.includes(r.p)).map((r) => r.impl), "isPrivatePath 비공개 여섯 경로").toEqual(Array(6).fill(true));
    expect(publicFour.map((p) => rows.find((r) => r.p === p)?.impl), "isPrivatePath 유형 두 경로와 첫 글 두 경로").toEqual([false, false, false, false]);
    expect(privatePaths.map(privateLike), "비공개 여섯 경로").toEqual(Array(6).fill(true));
    expect(publicPaths.filter(privateLike), "공개 경로 가운데 비공개로 판정된 것").toEqual([]);

    const sitemap = await attempt(async () => (await import("@/app/sitemap")).default());
    expect(sitemap.ok, sitemap.ok ? "" : errorText(sitemap.error)).toBe(true);
    const xml = resolveSitemap(sitemap.ok ? sitemap.value : []);
    expect(locsOf(xml).length, "사이트맵 항목 수").toBeGreaterThan(0);
    const llms = await attempt(async () => (await import("@/app/llms.txt/route")).GET().text());
    expect(llms.ok, llms.ok ? "" : errorText(llms.error)).toBe(true);
    const llmsText = llms.ok ? llms.value : "";
    expect(llmsText.length, "llms.txt 길이").toBeGreaterThan(0);
    const bodyPaths = [...locsOf(xml), ...mdLinks(llmsText).map((l) => l.url)].map(pathOf);
    expect(bodyPaths.filter(privateLike), "사이트맵과 llms.txt 의 비공개 경로").toEqual([]);
    for (const body of [xml, llmsText]) {
      for (const id of [SEED_RESULT_ID, SEED_MATCH_ID, SEED_INVITE_ID]) expect(body.includes(id), id).toBe(false);
    }
  });
});

describe("배포 A 설정", () => {
  it("TC-seo-geo-aeo-033 배포 A 설정은 소유 확인 메타만 내고 색인 장치·해설 글·영어를 열지 않는다", async () => {
    released.value = false;
    stubEnvs({ ...ENV_KO, ENABLED_LOCALES: undefined, GOOGLE_SITE_VERIFICATION: GOOGLE_TOKEN, NAVER_SITE_VERIFICATION: NAVER_TOKEN });

    const homeMeta = await attempt(() => metadataOf(`${PROD_ORIGIN}/`));
    expect(homeMeta.ok, homeMeta.ok ? "" : errorText(homeMeta.error)).toBe(true);
    const verification = homeMeta.ok ? homeMeta.value.verification : undefined;
    expect([verification?.google].flat(), "홈 verification.google").toContain(GOOGLE_TOKEN);
    expect([verification?.other?.["naver-site-verification"]].flat(), "홈 verification.other.naver-site-verification").toContain(NAVER_TOKEN);

    const legacy = await attempt(() => import("@/server/seo/legacy"));
    expect(legacy.ok, legacy.ok ? "" : errorText(legacy.error)).toBe(true);
    const sitemap = await attempt(async () => (await import("@/app/sitemap")).default());
    const robots = await attempt(async () => (await import("@/app/robots")).default());
    expect(legacy.ok && sitemap.ok && sitemap.value, "사이트맵 반환이 LEGACY_SITEMAP").toEqual(legacy.ok ? legacy.value.LEGACY_SITEMAP : null);
    expect(legacy.ok && robots.ok && robots.value, "robots 반환이 LEGACY_ROBOTS").toEqual(legacy.ok ? legacy.value.LEGACY_ROBOTS : null);

    const llms = await attempt(async () => (await import("@/app/llms.txt/route")).GET().status);
    expect(llms.ok && llms.value, "llms.txt GET 상태").toBe(404);

    const ko = getGuideArticles().filter((a) => a.lang === "ko");
    expect(ko.length, "한국어 해설 글 수").toBeGreaterThan(0);
    for (const url of [`${PROD_ORIGIN}/guides`, `${PROD_ORIGIN}/guides/${ko[0]?.slug ?? "none"}`]) {
      const page = await attempt(() => renderUrl(url));
      expect(page.ok && page.value.status, `${url} 응답`).toBe(404);
    }

    const redirects = await attempt(async () => (await import("@/server/guides/guide-redirects")).guideRedirectsForConfig());
    expect(redirects.ok && redirects.value, "guideRedirectsForConfig()").toEqual([]);

    const home = await attempt(() => renderUrl(`${PROD_ORIGIN}/`));
    expect(home.ok, home.ok ? "" : errorText(home.error)).toBe(true);
    const homeHtml = home.ok ? (home.value.html ?? "") : "";
    expect(homeHtml.length, "홈 HTML 길이").toBeGreaterThan(0);
    expect(homeHtml.includes("03.guide_index_link"), "홈 HTML 의 해설 글 목록 링크").toBe(false);
    expect(collectJsonLd(homeHtml), "홈 HTML 의 JSON-LD 블록").toEqual([]);

    const pub = await attempt(() => import("@/server/seo/public-pages"));
    expect(pub.ok, pub.ok ? "" : errorText(pub.error)).toBe(true);
    const pages = pub.ok ? pub.value.listPublicPages() : [];
    expect(pages.length, "등록표 항목 수").toBeGreaterThan(0);
    expect(pages.filter((p) => p.kind === "guide" || p.kind === "guide_index"), "해설 글 등록 항목").toEqual([]);
    expect(pages.filter((p) => p.paths.has("en")), "영어 경로가 있는 항목").toEqual([]);

    const config = await attempt(() => import("@/i18n/config"));
    expect(config.ok, config.ok ? "" : errorText(config.error)).toBe(true);
    expect(config.ok && config.value.enabledLocales(), "enabledLocales()").toEqual(["ko"]);
    const enLayout = await attempt(() => renderLocaleLayout("en"));
    expect(enLayout.ok && enLayout.value.status, "en 레이아웃 응답").toBe(404);
  });
});
