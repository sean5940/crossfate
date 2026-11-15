// @vitest-environment node
/**
 * 표지(utm 셋)를 단 결과·궁합·초대·그룹 주소로 연 페이지가 표지 없는 주소와 같은지 본다. TC-epic-20261115-2-006 (baseline: green).
 * 페이지 부르기와 렌더 HTML 얻기는 seo-geo-aeo 의 `support/page-call.ts`(`renderUrl`)와 `support/tc-helpers.ts`(`metadataOf`)를 쓴다.
 * 그 도우미의 `pageCall` 은 `/group/<id>/join` 을 나머지 경로 페이지로 보내므로 그룹 들어오기 페이지 모듈은 여기서 직접 부른다.
 * 결과 R·잠긴 궁합 M·초대 I 는 seo-geo-aeo 픽스처(`fixtures/private-pages`)의 `r-seo`·`m-seo`·`i-seo` 이고
 * 그룹 G 는 같은 결과 `r-seo` 를 만든 사람이자 유일한 멤버로 둔 메모리 저장소다.
 * 영어(`/en/result/R`)는 global-launch 의 `englishOnConfig` 로 켠다.
 */

import { JSDOM } from "jsdom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createMemoryGroupStore } from "@/server/groups/memory-group-store";

import { absoluteModulePath, renderPageElement } from "../open-to-unlock/support/page-env";
import { SEED_INVITE_ID, SEED_MATCH_ID, SEED_RESULT_ID, resetSeoStore } from "../seo-geo-aeo/fixtures/private-pages";
import { renderUrl } from "../seo-geo-aeo/support/page-call";
import { resetRequestHost, setRequestHost } from "../seo-geo-aeo/support/request-host";
import { errorText, metadataOf } from "../seo-geo-aeo/support/tc-helpers";
import type { Meta } from "../seo-geo-aeo/support/tc-helpers";

const held = vi.hoisted(() => ({ phases: new Set<string>(), groups: null as unknown }));

vi.setConfig({ testTimeout: 120_000 }); // 첫 페이지 렌더가 페이지 모듈 전체를 불러와 전체 실행 부하에서 기본 5초를 넘긴다
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../seo-geo-aeo/support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../seo-geo-aeo/fixtures/private-pages")).seoStoreModule,
}));
vi.mock("@/server/purchases/purchase-store", async () => (await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule);
vi.mock("@/i18n/config", async (importOriginal) => (await import("../global-launch/support/switch")).englishOnConfig(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  isPhaseReleased: (phase: string): boolean => held.phases.has(phase),
  releasedPhases: (): ReadonlySet<string> => new Set(held.phases),
}));
vi.mock("@/server/groups/group-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getGroupStore: () => held.groups,
}));

const ORIGIN = "https://crossfate.example";
const GROUP_ID = "g-seo";
const GROUP_JOIN_MODULE = "apps/web/app/[locale]/group/[id]/join/page.tsx";
const SAVED_AT = new Date("2026-11-02T01:00:00.000Z");

beforeEach(() => {
  resetSeoStore();
  setRequestHost(ORIGIN);
  held.phases = new Set();
  held.groups = createMemoryGroupStore({
    groups: [{ id: GROUP_ID, creatorResultId: SEED_RESULT_ID, createdAt: SAVED_AT, nextMemberNo: 2 }],
    members: [{ groupId: GROUP_ID, resultId: SEED_RESULT_ID, memberNo: 1, joinedAt: SAVED_AT }],
  });
});

afterEach(() => {
  resetRequestHost();
  held.phases = new Set();
});

/** 표지 셋 `T(c)` 다. */
const tagOf = (campaign: string): Record<string, string> => ({ utm_source: "copy", utm_medium: "share", utm_campaign: campaign });

interface PathCase {
  path: string;
  url: string;
  campaign: string;
  group?: true;
  /** 참이면 이 경로는 그려져야 한다(거짓 통과를 막는 단언). */
  mustDraw: boolean;
  /** 참이면 이 경로는 두 호출 모두 notFound 여야 한다. */
  mustNotFound?: true;
}

