// @vitest-environment node
/**
 * 해설 글 페이지 인수 테스트: 세 언어 10편씩과 각 주소(020), 첫 h1 과 짧은 답(023), 체계 비교 펼침(025), 제목·설명 메타(027).
 */

import { JSDOM } from "jsdom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getGuideArticles } from "@/server/guides/guide-source";

import { absoluteModulePath } from "../open-to-unlock/support/page-env";
import { ENV_JA, ENV_OPS, PROD_ORIGIN } from "./support/constants";
import { G_PAIR } from "./fixtures/guides";
import { pp } from "./support/public-urls";
import { resetRequestHost, setRequestHost } from "./support/request-host";
import { attempt, errorText, firstH1Text, layoutMetadataOf, metadataOf, renderOutcome, stubEnvs } from "./support/tc-helpers";

const useFixture = vi.hoisted(() => ({ value: false }));

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
// 홈이 부르는 connection() 은 요청 범위 밖에서 던지므로 아무것도 하지 않는 함수로 바꾼다.
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async () => (await import("./fixtures/private-pages")).seoStoreModule);
vi.mock("@/server/seo/release", () => ({ isIndexingReleased: () => true, SEO_INDEXING_ENV: "SEO_GEO_AEO_INDEXING" }));
// 025 만 [G_PAIR(ko), G_PAIR(en)] 를 쓰고 나머지는 실제 글 출처를 쓴다.
vi.mock("@/server/guides/guide-source", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/server/guides/guide-source")>();
  const fixtures = await import("./fixtures/guides");
  return { ...real, getGuideArticles: () => (useFixture.value ? [fixtures.G_PAIR.ko, fixtures.G_PAIR.en] : real.getGuideArticles()) };
});

beforeEach(() => {
  useFixture.value = false;
  stubEnvs({ ...ENV_OPS, NEXT_PUBLIC_SITE_URL: PROD_ORIGIN });
  setRequestHost(PROD_ORIGIN);
});

afterEach(() => {
  useFixture.value = false;
  vi.unstubAllEnvs();
  resetRequestHost();
});

const KEY = (name: string) => `ux.seo_geo_aeo.${name}`;

function parse(html: string): Document {
  return new JSDOM(html).window.document;
}

function guideUrl(lang: string, slug: string): string {
  return PROD_ORIGIN + pp(lang, `/guides/${slug}`);
}

