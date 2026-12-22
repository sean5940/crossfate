// @vitest-environment node
/**
 * 해설 묶음의 이어 읽기 표와 그려진 링크를 본다. TC-global-reach-10k-008·009·010.
 * 페이지는 종류별 시험 진입점으로 그린 서버 HTML 이고 자바스크립트를 돌리지 않는다.
 */

import { beforeAll, describe, expect, it, vi } from "vitest";

import type { ClusterRef } from "@/content/guides/cluster-related";

import { htmlLangOf } from "../../../integration_test/acceptance/seo-geo-aeo/support/page-call";
import { stubEnvs } from "../../../integration_test/acceptance/seo-geo-aeo/support/tc-helpers";

import { LANGS, OPS_ENV, absolute, langOfUrl, publicPages, renderClusterPages, responseOf, sameForm, sitemapUrls, withDocument } from "./support/seo-site";
import type { ClusterKindName, ClusterPageHtml, Lang } from "./support/seo-site";

vi.setConfig({ testTimeout: 240_000 }); // 해설 묶음 페이지와 링크가 가리키는 페이지를 모두 렌더한다
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/seo-geo-aeo/support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);

const KINDS: readonly ClusterKindName[] = ["guide", "system", "compare"];
const LIST = '[data-ux-key="ux.global_reach_10k.02.related_list"]';
const LINK = 'a[data-ux-key="ux.global_reach_10k.02.related_link"]';
const START_LINK = '[data-ux-key="ux.seo_geo_aeo.01.start_link"]';
const START_LEAD = '[data-ux-key="ux.seo_geo_aeo.01.start_lead"]';
const COMPARE_BLOCK = '[data-ux-key="ux.seo_geo_aeo.01.compare_block"]';
const TITLES: Readonly<Record<Lang, string>> = { ko: "이어서 읽기", en: "Keep reading" };

beforeAll(() => {
  stubEnvs(OPS_ENV);
});

const hrefsIn = (html: string): string[] => withDocument(html, (doc) => [...doc.querySelectorAll(`${LIST} ${LINK}`)].map((node) => node.getAttribute("href") ?? ""));

/** 앞 요소가 뒤 요소보다 문서 순서에서 먼저 나오는지 본다. */
const isBefore = (first: Element, second: Element): boolean => (first.compareDocumentPosition(second) & 4) !== 0; // 4 = DOCUMENT_POSITION_FOLLOWING