const CASES: readonly PathCase[] = [
  { path: "/result/R", url: `${ORIGIN}/result/${SEED_RESULT_ID}`, campaign: "result", mustDraw: true },
  { path: "/en/result/R", url: `${ORIGIN}/en/result/${SEED_RESULT_ID}`, campaign: "result", mustDraw: true },
  { path: "/match/M", url: `${ORIGIN}/match/${SEED_MATCH_ID}`, campaign: "match", mustDraw: true },
  { path: "/invite/I", url: `${ORIGIN}/invite/${SEED_INVITE_ID}`, campaign: "match", mustDraw: true },
  { path: "/group/G/join", url: `${ORIGIN}/group/${GROUP_ID}/join`, campaign: "group", group: true, mustDraw: true },
  { path: "/result/nope", url: `${ORIGIN}/result/nope`, campaign: "result", mustDraw: false, mustNotFound: true },
];

type Outcome =
  | { kind: "drawn"; html: string }
  | { kind: "meta"; meta: Meta }
  | { kind: "notFound" }
  | { kind: "redirect"; to: string }
  | { kind: "error"; text: string };

/** 던진 값을 notFound·redirect 로 읽는다. 그 밖의 던짐은 오류 글로 남긴다. */
function classify(thrown: unknown): Outcome {
  const digest = typeof thrown === "object" && thrown !== null ? (thrown as { digest?: unknown }).digest : undefined;
  if (typeof digest === "string" && digest.startsWith("NEXT_HTTP_ERROR_FALLBACK;404")) return { kind: "notFound" };
  if (typeof digest === "string" && digest.startsWith("NEXT_REDIRECT;")) return { kind: "redirect", to: digest.split(";")[2] ?? "" };
  return { kind: "error", text: errorText(thrown) };
}

/** 결과 종류를 비교용 글자로 바꾼다. redirect 는 대상까지 담는다. */
function kindOf(outcome: Outcome): string {
  if (outcome.kind === "redirect") return `redirect:${outcome.to}`;
  if (outcome.kind === "error") return `error:${outcome.text}`;
  return outcome.kind;
}

async function groupJoinParts(searchParams: Record<string, string>) {
  const pageModule = (await import(/* @vite-ignore */ absoluteModulePath(GROUP_JOIN_MODULE))) as {
    default: (props: { params: Promise<unknown>; searchParams: Promise<unknown> }) => Promise<Parameters<typeof renderPageElement>[0]>;
    generateMetadata: (props: { params: Promise<unknown>; searchParams: Promise<unknown> }) => Promise<Meta>;
  };
  return {
    pageModule,
    props: { params: Promise.resolve({ locale: "ko", id: GROUP_ID }), searchParams: Promise.resolve(searchParams) },
  };
}

async function callMeta(c: PathCase, searchParams?: Record<string, string>): Promise<Outcome> {
  const run = async (): Promise<Meta> => {
    if (c.group !== true) return metadataOf(c.url, searchParams);
    const { pageModule, props } = await groupJoinParts(searchParams ?? {});
    return pageModule.generateMetadata(props);
  };
  if (c.group === true) held.phases = new Set(["group"]);
  try {
    return { kind: "meta", meta: await run() };
  } catch (thrown) {
    return classify(thrown);
  } finally {
    held.phases = new Set();
  }
}

async function callPage(c: PathCase, searchParams?: Record<string, string>): Promise<Outcome> {
  if (c.group === true) held.phases = new Set(["group"]);
  try {
    if (c.group !== true) {
      const rendered = await renderUrl(c.url, searchParams === undefined ? {} : { searchParams });
      return rendered.html === null ? { kind: "notFound" } : { kind: "drawn", html: rendered.html };
    }
    const { pageModule, props } = await groupJoinParts(searchParams ?? {});
    return { kind: "drawn", html: await renderPageElement(await pageModule.default(props)) };
  } catch (thrown) {
    return classify(thrown);
  } finally {
    held.phases = new Set();
  }
}

/** HTML 의 `main` 글을 공백을 접어 낸다. `main` 이 없으면 빈 문자열이다. */
function mainText(html: string): string {
  const dom = new JSDOM(html);
  const text = (dom.window.document.querySelector("main")?.textContent ?? "").replace(/\s+/g, " ").trim();
  dom.window.close();
  return text;
}

/** HTML 의 `<link rel="canonical">` 의 `href` 목록이다. */
function canonicalHrefs(html: string): string[] {
  const dom = new JSDOM(html);
  const hrefs = [...dom.window.document.querySelectorAll('link[rel="canonical"]')].map((node) => node.getAttribute("href") ?? "");
  dom.window.close();
  return hrefs;
}

