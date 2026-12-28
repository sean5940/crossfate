// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 해설 글 화면 컴포넌트 인수 테스트(widget): 하이드레이트 경고(017), 해설 글 화면의 Key·순서·고정 문구(024), 목록과 홈 링크(029).
 * 컴포넌트와 문구 모듈은 동적 import 로 불러 스텁이나 구현의 예외가 assertion 실패로 보이게 한다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import type { GuideArticle, GuideLang } from "@/server/guides/guide-types";

import { G_EN_ONLY, G_KO_ONLY, G_PAIR, React, ReactDOMServer, requireFromWeb } from "./support/widget-shared";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  document.body.innerHTML = "";
});

type Attempt<T> = { ok: true; value: T; error: null } | { ok: false; value: null; error: unknown };

async function attempt<T>(run: () => T | Promise<T>): Promise<Attempt<T>> {
  try {
    return { ok: true, value: await run(), error: null };
  } catch (error) {
    return { ok: false, value: null, error };
  }
}

function errorText(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}

const KEY = (name: string) => `ux.seo_geo_aeo.${name}`;
const byKey = (root: ParentNode, name: string) => [...root.querySelectorAll(`[data-ux-key="${KEY(name)}"]`)];

const EXPECTED_UX_KEYS = [
  "01.page_title",
  "01.short_answer",
  "01.body",
  "01.compare_block",
  "01.compare_heading",
  "01.start_lead",
  "01.start_link",
  "02.page_title",
  "02.article_list",
  "02.article_link",
  "03.guide_index_link",
].map(KEY);

/**
 * 테스트 계획 고정 문구(UXDR-0010 2절). 구현 상수와 글자까지 같은지 먼저 본다.
 * 2026-12-28 에 글 끝의 자료·쓴 곳·날짜와 목록의 주제 묶음 문구 여덟을 더했다. 앞의 일곱은 그대로다.
 */
const FIXED_COPY = {
  ko: {
    indexTitle: "해설 글 모음",
    homeLink: "해설 글 모음 보기",
    compareHeading: "체계별 비교",
    compareBasedOn: "기준:",
    compareLooksAt: "보는 것:",
    startLead: "내 생년월일로 무료 결과를 만들어 볼 수 있습니다.",
    startLink: "무료 결과 만들기",
    sourcesTitle: "읽은 자료",
    writtenBy: "쓴 곳",
    firstWritten: "처음 쓴 날",
    lastEdited: "고친 날",
    topicCalculation: "계산이 궁금할 때",
    topicSigns: "띠와 유형",
    topicFamily: "집안 행사와 명절",
    topicKorean: "한국 이름과 말",
  },
  en: {
    indexTitle: "Guides",
    homeLink: "Browse guides",
    compareHeading: "Compare the systems",
    compareBasedOn: "Based on:",
    compareLooksAt: "Looks at:",
    startLead: "You can make a free result from your birth date.",
    startLink: "Make my free result",
    sourcesTitle: "What we read",
    writtenBy: "Written by",
    firstWritten: "First published",
    lastEdited: "Last updated",
    topicCalculation: "How it's calculated",
    topicSigns: "Zodiac animals and types",
    topicFamily: "Korean family rites and holidays",
    topicKorean: "Korean names and phrases",
  },
} as const;

type Copy = (typeof FIXED_COPY)[GuideLang];

async function loadCopy(): Promise<Record<GuideLang, Copy>> {
  const mod = await attempt(() => import("@/server/guides/guide-ui-copy"));
  expect(mod.ok, `guide-ui-copy 불러오기 ${mod.ok ? "" : errorText(mod.error)}`).toBe(true);
  const copy = mod.ok ? (mod.value.GUIDE_UI_COPY as unknown as Record<GuideLang, Copy>) : FIXED_COPY;
  for (const lang of ["ko", "en"] as const) {
    expect(copy[lang], `${lang} GUIDE_UI_COPY 고정 문구`).toEqual(FIXED_COPY[lang]);
  }
  return copy;
}