describe("이어 읽기 표", () => {
  it("TC-global-reach-10k-008 두 언어의 해설 묶음 페이지마다 같은 언어 대상 둘 이상을 든다", async () => {
    const { listClusterPages, relatedReadingFor, validateClusterRelated, clusterRefKey } = await import("@/server/guides/cluster-related");
    const { CLUSTER_RELATED } = await import("@/content/guides/cluster-related");
    const known = new Set((await sitemapUrls()).map(sameForm));
    const pages = await publicPages();

    expect.soft(validateClusterRelated(), "기본 표의 문제 줄").toEqual([]);

    for (const lang of LANGS) {
      const refs = listClusterPages(lang, OPS_ENV);
      const registered = pages.filter((page) => KINDS.some((kind) => kind === page.kind) && page.paths.has(lang)).map((page) => `${page.kind}:${page.slug}`);
      expect.soft(refs.length, `${lang} 해설 묶음 페이지 수`).toBeGreaterThanOrEqual(3);
      expect.soft(refs.map((ref) => `${ref.kind}:${ref.slug}`).sort(), `${lang} 해설 묶음과 등록표`).toEqual(registered.sort());
      expect.soft(Object.keys(CLUSTER_RELATED[lang]).sort(), `${lang} 표의 키`).toEqual(registered.sort());

      const wrong: string[] = [];
      for (const ref of refs) {
        const key = clusterRefKey(ref);
        const items = relatedReadingFor(ref, lang, OPS_ENV);
        const hrefs = items.map((item) => item.href);
        if (items.length < 2) wrong.push(`${key}: ${items.length}개`);
        if (new Set(hrefs).size !== hrefs.length) wrong.push(`${key}: 겹침`);
        for (const item of items) {
          const own = pages.find((page) => page.kind === ref.kind && page.slug === ref.slug)?.paths.get(lang);
          if (item.href === own || clusterRefKey(item.ref) === key) wrong.push(`${key}: 자기 자신`);
          if (langOfUrl(item.href) !== lang) wrong.push(`${key}: 다른 언어 ${item.href}`);
          if (!known.has(sameForm(item.href))) wrong.push(`${key}: 사이트맵 밖 ${item.href}`);
          if (item.title.trim() === "" || item.summary.trim() === "") wrong.push(`${key}: 빈 글 ${item.href}`);
        }
      }
      expect.soft(wrong, `${lang} 어긋난 항목`).toEqual([]);
    }
  });

  it("TC-global-reach-10k-008 잘못 적은 표는 이유마다 한 줄로 잡힌다", async () => {
    const { validateClusterRelated } = await import("@/server/guides/cluster-related");
    const pages = await publicPages();
    type Table = Record<Lang, Record<string, readonly ClusterRef[]>>;
    /** 항목마다 다음 두 항목을 가리키는 올바른 표다. */
    const soundTable = (): Table => {
      const table: Table = { ko: {}, en: {} };
      for (const lang of LANGS) {
        const refs = pages.flatMap((page): ClusterRef[] => {
          const kind = KINDS.find((k) => k === page.kind);
          return kind !== undefined && page.slug !== null && page.paths.has(lang) ? [{ kind, slug: page.slug }] : [];
        });
        refs.forEach((ref, i) => {
          table[lang][`${ref.kind}:${ref.slug}`] = [1, 2].map((step) => refs[(i + step) % refs.length] as ClusterRef);
        });
      }
      return table;
    };
    const target = "system:saju";
    const self: ClusterRef = { kind: "system", slug: "saju" };
    const thai: ClusterRef = { kind: "system", slug: "thai" };
    const western: ClusterRef = { kind: "system", slug: "western" };
    const linesOf = (change: (table: Table) => void): readonly string[] => {
      const table = soundTable();
      expect(Object.keys(table.en), "손 표의 영어 키").toContain(target);
      change(table);
      return validateClusterRelated(table, OPS_ENV);
    };

    expect.soft(linesOf(() => undefined), "올바른 표").toEqual([]);
    expect.soft(linesOf((table) => (table.ko[target] = [thai])), "대상 하나").toEqual([`ko ${target}: fewer_than_min`]);
    expect.soft(linesOf((table) => (table.ko[target] = [self, thai, western])), "자기 자신").toEqual([`ko ${target}: self`]);
    expect.soft(linesOf((table) => (table.en[target] = [thai, western, { kind: "guide", slug: "korean-only-guide" }])), "영어 판이 없는 대상").toEqual([`en ${target}: missing_target`]);
    expect.soft(linesOf((table) => delete table.ko[target]), "빠진 항목").toEqual([`ko ${target}: missing_entry`]);
    expect.soft(linesOf((table) => (table.ko[target] = [thai, western, thai])), "같은 대상 두 번").toEqual([`ko ${target}: duplicate`]);
  });
});