describe("해설 글 30편", () => {
  it("TC-seo-geo-aeo-020 한국어·영어·일본어 해설 글이 각 10편이고 각 주소가 그 글을 보인다", async () => {
    // 일본어 글까지 보려고 일본어를 켠다.
    stubEnvs({ ...ENV_JA });
    const ko = await attempt(async () => (await import(/* @vite-ignore */ absoluteModulePath("apps/web/content/guides/articles.ko.ts"))) as { GUIDE_ARTICLES_KO: readonly unknown[] });
    const en = await attempt(async () => (await import(/* @vite-ignore */ absoluteModulePath("apps/web/content/guides/articles.en.ts"))) as { GUIDE_ARTICLES_EN: readonly unknown[] });
    expect(ko.ok, `articles.ko 불러오기 ${ko.ok ? "" : errorText(ko.error)}`).toBe(true);
    expect(en.ok, `articles.en 불러오기 ${en.ok ? "" : errorText(en.error)}`).toBe(true);
    expect(ko.ok && ko.value.GUIDE_ARTICLES_KO.length, "GUIDE_ARTICLES_KO 길이").toBe(10);
    expect(en.ok && en.value.GUIDE_ARTICLES_EN.length, "GUIDE_ARTICLES_EN 길이").toBe(10);

    const articles = getGuideArticles();
    expect(articles.length, "getGuideArticles 글 수").toBe(30);
    expect(articles.slice(0, 10).every((a) => a.lang === "ko"), "앞 10편이 ko").toBe(true);
    expect(articles.slice(10, 20).every((a) => a.lang === "en"), "가운데 10편이 en").toBe(true);
    expect(articles.slice(20).every((a) => a.lang === "ja"), "뒤 10편이 ja").toBe(true);
    const pairs = articles.map((a) => `${a.lang}|${a.slug}`);
    expect(new Set(pairs).size, "(slug, lang) 중복 없음").toBe(pairs.length);

    const problems: string[] = [];
    for (const article of articles) {
      const rendered = await renderOutcome(guideUrl(article.lang, article.slug));
      if (rendered.state !== "ok") problems.push(`${article.lang}/${article.slug}: ${rendered.state} ${rendered.error}`);
      else if (firstH1Text(rendered.html) !== article.title) problems.push(`${article.lang}/${article.slug}: 첫 h1 이 title 과 다름`);
    }
    expect(problems.slice(0, 10), `렌더 어긋남 ${problems.length}건 (앞 10건)`).toEqual([]);

    const page = await attempt(async () => (await import("@/app/[locale]/guides/[slug]/page")).generateStaticParams());
    expect(page.ok, page.ok ? "" : errorText(page.error)).toBe(true);
    const staticSet = new Set((page.ok ? page.value : []).map((p) => `${p.locale}|${p.slug}`));
    expect([...staticSet].sort(), "generateStaticParams 집합").toEqual([...pairs].sort());

    const validate = await attempt(async () => (await import("@/server/guides/guide-validate")).validateGuideArticles(articles));
    expect(validate.ok && validate.value, "validateGuideArticles").toEqual([]);

    const routing = await attempt(() => import("@/server/guides/guide-routing"));
    expect(routing.ok, routing.ok ? "" : errorText(routing.error)).toBe(true);
    for (const article of articles) {
      expect(routing.ok && routing.value.guidePath(article.lang, article.slug), `guidePath ${article.lang}/${article.slug}`).toBe(pp(article.lang, `/guides/${article.slug}`));
    }
  }, 300_000);
});

describe("해설 글 문서 구조", () => {
  it("TC-seo-geo-aeo-023 해설 글의 첫 h1 이 대상 질문을 담고 바로 다음 요소가 짧은 답 문단이다", async () => {
    // 일본어 글까지 보려고 일본어를 켠다.
    stubEnvs({ ...ENV_JA });
    const articles = getGuideArticles();
    expect(articles.length, "검사할 글 수").toBeGreaterThan(0);

    const problems: string[] = [];
    for (const article of articles) {
      const label = `${article.lang}/${article.slug}`;
      const rendered = await renderOutcome(guideUrl(article.lang, article.slug));
      if (rendered.state !== "ok") {
        problems.push(`${label}: 렌더 ${rendered.state} ${rendered.error}`);
        continue;
      }
      const h1 = parse(rendered.html).querySelector("h1");
      if (h1?.getAttribute("data-ux-key") !== KEY("01.page_title")) problems.push(`${label}: 첫 h1 의 data-ux-key 가 ${h1?.getAttribute("data-ux-key")}`);
      if (!(h1?.textContent ?? "").includes(article.targetQuery)) problems.push(`${label}: h1 텍스트에 targetQuery 없음`);
      const next = h1?.nextElementSibling;
      if (next?.tagName !== "P") problems.push(`${label}: h1 다음 형제가 p 아님`);
      if (next?.getAttribute("data-ux-key") !== KEY("01.short_answer")) problems.push(`${label}: 다음 요소 data-ux-key 어긋남`);
      if ((next?.textContent ?? "").trim() !== article.shortAnswer) problems.push(`${label}: 짧은 답 텍스트 어긋남`);
    }
    expect(problems.slice(0, 10), `문서 구조 어긋남 ${problems.length}건 (앞 10건)`).toEqual([]);
  }, 300_000);
});

