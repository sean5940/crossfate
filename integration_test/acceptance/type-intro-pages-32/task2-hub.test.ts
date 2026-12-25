// @vitest-environment node
/**
 * 유형 허브(`/type`)와 홈 허브 링크 인수 테스트(TC-type-intro-pages-32-005·006).
 * 005 는 허브 화면·대표 주소·사이트맵·robots 와 유형 페이지마다 있는 허브 링크를, 006 은 홈 허브 링크와 앞 에픽 홈 시험이 그대로인지를 봐요.
 * 사이트맵 전체 수와 등록표 순서는 견주지 않고 허브 주소 1건과 유형 32쪽 경로 집합만 봐요.
 */

import { readFileSync } from "node:fs";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { TYPE_PAGE_UI_COPY_KO } from "@/content/type-pages/type-pages.ko";
import { typeKeyForSlug, typePageSlug } from "@/server/type-pages/type-page-content";
import { TYPE_INTRO_UX_KEYS } from "@/server/type-pages/ux-key";

import { runVitestFiles } from "../e2-e3-54-23/support/child-vitest";
import { renderUrl } from "../seo-geo-aeo/support/page-call";
import { resetRequestHost, setRequestHost } from "../seo-geo-aeo/support/request-host";
import { robotsAllows } from "../seo-geo-aeo/support/robots";
import { robotsText } from "../seo-geo-aeo/support/serialize";
import { attempt, metadataOf, sitemapLocs, stubEnvs } from "../seo-geo-aeo/support/tc-helpers";
import {
  HOME_CARD_LIST_KEY,
  HOME_TEST_BLOBS,
  HOME_TEST_FILES,
  HOME_TYPES_LINK_KEY,
  HUB_LINK_LABEL,
  HUB_TITLE,
  K,
  PROD_ORIGIN,
  TYPE_COUNT,
  TYPE_SLUGS,
} from "./support/constants";
import { byKey, closeDoc, docOf, gitBlobSha, koTypePages, norm, pathOf, renderHome, renderHub, typeKeys } from "./support/render";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../seo-geo-aeo/support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
// 홈이 부르는 connection() 은 요청 범위 밖에서 던지므로 아무것도 하지 않는 함수로 바꾼다.
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async () => (await import("../seo-geo-aeo/fixtures/private-pages")).seoStoreModule);
vi.mock("@/server/purchases/purchase-store", async () => (await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule);
vi.mock("@/server/seo/release", () => ({ isIndexingReleased: () => true, SEO_INDEXING_ENV: "SEO_GEO_AEO_INDEXING" }));

// 006 은 자식 vitest(제한 300초)를 기다려요. 파일 한도를 그보다 길게 둬요.
vi.setConfig({ testTimeout: 360_000 });

beforeEach(() => {
  stubEnvs({ ENABLED_LOCALES: "ko,en", NEXT_PUBLIC_SITE_URL: PROD_ORIGIN });
  setRequestHost(PROD_ORIGIN);
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetRequestHost();
});

/** 유형 slug 와 유형 키의 짝을 확인해요. 두 TC 머리에서 불러요. */
async function expectSlugPairs(): Promise<void> {
  const keys = await typeKeys();
  expect(keys).toHaveLength(TYPE_COUNT);
  expect(TYPE_SLUGS.ko).toHaveLength(TYPE_COUNT);
  const found: string[] = [];
  const broken: string[] = [];
  for (const slug of TYPE_SLUGS.ko) {
    const key = typeKeyForSlug(slug);
    if (key === null || typePageSlug(key) !== slug) broken.push(slug);
    else found.push(key);
  }
  expect(broken, "typeKeyForSlug 와 typePageSlug 가 짝이 아닌 slug").toEqual([]);
  expect([...found].sort()).toEqual([...keys].sort());
}

/** 쓰는 Key 가 `TYPE_INTRO_UX_KEYS` 의 같은 값과 글자 그대로 같은지 봐요. */
function expectKeys(names: readonly (keyof typeof K)[]): void {
  for (const name of names) expect(TYPE_INTRO_UX_KEYS[name as keyof typeof TYPE_INTRO_UX_KEYS], `Key ${name}`).toBe(K[name]);
}

describe("유형 허브", () => {
  it("TC-type-intro-pages-32-005 허브가 200 이고 32 유형 페이지로 이으며 대표 주소·사이트맵·robots 에 들고 유형 페이지마다 허브로 잇는다", async () => {
    await expectSlugPairs();
    expectKeys(["typeHubLink", "hubTitle", "hubList", "hubTypeLink", "hubTypeName"]);
    expect(TYPE_PAGE_UI_COPY_KO.hubLink, "허브 링크 글 고정 문구").toBe(HUB_LINK_LABEL);
    expect(TYPE_PAGE_UI_COPY_KO.hubTitle, "허브 제목 고정 문구").toBe(HUB_TITLE);
    expect(robotsAllows("User-agent: *\nDisallow: /type\n", "*", "/type"), "robotsAllows 가 /type 차단 글을 차단으로 읽는지").toBe(false);
    // 테스트 계획 1절: 주소는 `pathOf` 값끼리 글자 그대로 견준다. slug 목록은 퍼센트 인코딩 형이라 기대 경로에도 같은 `pathOf` 를 씌워요.
    const typePaths = TYPE_SLUGS.ko.map((slug) => pathOf(`/type/${slug}`));

    // (가) 유형 페이지마다 허브 링크가 하나 있어요(TASK-0a 가 이미 뒀어요).
    const pages = await koTypePages();
    expect(pages).toHaveLength(TYPE_COUNT);
    for (const page of pages) {
      const doc = docOf(page.html ?? "");
      const links = [...doc.querySelectorAll("a")].filter((anchor) => pathOf(anchor.getAttribute("href") ?? "") === "/type");
      expect(links.length, `${page.slug} 허브로 가는 링크 수`).toBeGreaterThanOrEqual(1);
      const hubLinks = links.filter((anchor) => anchor.getAttribute("data-ux-key") === K.typeHubLink);
      expect(hubLinks, `${page.slug} 01.hub_link 개수`).toHaveLength(1);
      expect(norm(hubLinks[0]?.textContent ?? ""), `${page.slug} 허브 링크 글`).toBe(HUB_LINK_LABEL);
      closeDoc(doc);
    }

    // (나) 허브 화면과 대표 주소예요.
    const hub = await renderHub("ko");
    expect(hub.status, "허브 ko 상태").toBe(200);
    const hubDoc = docOf(hub.html ?? "");
    const titles = byKey(hubDoc, K.hubTitle);
    expect(titles, "02.page_title 개수").toHaveLength(1);
    expect(norm(titles[0]?.textContent ?? ""), "허브 제목").toBe(HUB_TITLE);
    const lists = byKey(hubDoc, K.hubList);
    expect(lists, "02.type_list 개수").toHaveLength(1);
    const typeLinks = byKey(lists[0] as Element, K.hubTypeLink);
    expect(typeLinks, "02.type_link 개수").toHaveLength(TYPE_COUNT);
    const hrefs = typeLinks.map((anchor) => pathOf(anchor.getAttribute("href") ?? ""));
    expect([...hrefs].sort(), "유형 링크의 경로 집합").toEqual([...typePaths].sort());
    expect(new Set(hrefs).size, "겹치는 유형 링크").toBe(TYPE_COUNT);
    for (const anchor of typeLinks) {
      expect(byKey(anchor, K.hubTypeName), `${anchor.getAttribute("href")} 안의 02.type_name`).toHaveLength(1);
    }
    closeDoc(hubDoc);
    const meta = await attempt(() => metadataOf(`${PROD_ORIGIN}/type`));
    expect(meta.ok, "허브 generateMetadata 호출").toBe(true);
    expect(meta.ok ? meta.value.alternates?.canonical : undefined, "허브 canonical").toBe(`${PROD_ORIGIN}/type`);
    const english = await renderHub("en");
    expect(english.status, "허브 en 상태").toBe(200);
    const englishDoc = docOf(english.html ?? "");
    expect(byKey(englishDoc, K.hubTypeLink).map((anchor) => pathOf(anchor.getAttribute("href") ?? "")).sort(), "허브 en 유형 링크").toEqual(
      TYPE_SLUGS.en.map((slug) => pathOf(`/en/type/${slug}`)).sort(),
    );
    closeDoc(englishDoc);

    // (다) 사이트맵에는 허브 주소가 정확히 1건이에요.
    const locs = await sitemapLocs();
    expect(locs.filter((loc) => loc === `${PROD_ORIGIN}/type`), "사이트맵의 허브 주소").toHaveLength(1);

    // (라) robots 는 `*`·Googlebot·Yeti 모두 허브를 허용해요.
    const robots = await attempt(async () => (await import("@/app/robots")).default());
    expect(robots.ok, "robots 호출").toBe(true);
    const text = robotsText(robots.ok ? robots.value : {});
    for (const agent of ["*", "Googlebot", "Yeti"]) {
      expect(robotsAllows(text, agent, "/type"), `${agent} 의 /type 허용`).toBe(true);
    }
  });
});

describe("홈 허브 링크", () => {
  it("TC-type-intro-pages-32-006 한국어 홈에 허브 링크가 있어 허브가 열리고 이 에픽 전 main 의 홈 시험 파일이 바뀌지 않은 채 통과한다", async () => {
    expectKeys(["hubTitle"]);
    expect(HOME_TEST_FILES.length, "홈 시험 파일 목록").toBeGreaterThan(0);
    expect(TYPE_PAGE_UI_COPY_KO.hubLink, "허브 링크 글 고정 문구").toBe(HUB_LINK_LABEL);

    // (1) 한국어 홈에는 앞 에픽 카드 목록이 그려지고 그 밖에 허브 링크가 하나 있어요.
    const home = await renderHome();
    expect(home.status, "홈 상태").toBe(200);
    const homeDoc = docOf(home.html ?? "");
    expect(byKey(homeDoc, HOME_CARD_LIST_KEY).length, "앞 에픽 홈 카드 목록(홈 허브 링크의 조상을 가리는 대조용)").toBeGreaterThanOrEqual(1);
    const hubLinks = byKey(homeDoc, HOME_TYPES_LINK_KEY);
    expect(hubLinks, "홈 01.types_link 개수").toHaveLength(1);
    const hubLink = hubLinks[0] as Element;
    const hubPath = pathOf(hubLink.getAttribute("href") ?? "");
    expect(hubPath, "홈 허브 링크 경로").toBe("/type");
    expect(norm(hubLink.textContent ?? ""), "홈 허브 링크 글").toBe(HUB_LINK_LABEL);
    expect(hubLink.closest(`[data-ux-key="${HOME_CARD_LIST_KEY}"]`), "허브 링크의 조상 카드 목록").toBeNull();
    closeDoc(homeDoc);

    // (2) 그 링크의 경로로 허브가 열려요.
    const hub = await renderUrl(`${PROD_ORIGIN}${hubPath}`);
    expect(hub.status, "홈 링크로 연 허브 상태").toBe(200);
    const hubDoc = docOf(hub.html ?? "");
    expect(byKey(hubDoc, K.hubTitle).length, "허브의 02.page_title 수").toBeGreaterThanOrEqual(1);
    closeDoc(hubDoc);

    // (3) 앞 에픽 홈 시험 파일은 상수에 적은 판 그대로예요.
    const changed = HOME_TEST_FILES.filter((file) => gitBlobSha(readFileSync(file)) !== HOME_TEST_BLOBS[file]);
    expect(changed, "블롭 해시가 달라진 홈 시험 파일").toEqual([]);

    // (4) 같은 파일들을 자식 vitest 로 돌리면 모두 통과해요.
    // 자식은 process.env 를 물려받아요. 이 파일이 심은 켜진 언어·운영 주소가 넘어가지 않게 먼저 풀어요(테스트 계획: 환경은 지금 환경 그대로).
    vi.unstubAllEnvs();
    const run =runVitestFiles({ files: HOME_TEST_FILES, timeoutMs: 300_000 });
    expect(run.report, `자식 vitest 리포트 ${run.outputTail}`).not.toBeNull();
    expect(run.status, `자식 vitest 종료 코드 ${run.outputTail}`).toBe(0);
    const report = run.report as { numFailedTests: number; numPassedTests: number; numPendingTests?: number };
    expect(report.numFailedTests, "자식 vitest 실패 수").toBe(0);
    expect(report.numPendingTests ?? 0, "자식 vitest 건너뜀 수").toBe(0);
    expect(report.numPassedTests, "자식 vitest 통과 수").toBeGreaterThanOrEqual(1);
  });
});
