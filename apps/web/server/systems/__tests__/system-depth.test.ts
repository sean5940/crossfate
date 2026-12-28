// @vitest-environment node
/** 체계 해설의 보기, 물음, 읽은 자료가 다섯 언어에 모두 있고 화면이 그릴 수 있는 모양인지 본다. 값이 맞는지는 `examples/` 가 본다. */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { SYSTEM_SLUGS } from "@/lib/systemGuide";
import { conventionsCopyCheck } from "@/server/guides/guide-copy";
import { guideBlockProblems, isCalendarDate } from "@/server/guides/guide-validate";
import { findPublicPage } from "@/server/seo/public-pages";

import { SYSTEM_DEPTH_LANGS, systemDepth, type SystemBlock, type SystemDepth, type SystemDepthLang } from "../system-depth";

/** 그 언어판이 운영에 처음 열린 날이다. */
const FIRST_OPENED: Readonly<Record<SystemDepthLang, string>> = {
  ko: "2026-09-07",
  en: "2026-11-01",
  ja: "2026-12-25",
  "zh-hant": "2026-12-26",
  th: "2026-12-26",
};

// 다섯 언어와 색인을 켠다. 켜지 않으면 공개 쪽 목록에 한국어만 남고 해설 글이 빠진다.
beforeAll(() => {
  vi.stubEnv("ENABLED_LOCALES", SYSTEM_DEPTH_LANGS.join(","));
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});
afterAll(() => {
  vi.unstubAllEnvs();
});

const PAGES = SYSTEM_DEPTH_LANGS.flatMap((lang) => SYSTEM_SLUGS.map((slug) => [lang, slug] as const));

const blocksOf = (depth: SystemDepth): readonly SystemBlock[] => [...depth.example.body, ...depth.questions.items.flatMap(({ body }) => body)];

/** 화면에 나가는 글을 모두 모은다. */
function textsOf(depth: SystemDepth): string[] {
  return [
    depth.example.title,
    depth.questions.title,
    ...depth.questions.items.map(({ question }) => question),
    ...blocksOf(depth).flatMap((block) => (block.kind === "table" ? [block.caption, ...block.head, ...block.rows.flat()] : [block.text])),
    ...depth.sources.map(({ text }) => text),
  ];
}

describe.each(PAGES)("%s 의 %s 해설", (lang, slug) => {
  const depth = systemDepth(lang, slug)!;

  it("보기에 계산한 표가 있고 물음과 자료가 셋 이상이다", () => {
    expect(depth).toBeDefined();
    expect(depth.example.body.some((block) => block.kind === "table")).toBe(true);
    expect(depth.example.body.filter((block) => block.kind === "paragraph").length).toBeGreaterThanOrEqual(2);
    expect(depth.questions.items.length).toBeGreaterThanOrEqual(3);
    expect(depth.sources.length).toBeGreaterThanOrEqual(3);
  });

  it("블록이 화면이 그리는 세 가지뿐이고 빈 글과 어긋난 표가 없다", () => {
    expect(blocksOf(depth).filter(({ kind }) => !["paragraph", "table", "link"].includes(kind))).toEqual([]);
    expect(blocksOf(depth).flatMap(guideBlockProblems)).toEqual([]);
    expect(textsOf(depth).filter((text) => text.trim() === "")).toEqual([]);
    for (const { body } of depth.questions.items) expect(body.some((block) => block.kind === "paragraph")).toBe(true);
  });

  it("다른 쪽 링크는 그 언어에 있는 쪽만 가리킨다", () => {
    const missing = blocksOf(depth).flatMap((block) => (block.kind === "link" && findPublicPage(block.to)?.paths.get(lang) === undefined ? [block.to] : []));
    expect(missing).toEqual([]);
  });

  it("읽은 자료는 저마다 다른 바깥 주소로 이어진다", () => {
    expect(guideBlockProblems({ kind: "sources", items: depth.sources })).toEqual([]);
    const hrefs = depth.sources.map(({ href }) => href);
    expect(hrefs.filter((href) => !href?.startsWith("https://") || href.includes("crossfate.app"))).toEqual([]);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

  it("처음 쓴 날은 그 언어판이 열린 날이고 고친 날은 그 뒤다", () => {
    expect(depth.datePublished).toBe(FIRST_OPENED[lang]);
    expect(isCalendarDate(depth.dateModified)).toBe(true);
    expect(depth.dateModified >= depth.datePublished).toBe(true);
  });

  it("규약 문서의 금지어와 AI 투 표현이 없다", () => {
    const check = conventionsCopyCheck();
    expect(textsOf(depth).flatMap((text) => check({ id: `${lang}/${slug}`, text, lang, slug }).map((reason) => `${reason} | ${text}`))).toEqual([]);
  });
});

it("글이 없는 언어와 없는 쪽에는 구획이 없다", () => {
  expect(systemDepth("vi", "saju")).toBeUndefined();
  expect(systemDepth("ko", "tarot")).toBeUndefined();
});