/** 주소 글의 쿼리 조각 가운데 `utm_` 로 시작하는 것의 수다. */
function utmParamCount(href: string): number {
  const queryAt = href.indexOf("?");
  if (queryAt < 0) return 0;
  const query = href.slice(queryAt + 1).split("#")[0] ?? "";
  return query.split("&").filter((piece) => piece.startsWith("utm_")).length;
}

function representativeUrls(meta: Meta): { canonical: string | null; ogUrl: string | null } {
  const canonical = meta.alternates?.canonical;
  const og = (meta.openGraph as { url?: unknown } | undefined)?.url;
  return {
    canonical: canonical === undefined || canonical === null ? null : String(canonical),
    ogUrl: og === undefined || og === null ? null : String(og),
  };
}

describe("표지 단 비공개 주소", () => {
  it("TC-epic-20261115-2-006 표지 단 결과·궁합·초대·그룹 주소로 연 페이지가 표지 없는 주소와 같은 상태·화면이고 대표 주소에 utm 이 없다", async () => {
    for (const c of CASES) {
      const plainMeta = await callMeta(c);
      const taggedMeta = await callMeta(c, tagOf(c.campaign));
      const plainPage = await callPage(c);
      const taggedPage = await callPage(c, tagOf(c.campaign));

      // 두 호출의 결과 종류가 같다.
      expect(kindOf(taggedMeta), `${c.path} generateMetadata 결과 종류`).toBe(kindOf(plainMeta));
      expect(kindOf(taggedPage), `${c.path} 페이지 결과 종류`).toBe(kindOf(plainPage));

      if (c.mustNotFound === true) {
        expect(kindOf(plainPage), `${c.path} 표지 없는 호출`).toBe("notFound");
        expect(kindOf(taggedPage), `${c.path} 표지 단 호출`).toBe("notFound");
      }
      if (c.mustDraw) {
        expect(kindOf(plainPage), `${c.path} 표지 없는 호출이 그려짐`).toBe("drawn");
        expect(kindOf(plainMeta), `${c.path} 표지 없는 generateMetadata 가 값을 냄`).toBe("meta");
      }

      if (plainPage.kind !== "drawn" || taggedPage.kind !== "drawn") continue;

      // 거짓 통과를 막는다: 렌더 HTML 과 `main` 글이 비지 않았다.
      expect(plainPage.html.length, `${c.path} 표지 없는 렌더 HTML 길이`).toBeGreaterThan(0);
      expect(taggedPage.html.length, `${c.path} 표지 단 렌더 HTML 길이`).toBeGreaterThan(0);
      expect(mainText(plainPage.html).length, `${c.path} 표지 없는 main 글 길이`).toBeGreaterThan(0);
      expect(mainText(taggedPage.html), `${c.path} main 글(공백 접음)`).toBe(mainText(plainPage.html));

      // 두 렌더 HTML 의 canonical 링크 수가 같고 href 에 utm_ 매개변수가 없다.
      const plainLinks = canonicalHrefs(plainPage.html);
      const taggedLinks = canonicalHrefs(taggedPage.html);
      expect(taggedLinks.length, `${c.path} <link rel="canonical"> 수`).toBe(plainLinks.length);
      expect(taggedLinks.map(utmParamCount), `${c.path} canonical href 의 utm_ 매개변수 수`).toEqual(taggedLinks.map(() => 0));

      // generateMetadata 결과가 깊게 같고 대표 주소 값에 `?` 와 utm_ 이 없다.
      if (plainMeta.kind !== "meta" || taggedMeta.kind !== "meta") continue;
      expect(taggedMeta.meta, `${c.path} generateMetadata 결과`).toEqual(plainMeta.meta);
      const plainRep = representativeUrls(plainMeta.meta);
      const taggedRep = representativeUrls(taggedMeta.meta);
      expect(taggedRep, `${c.path} alternates.canonical·openGraph.url`).toEqual(plainRep);
      expect(taggedMeta.meta.robots, `${c.path} robots`).toEqual(plainMeta.meta.robots);
      for (const value of [taggedRep.canonical, taggedRep.ogUrl]) {
        if (value === null) continue;
        expect(value.includes("?"), `${c.path} 대표 주소 ${value} 의 ?`).toBe(false);
        expect(value.includes("utm_"), `${c.path} 대표 주소 ${value} 의 utm_`).toBe(false);
      }
    }
  });
});