async function loadKeys(): Promise<void> {
  const mod = await attempt(() => import("@/components/guides/ux-key"));
  expect(mod.ok, `ux-key 불러오기 ${mod.ok ? "" : errorText(mod.error)}`).toBe(true);
  expect([...(mod.ok ? mod.value.SEO_GEO_AEO_UX_KEYS : [])], "SEO_GEO_AEO_UX_KEYS").toEqual(EXPECTED_UX_KEYS);
}

type AnyComponent = React.ComponentType<Record<string, unknown>>;

async function loadComponent(path: "GuideArticleView" | "GuideIndexList" | "GuideIndexLink"): Promise<AnyComponent> {
  const loaders = {
    GuideArticleView: () => import("@/components/guides/GuideArticleView"),
    GuideIndexList: () => import("@/components/guides/GuideIndexList"),
    GuideIndexLink: () => import("@/components/guides/GuideIndexLink"),
  };
  const mod = await attempt(() => loaders[path]());
  expect(mod.ok, `${path} 불러오기 ${mod.ok ? "" : errorText(mod.error)}`).toBe(true);
  return (mod.ok ? (mod.value as Record<string, unknown>)[path] : () => null) as AnyComponent;
}

/** 서버에서 그리는 HTML 을 컨테이너에 넣어 DOM 으로 읽는다. */
function mount(component: AnyComponent, props: Record<string, unknown>): HTMLElement {
  const container = document.createElement("div");
  container.innerHTML = ReactDOMServer.renderToStaticMarkup(React.createElement(component, props));
  document.body.append(container);
  return container;
}

async function birthInputPath(lang: GuideLang): Promise<string> {
  const mod = await attempt(() => import("@/server/guides/guide-routing"));
  expect(mod.ok, `guide-routing 불러오기 ${mod.ok ? "" : errorText(mod.error)}`).toBe(true);
  return mod.ok ? mod.value.birthInputPath(lang) : "";
}

describe("JSON-LD 와 해설 글 화면 하이드레이트", () => {
  it("TC-seo-geo-aeo-017 JSON-LD 와 해설 글 화면을 시각이 바뀐 뒤 하이드레이트해도 불일치 경고가 없다", async () => {
    const article: GuideArticle = G_PAIR.ko;
    const copy = await loadCopy();
    const jsonLdMod = await attempt(() => import("@/server/seo/json-ld"));
    const scriptMod = await attempt(() => import("@/components/seo/JsonLdScript"));
    expect(jsonLdMod.ok, `json-ld 불러오기 ${jsonLdMod.ok ? "" : errorText(jsonLdMod.error)}`).toBe(true);
    expect(scriptMod.ok, `JsonLdScript 불러오기 ${scriptMod.ok ? "" : errorText(scriptMod.error)}`).toBe(true);
    const View = await loadComponent("GuideArticleView");
    const Script = (scriptMod.ok ? scriptMod.value.JsonLdScript : () => null) as unknown as AnyComponent;
    const json = await attempt(() => (jsonLdMod.ok ? jsonLdMod.value.articleJsonLd({ article, canonical: `https://crossfate.example/guides/${article.slug}` }) : ""));
    expect(json.ok && json.value.length > 0, "articleJsonLd 원문이 비어 있지 않다").toBe(true);
    const jsonText = json.ok ? json.value : "";

    const tree = () => React.createElement(React.Fragment, null, React.createElement(Script, { json: jsonText }), React.createElement(View, { article, copy: copy.ko }));
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const warns = vi.spyOn(console, "warn").mockImplementation(() => {});
    const recoverable = vi.fn();
    const { hydrateRoot } = requireFromWeb("react-dom/client") as typeof import("react-dom/client");
    const { act } = await import("@testing-library/react");

    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-10-22T12:00:00+09:00"));
    const container = document.createElement("div");
    container.innerHTML = ReactDOMServer.renderToString(tree());
    document.body.append(container);
    const firstScript = container.querySelector('script[type="application/ld+json"]');
    expect(firstScript, "서버 HTML 의 JSON-LD script").not.toBeNull();
    const firstText = firstScript?.textContent ?? "";

    vi.setSystemTime(new Date("2027-03-01T12:00:00+09:00"));
    await act(async () => {
      hydrateRoot(container, tree(), { onRecoverableError: recoverable });
    });

    const hydrationCalls = [...errors.mock.calls, ...warns.mock.calls].filter((call) => /hydrat/i.test(call.map(String).join(" ")));
    expect(hydrationCalls.length, "hydration 을 담은 console.error·warn 호출").toBe(0);
    expect(recoverable.mock.calls.length, "onRecoverableError 호출").toBe(0);
    expect(container.querySelector('script[type="application/ld+json"]')?.textContent, "하이드레이트 뒤 JSON-LD 원문").toBe(firstText);
  });
});