describe("체계 비교 펼침", () => {
  it("TC-seo-geo-aeo-025 체계 비교가 있는 해설 글 페이지는 비교를 접힘 없이 보인다", async () => {
    useFixture.value = true;
    for (const lang of ["ko", "en"] as const) {
      const article = G_PAIR[lang];
      const rendered = await renderOutcome(guideUrl(lang, "fixture-pair"));
      expect(rendered.state, `${lang} fixture-pair 렌더 ${rendered.error}`).toBe("ok");
      const doc = parse(rendered.html);
      const blocks = doc.querySelectorAll(`[data-ux-key="${KEY("01.compare_block")}"]`);
      expect(blocks.length, `${lang} compare_block 수`).toBe(1);
      const block = blocks[0] as Element;

      expect(block.closest("details"), `${lang} 조상 details`).toBeNull();
      expect(block.querySelectorAll("details, summary").length, `${lang} 자손 details·summary`).toBe(0);
      for (let node: Element | null = block; node !== null; node = node.parentElement) {
        expect(node.hasAttribute("hidden"), `${lang} hidden 속성 ${node.tagName}`).toBe(false);
        expect(node.getAttribute("aria-hidden"), `${lang} aria-hidden ${node.tagName}`).not.toBe("true");
        expect(/display\s*:\s*none/i.test(node.getAttribute("style") ?? ""), `${lang} 인라인 display:none ${node.tagName}`).toBe(false);
      }

      const text = block.textContent ?? "";
      const compare = article.body.find((b) => b.kind === "compare");
      const rows = compare?.kind === "compare" ? compare.rows : [];
      expect(rows.length, `${lang} 픽스처 비교 행 수`).toBe(2);
      for (const row of rows) {
        for (const value of [row.system, row.basedOn, row.looksAt]) expect(text, `${lang} 블록 텍스트에 ${value}`).toContain(value);
      }
    }
  });
});

describe("해설 글 메타", () => {
  it("TC-seo-geo-aeo-027 해설 글의 제목·설명 메타가 그 글의 것이고 서로 겹치지 않는다", async () => {
    // 일본어 글까지 보려고 일본어를 켠다.
    stubEnvs({ ...ENV_JA });
    const articles = getGuideArticles();
    expect(articles.length, "검사할 글 수").toBeGreaterThan(0);

    const layout = await attempt(() => layoutMetadataOf("ko"));
    expect(layout.ok, `루트 레이아웃 메타데이터 ${layout.ok ? "" : errorText(layout.error)}`).toBe(true);
    const title = layout.ok ? (layout.value.title as { template?: unknown } | string | undefined) : undefined;
    const template = typeof title === "object" && typeof title?.template === "string" ? title.template : "%s";

    const problems: string[] = [];
    const titles: string[] = [];
    const descriptions: string[] = [];
    for (const article of articles) {
      const label = `${article.lang}/${article.slug}`;
      const meta = await attempt(() => metadataOf(guideUrl(article.lang, article.slug)));
      if (!meta.ok) {
        problems.push(`${label}: generateMetadata 실패 ${errorText(meta.error)}`);
        continue;
      }
      const raw = meta.value.title;
      const own = typeof raw === "string" ? raw : typeof raw === "object" && raw !== null && "absolute" in raw ? String((raw as { absolute: unknown }).absolute) : "";
      const applied = template.replace("%s", own);
      titles.push(applied);
      descriptions.push(String(meta.value.description ?? ""));
      if (!applied.includes(article.title)) problems.push(`${label}: 제목에 글 title 없음 (${applied})`);
      if (meta.value.description !== article.summary) problems.push(`${label}: description 이 summary 와 다름`);
    }
    expect(problems.slice(0, 10), `메타 어긋남 ${problems.length}건 (앞 10건)`).toEqual([]);
    expect(new Set(titles).size, "겹치는 제목 쌍").toBe(titles.length);
    expect(new Set(descriptions).size, "겹치는 description 쌍").toBe(descriptions.length);
  }, 300_000);
});
