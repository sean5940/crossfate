// @vitest-environment node
/** 해설 글, 체계 해설, 비교 쪽의 표가 360px 폭 휴대폰에 들어가는지 어림값으로 본다. 한도는 브라우저로 표 150개를 재어 정했다. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { compareGuides } from "@/lib/compareGuide";
import { SYSTEM_SLUGS } from "@/lib/systemGuide";
import { getGuideArticles } from "@/server/guides/guide-source";
import type { GuideBlock } from "@/server/guides/guide-types";
import { compareDepth } from "@/server/systems/compare-depth";
import { SYSTEM_DEPTH_LANGS, systemDepth, type SystemDepth, type SystemDepthLang } from "@/server/systems/system-depth";

import { overflowsPhone, tableEms } from "../table-fit";

type TableBlock = Extract<GuideBlock, { kind: "table" }>;

/** 글자를 한 단 줄인 표가 들어가는 한도다. 열쇠는 열의 수다. */
const SMALL_TEXT_EMS: Readonly<Record<number, number>> = { 3: 19.2, 4: 18.3 };

/** 이름이 긴 네 열 표 둘은 표 안에서 옆으로 조금 밀린다. 더 늘리지 않는다. */
const KNOWN_WIDE = ["ja birth-time-unknown", "zh-hant birth-time-unknown"];

beforeEach(() => {
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

const isTable = (block: GuideBlock): block is TableBlock => block.kind === "table";

function depthTables(depth: SystemDepth | undefined): TableBlock[] {
  return depth === undefined ? [] : [...depth.example.body, ...depth.questions.items.flatMap(({ body }) => body)].filter(isTable);
}

function allTables(lang: SystemDepthLang): { slug: string; table: TableBlock }[] {
  const pages = [
    ...getGuideArticles().filter((article) => article.lang === lang).map(({ slug, body }) => ({ slug, tables: body.filter(isTable) })),
    ...SYSTEM_SLUGS.map((slug) => ({ slug, tables: depthTables(systemDepth(lang, slug)) })),
    ...compareGuides("ko").map(({ slug }) => ({ slug, tables: depthTables(compareDepth(lang, slug)) })),
  ];
  return pages.flatMap(({ slug, tables }) => tables.map((table) => ({ slug, table })));
}

const table = (head: string[], ...rows: string[][]): TableBlock => ({ kind: "table", caption: "-", head, rows });

describe("표의 폭 어림", () => {
  it("한 줄에 붙드는 긴 말이 열마다 있으면 휴대폰 폭을 넘는다고 본다", () => {
    const wide = table(["しつもん", "ひだり", "みぎ"], ["はいるもの", "はなれてもへいき\uff08ししざつき\uff09", "はなれてもへいき\uff08うごくかず\uff09"]);
    const narrow = table(["しつもん", "ひだり", "みぎ"], ["はいるもの", "はなれてもへいきな、ししざのつき", "はなれてもへいきな、うごくかず"]);
    expect(overflowsPhone(wide, "ja")).toBe(true);
    expect(overflowsPhone(narrow, "ja")).toBe(false);
  });

  it("띄어 쓰는 언어는 가장 긴 낱말로 재고 문장 길이는 보지 않는다", () => {
    const words = table(["Topic", "Thai", "Western"], ["Relationships", "Long-lasting", "Long-lasting"]);
    const sentences = table(["물음", "사주", "태국"], ["돈이 언제 붙는지 물었을 때 나온 답", "늦게 붙는다고 답했어요", "늦게 붙는다고 답했어요"]);
    expect(overflowsPhone(words, "en")).toBe(true);
    expect(overflowsPhone(sentences, "ko")).toBe(false);
  });

  it.each(SYSTEM_DEPTH_LANGS)("%s 의 표는 글자를 한 단 줄이면 휴대폰에 들어간다", (lang) => {
    const tables = allTables(lang);
    expect(tables.length).toBeGreaterThan(20);
    const over = tables.filter(({ table: block }) => tableEms(block, lang) > (SMALL_TEXT_EMS[block.head.length] ?? 0));
    expect(over.map(({ slug }) => `${lang} ${slug}`)).toEqual(KNOWN_WIDE.filter((line) => line.startsWith(`${lang} `)));
  });
});