describe("해설 글 화면 컴포넌트", () => {
  it("TC-seo-geo-aeo-024 해설 글 화면이 Key 순서와 고정 문구를 지키고 접힘과 결제 진입점이 없다", async () => {
    await loadKeys();
    const copy = await loadCopy();
    const View = await loadComponent("GuideArticleView");
    const paidMod = await attempt(() => import("@/server/paid-sale/paid-entry"));
    expect(paidMod.ok, `paid-entry 불러오기 ${paidMod.ok ? "" : errorText(paidMod.error)}`).toBe(true);

    const cases: { label: string; lang: GuideLang; article: GuideArticle }[] = [
      { label: "G_PAIR ko", lang: "ko", article: G_PAIR.ko },
      { label: "G_PAIR en", lang: "en", article: G_PAIR.en },
      { label: "G_KO_ONLY", lang: "ko", article: G_KO_ONLY },
    ];
    for (const { label, lang, article } of cases) {
      const text = copy[lang];
      const container = mount(View, { article, copy: text });
      const h1 = byKey(container, "01.page_title")[0];
      const shortAnswer = byKey(container, "01.short_answer")[0];
      const body = byKey(container, "01.body")[0] as Element;
      const lead = byKey(container, "01.start_lead")[0];
      const link = byKey(container, "01.start_link")[0];

      expect(h1?.tagName, `${label} page_title 태그`).toBe("H1");
      expect(shortAnswer?.tagName, `${label} short_answer 태그`).toBe("P");
      expect(h1?.nextElementSibling, `${label} h1 바로 다음 형제`).toBe(shortAnswer);
      const ordered = [h1, shortAnswer, body, lead, link];
      for (let i = 1; i < ordered.length; i += 1) {
        const before = ordered[i - 1] as Element;
        const after = ordered[i] as Element;
        expect(before.compareDocumentPosition(after) & Node.DOCUMENT_POSITION_FOLLOWING, `${label} 문서 순서 ${i}`).toBeTruthy();
      }

      const expectedTags = article.body.map((block) => (block.kind === "heading" ? "H2" : block.kind === "paragraph" ? "P" : "SECTION"));
      expect([...body.children].map((child) => child.tagName), `${label} body 자식 차례`).toEqual(expectedTags);

      const compare = article.body.find((block) => block.kind === "compare");
      const blocks = byKey(container, "01.compare_block");
      const headings = byKey(container, "01.compare_heading");
      if (compare?.kind === "compare") {
        expect(blocks.length, `${label} compare_block 수`).toBe(1);
        const block = blocks[0] as Element;
        expect(headings.length, `${label} compare_heading 수`).toBe(1);
        expect(headings[0]?.tagName, `${label} compare_heading 태그`).toBe("H2");
        expect(headings[0]?.textContent?.trim(), `${label} compare_heading 텍스트`).toBe(text.compareHeading);
        const rows = [...block.querySelectorAll("dl")];
        expect(rows.length, `${label} 행마다 dl 하나`).toBe(compare.rows.length);
        rows.forEach((dl, i) => {
          const row = compare.rows[i] as (typeof compare.rows)[number];
          const dlText = dl.textContent ?? "";
          for (const part of [row.system, text.compareBasedOn, row.basedOn, text.compareLooksAt, row.looksAt]) {
            expect(dlText, `${label} 행 ${i} 에 ${part}`).toContain(part);
          }
        });
        expect(block.closest("details"), `${label} 조상 details`).toBeNull();
        expect(block.querySelectorAll("details, summary").length, `${label} 자손 details·summary`).toBe(0);
      } else {
        expect(blocks.length, `${label} compare_block 없음`).toBe(0);
        expect(headings.length, `${label} compare_heading 없음`).toBe(0);
      }

      expect(lead?.textContent?.trim(), `${label} start_lead`).toBe(text.startLead);
      expect(link?.tagName, `${label} start_link 태그`).toBe("A");
      expect(link?.textContent?.trim(), `${label} start_link 텍스트`).toBe(text.startLink);
      expect(link?.getAttribute("href"), `${label} start_link href`).toBe(await birthInputPath(lang));
      const paragraphs = [...body.children].filter((child) => child.tagName === "P");
      const lastParagraph = paragraphs[paragraphs.length - 1] as Element;
      expect(lastParagraph.compareDocumentPosition(link as Element) & Node.DOCUMENT_POSITION_FOLLOWING, `${label} start_link 가 본문 끝 문단 뒤`).toBeTruthy();

      // `data-ui` 는 공통 부품 표지다(ADR-0078 2.2). 문구 키와 이 표지만 허용한다.
      const strayData = [...container.querySelectorAll("*")].flatMap((node) => node.getAttributeNames().filter((name) => name.startsWith("data-") && !["data-ux-key", "data-ui"].includes(name)));
      expect(strayData, `${label} data-ux-key·data-ui 밖의 data-* 속성`).toEqual([]);
      expect(paidMod.ok && paidMod.value.countPaidEntryPoints(container), `${label} 결제 진입점 수`).toBe(0);
    }
  });
});

