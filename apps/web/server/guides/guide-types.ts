// next.config 가 읽는 모듈이라 상대 import 만 쓴다.

/**
 * 해설 글이 있는 언어다. 언어를 더하려면 `content/guides/translations.<언어>.json` 을 넣고 여기 이름을 적는다.
 * 그러면 타입 검사가 `content/guides/translations.ts` 의 빠진 등록 줄을 짚는다.
 */
export const GUIDE_LANGS = ["ko", "en", "ja", "zh-hant", "th", "vi"] as const;
export type GuideLang = (typeof GUIDE_LANGS)[number];

/** 글이 코드에 있는 두 언어를 뺀 나머지다. */
export type TranslatedGuideLang = Exclude<GuideLang, "ko" | "en">;

export function isGuideLang(raw: string): raw is GuideLang {
  return (GUIDE_LANGS as readonly string[]).includes(raw);
}

export interface GuideCompareRow {
  system: string;
  basedOn: string;
  looksAt: string;
}

export type GuideBlock =
  | { kind: "heading"; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "compare"; rows: readonly GuideCompareRow[] };

export interface GuideArticle {
  slug: string;
  lang: GuideLang;
  title: string;
  summary: string;
  shortAnswer: string;
  targetQuery: string;
  datePublished: string;
  dateModified: string;
  body: readonly GuideBlock[];
}

// 추정 값: 소문자 영숫자를 하이픈으로 잇는 꼴. ADR-0010 원문과 TASK-4 착수 전에 대조한다.
export const GUIDE_SLUG_PATTERN: RegExp = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
