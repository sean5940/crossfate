/**
 * 체계 해설에 붙는 계산한 보기, 자주 헷갈리는 것, 읽은 자료다. 글은 언어마다 `content/systems/<언어>.json` 에 있다.
 * 글이 없는 언어는 이 구획들 없이 그린다. 보기의 값은 `__tests__/examples` 가 엔진으로 다시 셈해 견준다.
 */
import en from "@/content/systems/en.json";
import ja from "@/content/systems/ja.json";
import ko from "@/content/systems/ko.json";
import th from "@/content/systems/th.json";
import zhHant from "@/content/systems/zh-hant.json";
import type { GuideBlock, GuideLang, GuideSource } from "@/server/guides/guide-types";

/** 소제목은 구획과 물음이 맡으므로 문단, 표, 다른 쪽 링크만 쓴다. */
export type SystemBlock = Extract<GuideBlock, { kind: "paragraph" | "table" | "link" }>;

export interface SystemDepth {
  /** 그 언어판이 사이트에 처음 열린 날이다. */
  datePublished: string;
  dateModified: string;
  example: { title: string; body: readonly SystemBlock[] };
  questions: { title: string; items: readonly { question: string; body: readonly SystemBlock[] }[] };
  sources: readonly GuideSource[];
}

export const SYSTEM_DEPTH_LANGS = ["ko", "en", "ja", "zh-hant", "th"] as const satisfies readonly GuideLang[];
export type SystemDepthLang = (typeof SYSTEM_DEPTH_LANGS)[number];

type DepthBySlug = Readonly<Partial<Record<string, SystemDepth>>>;

/** 언어마다 한 파일인 글에서 그 언어, 그 쪽의 글을 찾는 함수를 만든다. 비교 쪽도 함께 쓴다. */
export function depthReader(files: Readonly<Record<SystemDepthLang, object>>) {
  // JSON 은 블록 종류(kind)를 string 으로 넓혀 읽어 단언한다. 모양은 시험이 본다.
  const depths = files as Readonly<Record<SystemDepthLang, DepthBySlug>>;
  return (locale: string, slug: string): SystemDepth | undefined =>
    SYSTEM_DEPTH_LANGS.some((lang) => lang === locale) ? depths[locale as SystemDepthLang][slug] : undefined;
}

export const systemDepth = depthReader({ ko, en, ja, "zh-hant": zhHant, th });