describe("그려진 해설 묶음 페이지", () => {
  it("TC-global-reach-10k-009 본문에 이어 읽기 링크 둘 이상과 같은 언어 개인 결과 입구가 있고 입구가 입력 화면을 연다", async () => {
    const { birthInputPath } = await import("@/server/guides/guide-routing");
    const pages = await renderClusterPages(KINDS);
    for (const lang of LANGS) {
      for (const kind of KINDS) expect(pages.filter((page) => page.locale === lang && page.kind === kind).length, `${lang} ${kind} 페이지 수`).toBeGreaterThan(0);
    }
    const paths = new Map(pages.map((page) => [page.path, page.locale]));

    const wrong: string[] = [];
    const checkPage = (page: ClusterPageHtml): void => {
      const report = (text: string): void => void wrong.push(`${page.path}: ${text}`);
      withDocument(page.html, (doc) => {
        const lists = [...doc.querySelectorAll(`section${LIST}`)];
        const list = lists[0];
        if (lists.length !== 1 || list === undefined) report(`이어 읽기 목록 ${lists.length}개`);
        else {
          const heading = list.querySelector("h2, h3")?.textContent?.trim();
          if (heading !== TITLES[page.locale]) report(`목록 제목 ${heading}`);
          const block = doc.querySelector(COMPARE_BLOCK);
          if (block !== null && !isBefore(block, list)) report("목록이 비교 블록보다 앞");
          const lead = doc.querySelector(START_LEAD);
          if (lead === null || !isBefore(list, lead)) report("목록이 결과 안내보다 뒤");
        }
        // 스크립트 요소를 지운 뒤에도 링크가 남아야 한다.
        for (const script of [...doc.querySelectorAll("script")]) script.remove();
        const hrefs = [...doc.querySelectorAll(`${LIST} ${LINK}`)].map((node) => node.getAttribute("href") ?? "");
        if (hrefs.length < 2) report(`이어 읽기 링크 ${hrefs.length}개`);
        for (const href of hrefs) {
          if (href === page.path) report("자기 주소 링크");
          if (paths.get(href) !== page.locale) report(`같은 언어 해설 묶음이 아닌 링크 ${href}`);
        }
        const starts = [...doc.querySelectorAll(START_LINK)].map((node) => (node.matches("a") ? node : node.querySelector("a"))?.getAttribute("href"));
        if (starts.length === 0 || starts.some((href) => href !== birthInputPath(page.locale))) report(`개인 결과 입구 ${starts.join(" ")}`);
      });
    };
    pages.forEach(checkPage);
    expect.soft(wrong, "어긋난 페이지").toEqual([]);

    const targets = new Set(pages.flatMap((page) => hrefsIn(page.html)));
    const broken: string[] = [];
    for (const href of targets) if ((await responseOf(absolute(href))).status !== 200) broken.push(href);
    expect.soft(broken, "200 이 아닌 이어 읽기 대상").toEqual([]);

    for (const lang of LANGS) {
      const view = await responseOf(absolute(birthInputPath(lang)));
      expect.soft(view.status, `${lang} 입력 화면 상태`).toBe(200);
      expect.soft(htmlLangOf(view.html), `${lang} 입력 화면 언어`).toBe(lang);
      expect.soft(withDocument(view.html, (doc) => doc.querySelectorAll('form [name="date"]').length), `${lang} 생년월일 입력 요소 수`).toBeGreaterThan(0);
    }
  });

  it("TC-global-reach-10k-010 이어 읽기 링크가 다른 언어나 사이트맵 밖으로 가지 않고 빈 목록은 그리지 않는다", async () => {
    const { RelatedReadingBlock } = await import("@/components/guides/RelatedReadingBlock");
    const pages = await renderClusterPages(KINDS);
    const known = new Set((await sitemapUrls()).map(sameForm));
    const links = pages.flatMap((page) => hrefsIn(page.html).map((href) => ({ locale: page.locale, from: page.path, href })));

    expect.soft(links.length, "모은 링크 수").toBeGreaterThanOrEqual(pages.length * 2);
    expect.soft(links.filter((link) => link.locale === "ko" && link.href.startsWith("/en/")), "한국어 판의 영어 링크").toEqual([]);
    expect.soft(links.filter((link) => link.locale === "en" && !link.href.startsWith("/en/")), "영어 판의 한국어 링크").toEqual([]);
    expect.soft(links.filter((link) => !known.has(sameForm(link.href))), "사이트맵 밖 링크").toEqual([]);
    for (const lang of LANGS) expect.soft(RelatedReadingBlock({ items: [], locale: lang }), `${lang} 빈 목록`).toBeNull();
  });
});
