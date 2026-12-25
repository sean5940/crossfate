/**
 * 「이어서 읽기」 표를 등록표와 맞춰 화면에 낼 항목으로 바꾸고 표를 검사한다 (ADR-0076 2.3·6절).
 */
import { CLUSTER_RELATED, clusterTableLocale, type ClusterKind, type ClusterRef } from "@/content/guides/cluster-related";
import { fmt } from "@/i18n/format";
import { getMessages } from "@/i18n/messages";
import { compareDescription, compareNames, findCompare } from "@/lib/compareGuide";
import { findGuide as findSystem, systemDescription } from "@/lib/systemGuide";
import { publicPageHeading } from "@/server/seo/page-seo";
import { listPublicPages, type PublicPage } from "@/server/seo/public-pages";

import { findGuide } from "./guide-routing";
import { getGuideArticles } from "./guide-source";
import { GUIDE_LANGS, type GuideLang } from "./guide-types";

type Env = Readonly<Record<string, string | undefined>>;

/** 페이지마다 이어 읽을 글이 이보다 적으면 표 검사가 잡는다. */
export const RELATED_READING_MIN = 2;

const CLUSTER_KINDS: readonly string[] = ["guide", "system", "compare"];

export function clusterRefKey(ref: ClusterRef): string {
  return `${ref.kind}:${ref.slug}`;
}

function refOf(page: PublicPage): ClusterRef | null {
  return CLUSTER_KINDS.includes(page.kind) && page.slug !== null
    ? { kind: page.kind as ClusterKind, slug: page.slug }
    : null;
}

/** 그 언어로 열린 해설 글·체계 해설·비교 페이지를 등록표 순서로 낸다. */
export function listClusterPages(locale: GuideLang, env?: Env): readonly ClusterRef[] {
  return listPublicPages(env).flatMap((page) => {
    const ref = page.paths.has(locale) ? refOf(page) : null;
    return ref ? [ref] : [];
  });
}

export interface RelatedReadingItem {
  ref: ClusterRef;
  /** 공개 경로 */
  href: string;
  title: string;
  summary: string;
}

/** 제목은 그 페이지의 제목이고 설명은 그 페이지의 메타 설명이나 글 요약이다. 새로 지은 글이 없다. */
function textOf(page: PublicPage, ref: ClusterRef, locale: GuideLang): { title: string; summary: string } | null {
  if (ref.kind === "guide") {
    const article = findGuide(getGuideArticles(), locale, ref.slug);
    return article && { title: article.title, summary: article.summary };
  }
  if (ref.kind === "system") {
    const system = findSystem(locale, ref.slug);
    return system ? { title: publicPageHeading(page, locale), summary: systemDescription(locale, system) } : null;
  }
  const compare = findCompare(locale, ref.slug);
  if (!compare) return null;
  // 비교 페이지 h1 은 두 줄이라 publicPageHeading 이 두 토막을 붙여 낸다. 한 줄 링크에서는 사이를 띄운다.
  const { titlePair, titleQuestion } = getMessages(locale).ui.comparePage;
  return {
    title: `${fmt(titlePair, compareNames(locale, compare))} ${titleQuestion}`,
    summary: compareDescription(locale, compare),
  };
}

/** 표 순서대로 낸다. 그 언어로 열리지 않은 대상은 건너뛴다. */
export function relatedReadingFor(ref: ClusterRef, locale: GuideLang, env?: Env): readonly RelatedReadingItem[] {
  const pages = new Map(listPublicPages(env).map((page) => [page.key, page]));
  return (CLUSTER_RELATED[clusterTableLocale(locale)][clusterRefKey(ref)] ?? []).flatMap((target) => {
    const page = pages.get(clusterRefKey(target));
    const href = page?.paths.get(locale);
    const text = page && href !== undefined ? textOf(page, target, locale) : null;
    return text && href !== undefined ? [{ ref: target, href, ...text }] : [];
  });
}

/** 표의 문제를 `<locale> <kind>:<slug>: <이유>` 줄로 낸다. 문제가 없으면 빈 배열이다. */
export function validateClusterRelated(table: typeof CLUSTER_RELATED = CLUSTER_RELATED, env?: Env): readonly string[] {
  return GUIDE_LANGS.flatMap((locale) => {
    const open = listClusterPages(locale, env).map(clusterRefKey);
    return open.flatMap((key) => {
      const targets = table[clusterTableLocale(locale)][key]?.map(clusterRefKey);
      const reasons: string[] = [];
      if (targets === undefined) {
        reasons.push("missing_entry");
      } else {
        if (targets.length < RELATED_READING_MIN) reasons.push("fewer_than_min");
        if (targets.some((t) => !open.includes(t))) reasons.push("missing_target");
        if (targets.includes(key)) reasons.push("self");
        if (new Set(targets).size !== targets.length) reasons.push("duplicate");
      }
      return reasons.map((reason) => `${locale} ${key}: ${reason}`);
    });
  });
}
