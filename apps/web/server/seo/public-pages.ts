import { typeNames } from "@crossfate/narrate";

import { enabledLocales, isSupportedLocale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { publicPath } from "@/i18n/public-path";
import { findCompare } from "@/lib/compareGuide";
import { LEGAL_SLUGS, legalDocs } from "@/lib/legal";
import { findGuide, SYSTEM_SLUGS } from "@/lib/systemGuide";
import { toSlug } from "@/lib/typeSlug";
import { getGuideArticles } from "@/server/guides/guide-source";
import { omikujiPath } from "@/server/omikuji/paths";

import { SITE_LOCALES, type SiteLocale } from "./locales";
import { isIndexingReleased } from "./release";

export type PublicPageKind =
  | "home"
  | "system"
  | "compare"
  | "type"
  | "legal"
  | "guide_index"
  | "guide"
  | "type_index"
  | "omikuji";

export interface PublicPage {
  key: string;
  kind: PublicPageKind;
  slug: string | null;
  paths: ReadonlyMap<SiteLocale, string>;
  lastModified: string | null;
}

/**
 * 페이지 종류마다 내놓는 언어다 (ADR-0076 2.1·6절). `enabled` 는 켜진 언어 모두라는 뜻이다.
 * `listPublicPages` 는 아직 이 표를 읽지 않는다.
 */
export const PAGE_KIND_LOCALES: Readonly<Record<PublicPageKind, "enabled" | readonly SiteLocale[]>> = {
  home: "enabled",
  system: "enabled",
  compare: "enabled",
  type: "enabled",
  legal: "enabled",
  guide_index: "enabled",
  guide: "enabled",
  type_index: "enabled",
  omikuji: "enabled",
};

type Env = Readonly<Record<string, string | undefined>>;

function entry(
  key: string,
  kind: PublicPageKind,
  slug: string | null,
  paths: Map<SiteLocale, string>,
): PublicPage {
  return { key, kind, slug, paths, lastModified: null };
}

/**
 * 공개 페이지 등록표. 켜진 언어와 한국어·영어의 교집합 언어마다 경로를 둔다.
 * 순서는 홈, 체계 해설, 비교, 유형 목록, 유형, 뽑기 화면, 약관, 해설 글 목록, 해설 글이다.
 * 해설 글 갈래는 표지가 켜졌을 때만 만든다.
 */
export function listPublicPages(env?: Env): readonly PublicPage[] {
  const enabled = enabledLocales(env);
  const locales = SITE_LOCALES.filter((l) => enabled.includes(l));
  const pages: PublicPage[] = [];

  pages.push(entry("home", "home", null, new Map(locales.map((l) => [l, publicPath(l, "")]))));

  for (const slug of SYSTEM_SLUGS) {
    const paths = new Map<SiteLocale, string>();
    for (const l of locales) if (findGuide(l, slug)) paths.set(l, publicPath(l, `/system/${slug}`));
    pages.push(entry(`system:${slug}`, "system", slug, paths));
  }

  for (const compare of getMessages("ko").compares) {
    const paths = new Map<SiteLocale, string>();
    for (const l of locales) if (findCompare(l, compare.slug)) paths.set(l, publicPath(l, `/compare/${compare.slug}`));
    pages.push(entry(`compare:${compare.slug}`, "compare", compare.slug, paths));
  }

  // 유형 목록은 한국어에만 있다(TASK-2). 켜진 언어에는 한국어가 늘 들어 있다(parseEnabledLocales).
  pages.push(entry("type_index", "type_index", null, new Map<SiteLocale, string>([["ko", publicPath("ko", "/type")]])));

  for (const [typeKey, koType] of Object.entries(typeNames("ko"))) {
    const paths = new Map<SiteLocale, string>();
    for (const l of locales) {
      const name = typeNames(l)[typeKey]?.name;
      if (name !== undefined) paths.set(l, publicPath(l, `/type/${toSlug(name)}`));
    }
    pages.push(entry(`type:${typeKey}`, "type", toSlug(koType.name), paths));
  }

  // 뽑기 화면은 한국어에만 있다(ADR-0035 2.1). 한국어가 꺼진 빌드에서는 담지 않는다.
  if (locales.includes("ko")) {
    pages.push(entry("omikuji", "omikuji", null, new Map<SiteLocale, string>([["ko", omikujiPath()]])));
  }

  for (const slug of LEGAL_SLUGS) {
    const paths = new Map<SiteLocale, string>();
    for (const l of locales) if (legalDocs(l).some((d) => d.slug === slug)) paths.set(l, publicPath(l, `/legal/${slug}`));
    if (paths.size > 0) pages.push(entry(`legal:${slug}`, "legal", slug, paths));
  }

  if (isIndexingReleased()) {
    const articles = getGuideArticles().filter((a) => locales.includes(a.lang));
    const indexPaths = new Map<SiteLocale, string>();
    for (const l of locales) if (articles.some((a) => a.lang === l)) indexPaths.set(l, publicPath(l, "/guides"));
    if (indexPaths.size > 0) pages.push(entry("guide_index", "guide_index", null, indexPaths));

    for (const slug of new Set(articles.map((a) => a.slug))) {
      const paths = new Map<SiteLocale, string>();
      for (const l of locales) if (articles.some((a) => a.slug === slug && a.lang === l)) paths.set(l, publicPath(l, `/guides/${slug}`));
      pages.push(entry(`guide:${slug}`, "guide", slug, paths));
    }
  }

  return pages;
}

export function findPublicPage(key: string, env?: Env): PublicPage | null {
  return listPublicPages(env).find((p) => p.key === key) ?? null;
}

/** 등록표가 쓰는 slug 출처를 기존 순서 그대로 낸다. */
export function publicPageSlugs(kind: "system" | "compare" | "type"): readonly string[] {
  if (kind === "system") return [...SYSTEM_SLUGS];
  if (kind === "compare") return getMessages("ko").compares.map((c) => c.slug);
  return Object.values(typeNames("ko")).map((t) => toSlug(t.name));
}

/** 등록표에서 그 언어 경로가 있는 항목 수. */
export function countPublicPages(locale: SiteLocale, env?: Env): number {
  return listPublicPages(env).filter((p) => p.paths.has(locale)).length;
}

export const PRIVATE_PATH_SEGMENTS: readonly ["result", "match", "invite"] = ["result", "match", "invite"];

/** 비공개 경로인가. 앞의 언어 접두어는 켜졌는지와 상관없이 떼어 내고 본다. */
export function isPrivatePath(pathname: string): boolean {
  const parts = pathname.split("/").filter(Boolean);
  const first = parts[0];
  const head = first !== undefined && isSupportedLocale(first) ? parts[1] : first;
  return (PRIVATE_PATH_SEGMENTS as readonly string[]).includes(head ?? "");
}