describe("해설 글 목록과 홈 링크 컴포넌트", () => {
  it("TC-seo-geo-aeo-029 목록과 홈 링크가 언어별 Key·문구·차례를 지키고 한국어 주소에 /ko 가 없다", async () => {
    await loadKeys();
    const copy = await loadCopy();
    const List = await loadComponent("GuideIndexList");
    const Link = await loadComponent("GuideIndexLink");
    const sets: { lang: GuideLang; articles: GuideArticle[]; base: string }[] = [
      { lang: "ko", articles: [G_PAIR.ko, G_KO_ONLY], base: "/guides" },
      { lang: "en", articles: [G_PAIR.en, G_EN_ONLY], base: "/en/guides" },
    ];
    for (const { lang, articles, base } of sets) {
      const text = copy[lang];
      const list = mount(List, { lang, articles, copy: text });
      const title = byKey(list, "02.page_title")[0];
      expect(title?.tagName, `${lang} 목록 제목 태그`).toBe("H1");
      expect(title?.textContent?.trim(), `${lang} 목록 제목`).toBe(text.indexTitle);

      const ul = byKey(list, "02.article_list")[0];
      expect(ul?.tagName, `${lang} 목록 태그`).toBe("UL");
      const items = [...(ul?.querySelectorAll(":scope > li") ?? [])];
      expect(items.length, `${lang} li 수`).toBe(articles.length);
      const hrefs: string[] = [];
      items.forEach((li, i) => {
        const anchors = byKey(li, "02.article_link");
        expect(anchors.length, `${lang} li ${i} 의 article_link`).toBe(1);
        const anchor = anchors[0] as Element;
        const article = articles[i] as GuideArticle;
        expect(anchor.tagName, `${lang} li ${i} 링크 태그`).toBe("A");
        expect(anchor.textContent?.trim(), `${lang} li ${i} 링크 텍스트`).toBe(article.title);
        expect(anchor.getAttribute("href"), `${lang} li ${i} href`).toBe(`${base}/${article.slug}`);
        hrefs.push(anchor.getAttribute("href") ?? "");
      });

      const home = mount(Link, { lang });
      const homeLink = byKey(home, "03.guide_index_link")[0];
      expect(homeLink?.tagName, `${lang} 홈 링크 태그`).toBe("A");
      expect(homeLink?.getAttribute("href"), `${lang} 홈 링크 href`).toBe(base);
      expect(homeLink?.textContent?.trim(), `${lang} 홈 링크 텍스트`).toBe(text.homeLink);
      for (const href of [...hrefs, homeLink?.getAttribute("href") ?? ""]) {
        expect(href.startsWith("/ko"), `${lang} /ko 로 시작하는 href ${href}`).toBe(false);
      }
    }
  });
});
