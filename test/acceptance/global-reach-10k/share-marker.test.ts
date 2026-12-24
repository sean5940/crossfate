// @vitest-environment node
/**
 * 공유 표지 함수와 표지가 붙은 주소로 연 화면을 본다. TC-global-reach-10k-011·013.
 *
 * 013 은 표지 함수가 비어 있어도 통과해야 하는 바탕 시험이다. 표지는 시험이 쿼리로 직접 붙인다.
 * 화면은 페이지 모듈을 직접 불러 그린다. `cookie` 머리는 넣지 않는다.
 */

import { JSDOM } from "jsdom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderOmikujiSharedPage } from "@/app/[locale]/santong/s/[shareId]/page";
import { SHARE_SURFACES, shareMarkerOf, stripShareMarker, withShareMarker, type ShareSurface } from "@/lib/share/share-marker";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";

import { SEED_MATCH_ID, SEED_RESULT_ID, resetSeoStore } from "../../../integration_test/acceptance/seo-geo-aeo/fixtures/private-pages";
import { absoluteModulePath, renderPageElement } from "../../../integration_test/acceptance/open-to-unlock/support/page-env";
import { renderUrl } from "../../../integration_test/acceptance/seo-geo-aeo/support/page-call";
import { resetRequestHost, setRequestHost } from "../../../integration_test/acceptance/seo-geo-aeo/support/request-host";
import { metadataOf } from "../../../integration_test/acceptance/seo-geo-aeo/support/tc-helpers";
import { DAY0, TOKEN_A } from "../omikuji-draw-i4/support/constants";
import { pd } from "../omikuji-draw-i4/support/helpers";
import { disposeWorlds, makeWorld, seed, sid } from "../omikuji-draw-i4/support/world";

const held = vi.hoisted(() => ({ phases: new Set<string>(), groups: null as unknown }));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../omikuji-draw-i4/support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/seo-geo-aeo/support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/seo-geo-aeo/fixtures/private-pages")).seoStoreModule,
}));
vi.mock("@/server/purchases/purchase-store", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/store-holder")).holderPurchaseStoreModule);
vi.mock("@/i18n/config", async (importOriginal) => (await import("../../../integration_test/acceptance/global-launch/support/switch")).englishOnConfig(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  isPhaseReleased: (phase: string): boolean => held.phases.has(phase),
  releasedPhases: (): ReadonlySet<string> => new Set(held.phases),
}));
vi.mock("@/server/groups/group-store", async (importOriginal) => ({ ...(await importOriginal<object>()), getGroupStore: () => held.groups }));

const ORIGIN = "https://crossfate.app";
const GROUP_ID = "g-seo";
const GROUP_JOIN_MODULE = "apps/web/app/[locale]/group/[id]/join/page.tsx";
const SHARED_DRAW_MODULE = "apps/web/app/[locale]/santong/s/[shareId]/page.tsx";
const SAVED_AT = new Date("2026-11-02T01:00:00.000Z");

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN);
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
  resetSeoStore();
  setRequestHost(ORIGIN);
  held.phases = new Set(["group"]);
  held.groups = createMemoryGroupStore({
    groups: [{ id: GROUP_ID, creatorResultId: SEED_RESULT_ID, createdAt: SAVED_AT, nextMemberNo: 2 }],
    members: [{ groupId: GROUP_ID, resultId: SEED_RESULT_ID, memberNo: 1, joinedAt: SAVED_AT }],
  });
});

afterEach(() => {
  resetRequestHost();
  disposeWorlds();
  vi.unstubAllEnvs();
  held.phases = new Set();
});

const MARKED: readonly { url: string; surface: ShareSurface; marked: string; stripped: string }[] = [
  { url: `${ORIGIN}/ko/result/abc`, surface: "result", marked: `${ORIGIN}/ko/result/abc?share=result`, stripped: `${ORIGIN}/ko/result/abc` },
  {
    url: `${ORIGIN}/ko/match/x?utm_source=share&utm_medium=copy`,
    surface: "match",
    marked: `${ORIGIN}/ko/match/x?utm_source=share&utm_medium=copy&share=match`,
    stripped: `${ORIGIN}/ko/match/x?utm_source=share&utm_medium=copy`,
  },
  { url: "/ko/santong/s/abc?share=group&share=bogus#top", surface: "omikuji", marked: "/ko/santong/s/abc?share=omikuji#top", stripped: "/ko/santong/s/abc#top" },
  { url: `${ORIGIN}/en/group/g?b=%2F1&a=1`, surface: "group", marked: `${ORIGIN}/en/group/g?b=%2F1&a=1&share=group`, stripped: `${ORIGIN}/en/group/g?b=%2F1&a=1` },
];

