/** 체계 해설과 비교 쪽에 붙인 글이 화면이 그릴 수 있는 모양이고 문구 규약을 지키는지 본다. 값이 맞는지는 `examples/` 가 본다. */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { conventionsCopyCheck } from "@/server/guides/guide-copy";
import { guideBlockProblems, isCalendarDate } from "@/server/guides/guide-validate";
import { findPublicPage } from "@/server/seo/public-pages";

import { SYSTEM_DEPTH_LANGS, type SystemBlock, type SystemDepth, type SystemDepthLang } from "../system-depth";

/** 두 종류의 쪽은 언어마다 같은 날 처음 열렸다. */
const FIRST_OPENED: Readonly<Record<SystemDepthLang, string>> = {
  ko: "2026-09-07",
  en: "2026-11-01",
  ja: "2026-12-25",
  "zh-hant": "2026-12-26",
  th: "2026-12-26",
};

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

interface DepthPages {
  slugs: readonly string[];
  read: (locale: string, slug: string) => SystemDepth | undefined;
  minQuestions: number;
}

export function describeDepthPages({ slugs, read, minQuestions }: DepthPages): void {
  // 다섯 언어와 색인을 켠다. 켜지 않으면 공개 쪽 목록에 한국어만 남고 해설 글이 빠진다.
  beforeAll(() => {
    vi.stubEnv("ENABLED_LOCALES", SYSTEM_DEPTH_LANGS.join(","));
    vi.stubEnv("GLOBAL_LAUNCH", "on");
    vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
  });
  afterAll(() => {
    vi.unstubAllEnvs();
  });

  describe.each(SYSTEM_DEPTH_LANGS.flatMap((lang) => slugs.map((slug) => [lang, slug] as const)))("%s 의 %s", (lang, slug) => {
    const depth = read(lang, slug)!;

    it("보기에 계산한 표가 있고 물음과 자료가 모자라지 않다", () => {
      expect(depth).toBeDefined();
      expect(depth.example.body.some((block) => block.kind === "table")).toBe(true);
      expect(depth.example.body.filter((block) => block.kind === "paragraph").length).toBeGreaterThanOrEqual(2);
      expect(depth.questions.items.length).toBeGreaterThanOrEqual(minQuestions);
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

  it.each(SYSTEM_DEPTH_LANGS)("%s 의 쪽끼리 같은 문단이나 같은 표 칸이 없다", (lang) => {
    const seen = new Map<string, string>();
    const repeated: string[] = [];
    for (const slug of slugs) {
      const texts = blocksOf(read(lang, slug)!).flatMap((block) => (block.kind === "paragraph" ? [block.text] : block.kind === "table" ? block.rows.flatMap((row) => row.slice(1)) : []));
      for (const text of new Set(texts)) {
        if (seen.has(text)) repeated.push(`${seen.get(text)} | ${slug} | ${text}`);
        else seen.set(text, slug);
      }
    }
    expect(repeated).toEqual([]);
  });

  it("글이 없는 언어와 없는 쪽에는 구획이 없다", () => {
    expect(read("vi", slugs[0]!)).toBeUndefined();
    expect(read("ko", "tarot")).toBeUndefined();
  });
}