describe("공유 표지 함수", () => {
  it("TC-global-reach-10k-011 표지를 쿼리 끝에 하나만 붙이고 떼면 나머지 글자와 순서가 그대로다", () => {
    for (const { url, surface, marked, stripped } of MARKED) {
      const result = withShareMarker(url, surface);
      expect.soft(result, `${url} 에 ${surface} 표지`).toBe(marked);
      expect.soft(result, `${url} 과 다름`).not.toBe(url);
      expect.soft(stripShareMarker(result), `${url} 표지를 뗌`).toBe(stripped);
      expect.soft(stripShareMarker(url), `${url} 원래 주소에서 뗌`).toBe(stripped);
    }
    expect.soft(new Set(MARKED.map(({ url, surface }) => withShareMarker(url, surface))).size, "서로 다른 결과 수").toBe(4);
  });

  it("TC-global-reach-10k-011 아는 화면 안의 값만 표지로 읽는다", () => {
    expect.soft(shareMarkerOf("?a=1&share=match"), "아는 값").toBe("match");
    expect.soft(shareMarkerOf("?share=bogus"), "모르는 값").toBeNull();
    expect.soft(shareMarkerOf(""), "빈 쿼리").toBeNull();
    expect.soft([...SHARE_SURFACES], "아는 화면").toEqual(["omikuji", "result", "match", "group", "taekil"]);
  });
});

interface Opened {
  status: number;
  main: string;
  canonical: string | null;
}

type PageProps = { params: Promise<unknown>; searchParams: Promise<Record<string, string>> };
type MetaLike = { alternates?: { canonical?: unknown } | null };

function readMain(html: string | null): string {
  const dom = new JSDOM(html ?? "");
  const text = (dom.window.document.querySelector("main")?.textContent ?? "").replace(/\s+/g, " ").trim();
  dom.window.close();
  return text;
}

function opened(html: string | null, meta: MetaLike): Opened {
  const canonical = meta.alternates?.canonical;
  return { status: html === null ? 404 : 200, main: readMain(html), canonical: canonical === undefined || canonical === null ? null : String(canonical) };
}

async function openUrl(url: string, searchParams: Record<string, string>): Promise<Opened> {
  const rendered = await renderUrl(url, { searchParams });
  return opened(rendered.html, await metadataOf(url, searchParams));
}

async function openGroupJoin(searchParams: Record<string, string>): Promise<Opened> {
  const page = (await import(/* @vite-ignore */ absoluteModulePath(GROUP_JOIN_MODULE))) as {
    default: (props: PageProps) => Promise<Parameters<typeof renderPageElement>[0]>;
    generateMetadata: (props: PageProps) => Promise<MetaLike>;
  };
  const props = (): PageProps => ({ params: Promise.resolve({ locale: "ko", id: GROUP_ID }), searchParams: Promise.resolve(searchParams) });
  return opened(await renderPageElement(await page.default(props())), await page.generateMetadata(props()));
}

describe("표지가 붙은 주소로 연 화면", () => {
  it("TC-global-reach-10k-013 표지가 붙은 링크를 열어도 표지 없는 링크와 상태·본문·canonical 이 같다", async () => {
    const world = makeWorld("memory");
    const shareId = await sid(world, await seed(world, { grade: "jungun", token: TOKEN_A, kstDay: DAY0, drawIndex: 2 }));
    const openDraw = async (searchParams: Record<string, string>): Promise<Opened> => {
      const params = { locale: "ko", shareId };
      const page = (await import(/* @vite-ignore */ absoluteModulePath(SHARED_DRAW_MODULE))) as { generateMetadata: (props: PageProps) => Promise<MetaLike> };
      const element = await renderOmikujiSharedPage({ ...params, searchParams: Promise.resolve(searchParams) } as Parameters<typeof renderOmikujiSharedPage>[0], pd(world, null));
      return opened(await renderPageElement(element as Parameters<typeof renderPageElement>[0]), await page.generateMetadata({ params: Promise.resolve(params), searchParams: Promise.resolve(searchParams) }));
    };

    const pages: readonly { name: string; surface: string; open: (searchParams: Record<string, string>) => Promise<Opened> }[] = [
      { name: "뽑기 결과", surface: "omikuji", open: openDraw },
      { name: "개인 결과 한국어", surface: "result", open: (query) => openUrl(`${ORIGIN}/result/${SEED_RESULT_ID}`, query) },
      { name: "개인 결과 영어", surface: "result", open: (query) => openUrl(`${ORIGIN}/en/result/${SEED_RESULT_ID}`, query) },
      { name: "궁합 결과 한국어", surface: "match", open: (query) => openUrl(`${ORIGIN}/match/${SEED_MATCH_ID}`, query) },
      { name: "궁합 결과 영어", surface: "match", open: (query) => openUrl(`${ORIGIN}/en/match/${SEED_MATCH_ID}`, query) },
      { name: "그룹", surface: "group", open: openGroupJoin },
    ];
    for (const { name, surface, open } of pages) {
      const plain = await open({});
      expect(plain.status, `${name} 상태`).toBe(200);
      expect(plain.main.length, `${name} 본문 길이`).toBeGreaterThan(0);
      expect(await open({ share: surface }), `${name} 표지가 붙은 주소`).toEqual(plain);
    }

    for (const url of [`${ORIGIN}/guides/what-is-saju`, `${ORIGIN}/en/guides/what-is-saju`]) {
      const plain = await openUrl(url, {});
      expect(plain.status, `${url} 상태`).toBe(200);
      expect(plain.main.length, `${url} 본문 길이`).toBeGreaterThan(0);
      const marked = await openUrl(url, { share: "result" });
      expect(marked, `${url} 표지가 붙은 주소`).toEqual(plain);
      expect(new URL(marked.canonical ?? "", ORIGIN).href, `${url} canonical`).toBe(url);
    }
  });
});
