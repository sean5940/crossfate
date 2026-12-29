/**
 * ADR-0076 6절이 정한 새 공개 이름이 모두 있는지 확인한다(앞 증분의 `adr-0074-exports.test.ts` 를 본떴다).
 * ADR 이 값을 정한 상수는 그 값과 같은지 본다.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import type { Metadata } from "next";
import type { ComponentProps, JSX, ReactElement } from "react";
import { describe, expect, expectTypeOf, it } from "vitest";

import type { MatchShareBoxProps, ShareBar } from "../../components/ShareBar";
import { EntryViewBeacon, type EntryViewBeaconProps } from "../../components/analytics/EntryViewBeacon";
import {
  RELATED_READING_TITLE,
  RELATED_READING_UX_KEYS,
  RelatedReadingBlock,
} from "../../components/guides/RelatedReadingBlock";
import type { SendLinkBox } from "../../components/invite/SendLinkBox";
import type { OmikujiShareBoxProps } from "../../components/omikuji/OmikujiShareBox";
import { ShareViewTracker } from "../../components/share/ShareViewTracker";
import { CLUSTER_RELATED, type ClusterKind, type ClusterRef } from "../../content/guides/cluster-related";
import type { AnalyticsConsent } from "../../lib/analytics/consent";
import {
  ENTRY_VIEW_SESSION_KEY,
  SEARCH_APP_REFERRERS,
  SEARCH_ENGINE_HOSTS,
  classifyEntry,
  entryBeaconStep,
  entryLang,
  entryPageType,
  entryViewParams,
  isSearchEngineReferrer,
  type EntryBeaconAction,
  type EntryLang,
  type EntryPageType,
  type EntrySource,
  type EntryViewParams,
} from "../../lib/analytics/entry-source";
import {
  ANALYTICS_EVENT_PARAMS,
  ANALYTICS_EVENT_PARAM_VALUES,
  sanitizeEventParams,
  type AnalyticsEventParamMap,
} from "../../lib/analytics/events";
import { languageLinksFor, type LanguageLink } from "../../lib/i18n/language-links";
import {
  SHARE_MARKER_PARAM,
  SHARE_SURFACES,
  shareClickMethodOf,
  shareMarkerOf,
  stripShareMarker,
  withShareMarker,
  type ShareClickMethod,
  type ShareSurface,
} from "../../lib/share/share-marker";
import type { ShareMethod } from "../../lib/traffic/share-tag";
import type { GuideLang } from "../../server/guides/guide-types";
import {
  RELATED_READING_MIN,
  clusterRefKey,
  listClusterPages,
  relatedReadingFor,
  validateClusterRelated,
  type RelatedReadingItem,
} from "../../server/guides/cluster-related";
import {
  BODY_DOM_ATTR,
  BODY_PARAGRAPH_TAGS,
  TEMPLATE_DOM_ATTR,
  bodyParagraphsOf,
  normalizeParagraphText,
  paragraphOverlaps,
  type BodyPage,
  type ParagraphOverlap,
} from "../../server/seo/body-overlap";
import {
  checkHreflangSet,
  checkSitemapUrl,
  hreflangLinksOf,
  runIndexCheck,
  type HreflangLink,
  type ResponseFetcher,
  type ResponseView,
  type UrlIndexProblem,
  type UrlIndexReason,
} from "../../server/seo/indexability";
import type { SiteLocale } from "../../server/seo/locales";
import { metadataAlternatesFromRegistry } from "../../server/seo/metadata-alternates-check";
import { PAGE_KIND_LOCALES, type PublicPage, type PublicPageKind } from "../../server/seo/public-pages";
import { comparePageElement, guidePageElement, systemGuidePageElement } from "../page-elements";

const WEB_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** ADR-0076 6절 코드 블록의 새 이름이다. 경로는 실제 배치를 따른다. */
const EXPORT_TABLE: readonly (readonly [string, readonly string[]])[] = [
  [
    "lib/share/share-marker.ts",
    [
      "ShareSurface",
      "SHARE_SURFACES",
      "SHARE_MARKER_PARAM",
      "withShareMarker",
      "stripShareMarker",
      "shareMarkerOf",
      "ShareClickMethod",
      "shareClickMethodOf",
    ],
  ],
  [
    "lib/analytics/entry-source.ts",
    [
      "EntrySource",
      "EntryLang",
      "EntryPageType",
      "SEARCH_ENGINE_HOSTS",
      "SEARCH_APP_REFERRERS",
      "isSearchEngineReferrer",
      "classifyEntry",
      "entryLang",
      "entryPageType",
      "EntryViewParams",
      "entryViewParams",
      "ENTRY_VIEW_SESSION_KEY",
      "EntryBeaconAction",
      "entryBeaconStep",
    ],
  ],
  ["components/analytics/EntryViewBeacon.tsx", ["EntryViewBeaconProps", "EntryViewBeacon"]],
  ["components/share/ShareViewTracker.tsx", ["ShareViewTracker"]],
  ["server/seo/public-pages.ts", ["PAGE_KIND_LOCALES"]],
  [
    "server/seo/indexability.ts",
    [
      "ResponseView",
      "UrlIndexReason",
      "UrlIndexProblem",
      "checkSitemapUrl",
      "HreflangLink",
      "hreflangLinksOf",
      "checkHreflangSet",
      "ResponseFetcher",
      "runIndexCheck",
    ],
  ],
  ["server/seo/metadata-alternates-check.ts", ["metadataAlternatesFromRegistry"]],
  [
    "server/seo/body-overlap.ts",
    [
      "BODY_DOM_ATTR",
      "TEMPLATE_DOM_ATTR",
      "BODY_PARAGRAPH_TAGS",
      "normalizeParagraphText",
      "bodyParagraphsOf",
      "BodyPage",
      "ParagraphOverlap",
      "paragraphOverlaps",
    ],
  ],
  ["lib/i18n/language-links.ts", ["LanguageLink", "languageLinksFor"]],
  ["content/guides/cluster-related.ts", ["ClusterKind", "ClusterRef", "CLUSTER_RELATED"]],
  [
    "server/guides/cluster-related.ts",
    [
      "RELATED_READING_MIN",
      "clusterRefKey",
      "listClusterPages",
      "RelatedReadingItem",
      "relatedReadingFor",
      "validateClusterRelated",
    ],
  ],
  [
    "components/guides/RelatedReadingBlock.tsx",
    ["RELATED_READING_UX_KEYS", "RELATED_READING_TITLE", "RelatedReadingBlock"],
  ],
  ["test-support/page-elements.tsx", ["guidePageElement", "systemGuidePageElement", "comparePageElement"]],
];

function hasExportLine(source: string, name: string): boolean {
  return new RegExp(`^export (?:type|interface|const|function|async function) ${name}\\b`, "m").test(source);
}

describe("ADR-0076 6절 공개 이름", () => {
  it.each(EXPORT_TABLE)("%s 에 표의 이름마다 export 줄이 있다", (file, names) => {
    const source = readFileSync(join(WEB_ROOT, file), "utf8");
    expect(names.filter((name) => !hasExportLine(source, name))).toEqual([]);
  });

  it("함수 이름들이 함수다", () => {
    for (const fn of [
      withShareMarker,
      stripShareMarker,
      shareMarkerOf,
      shareClickMethodOf,
      isSearchEngineReferrer,
      classifyEntry,
      entryLang,
      entryPageType,
      entryViewParams,
      entryBeaconStep,
      EntryViewBeacon,
      ShareViewTracker,
      checkSitemapUrl,
      hreflangLinksOf,
      checkHreflangSet,
      runIndexCheck,
      metadataAlternatesFromRegistry,
      normalizeParagraphText,
      bodyParagraphsOf,
      paragraphOverlaps,
      languageLinksFor,
      clusterRefKey,
      listClusterPages,
      relatedReadingFor,
      validateClusterRelated,
      RelatedReadingBlock,
      guidePageElement,
      systemGuidePageElement,
      comparePageElement,
    ]) {
      expect(typeof fn).toBe("function");
    }
  });

  it("시그니처가 6절과 같다", () => {
    type Env = Readonly<Record<string, string | undefined>>;
    type PageLocale = "ko" | "en";

    expectTypeOf<ShareSurface>().toEqualTypeOf<"omikuji" | "result" | "match" | "group" | "taekil">();
    expectTypeOf(SHARE_SURFACES).toEqualTypeOf<readonly ["omikuji", "result", "match", "group", "taekil"]>();
    expectTypeOf(withShareMarker).toEqualTypeOf<(url: string, surface: ShareSurface) => string>();
    expectTypeOf(stripShareMarker).toEqualTypeOf<(url: string) => string>();
    expectTypeOf(shareMarkerOf).toEqualTypeOf<(search: string) => ShareSurface | null>();
    expectTypeOf<ShareClickMethod>().toEqualTypeOf<"kakao" | "link" | "system">();
    expectTypeOf(shareClickMethodOf).toEqualTypeOf<(method: ShareMethod) => ShareClickMethod>();

    expectTypeOf<EntrySource>().toEqualTypeOf<"share" | "search" | "direct" | "other">();
    expectTypeOf<EntryLang>().toEqualTypeOf<"ko" | "en" | "ja" | "zh-hant" | "th" | "vi">();
    expectTypeOf<EntryPageType>().toEqualTypeOf<
      "home" | "guide" | "system" | "compare" | "type" | "omikuji" | "result"
    >();
    expectTypeOf(SEARCH_ENGINE_HOSTS).toEqualTypeOf<readonly string[]>();
    expectTypeOf(SEARCH_APP_REFERRERS).toEqualTypeOf<readonly string[]>();
    expectTypeOf(isSearchEngineReferrer).toEqualTypeOf<(referrer: string) => boolean>();
    expectTypeOf(classifyEntry).toEqualTypeOf<
      (input: { search: string; referrer: string; currentHost: string }) => EntrySource | null
    >();
    expectTypeOf(entryLang).toEqualTypeOf<(pathname: string) => EntryLang | null>();
    expectTypeOf(entryPageType).toEqualTypeOf<(pathname: string) => EntryPageType | null>();
    expectTypeOf<EntryViewParams>().toEqualTypeOf<{ entry: EntrySource; lang?: EntryLang; page_type?: EntryPageType }>();
    expectTypeOf(entryViewParams).toEqualTypeOf<(input: { href: string; referrer: string }) => EntryViewParams | null>();
    expectTypeOf<EntryBeaconAction>().toEqualTypeOf<"send" | "wait" | "drop">();
    expectTypeOf(entryBeaconStep).toEqualTypeOf<
      (input: { consent: AnalyticsConsent; alreadySent: boolean; params: EntryViewParams | null }) => EntryBeaconAction
    >();
    expectTypeOf<EntryViewBeaconProps>().toEqualTypeOf<{
      storage?: Pick<Storage, "getItem" | "setItem"> | null;
      read?: () => { href: string; referrer: string };
    }>();
    expectTypeOf(EntryViewBeacon).toEqualTypeOf<(props: EntryViewBeaconProps) => null>();
    expectTypeOf(ShareViewTracker).toEqualTypeOf<
      (props: { surface: ShareSurface; children: ReactElement }) => JSX.Element
    >();
    expectTypeOf<AnalyticsEventParamMap["entry_view"]>().toEqualTypeOf<EntryViewParams>();
    expectTypeOf<AnalyticsEventParamMap["share_view"]>().toEqualTypeOf<{ surface: ShareSurface }>();
    expectTypeOf<AnalyticsEventParamMap["share_click"]>().toEqualTypeOf<{
      surface: ShareSurface;
      method: ShareClickMethod;
    }>();

    expectTypeOf<ComponentProps<typeof ShareBar>["surface"]>().toEqualTypeOf<ShareSurface | undefined>();
    expectTypeOf<MatchShareBoxProps["surface"]>().toEqualTypeOf<ShareSurface | undefined>();
    expectTypeOf<ComponentProps<typeof SendLinkBox>["surface"]>().toEqualTypeOf<ShareSurface | undefined>();
    expectTypeOf<OmikujiShareBoxProps["surface"]>().toEqualTypeOf<"omikuji" | undefined>();

    expectTypeOf(PAGE_KIND_LOCALES).toEqualTypeOf<Readonly<Record<PublicPageKind, "enabled" | readonly SiteLocale[]>>>();
    expectTypeOf<ResponseView>().toEqualTypeOf<{
      url: string;
      status: number;
      headers: Readonly<Record<string, string>>;
      html: string;
    }>();
    expectTypeOf<UrlIndexReason>().toEqualTypeOf<
      "status" | "noindex" | "canonical" | "hreflang_status" | "hreflang_return"
    >();
    expectTypeOf<UrlIndexProblem>().toEqualTypeOf<{ url: string; reason: UrlIndexReason; detail: string }>();
    expectTypeOf(checkSitemapUrl).toEqualTypeOf<(view: ResponseView) => readonly UrlIndexProblem[]>();
    expectTypeOf<HreflangLink>().toEqualTypeOf<{ hreflang: string; href: string }>();
    expectTypeOf(hreflangLinksOf).toEqualTypeOf<(html: string) => readonly HreflangLink[]>();
    expectTypeOf(checkHreflangSet).toEqualTypeOf<
      (views: ReadonlyMap<string, ResponseView>) => readonly UrlIndexProblem[]
    >();
    expectTypeOf<ResponseFetcher>().toEqualTypeOf<(url: string) => Promise<ResponseView>>();
    expectTypeOf(runIndexCheck).toEqualTypeOf<
      (input: { sitemapUrls: readonly string[]; fetcher: ResponseFetcher }) => Promise<readonly UrlIndexProblem[]>
    >();
    expectTypeOf(metadataAlternatesFromRegistry).toEqualTypeOf<
      (page: PublicPage, locale: SiteLocale, metadata: Metadata) => readonly string[]
    >();

    expectTypeOf(BODY_PARAGRAPH_TAGS).toEqualTypeOf<readonly ["p", "li", "dd", "blockquote", "td"]>();
    expectTypeOf(normalizeParagraphText).toEqualTypeOf<(raw: string) => string>();
    expectTypeOf(bodyParagraphsOf).toEqualTypeOf<(html: string) => readonly string[]>();
    expectTypeOf<BodyPage>().toEqualTypeOf<{ locale: PageLocale; url: string; paragraphs: readonly string[] }>();
    expectTypeOf<ParagraphOverlap>().toEqualTypeOf<{ locale: PageLocale; a: string; b: string; text: string }>();
    expectTypeOf(paragraphOverlaps).toEqualTypeOf<(pages: readonly BodyPage[]) => readonly ParagraphOverlap[]>();

    expectTypeOf<LanguageLink>().toEqualTypeOf<{ locale: SiteLocale; href: string; hreflang: SiteLocale | null }>();
    expectTypeOf(languageLinksFor).toEqualTypeOf<(pathname: string, env?: Env) => readonly LanguageLink[]>();

    expectTypeOf<ClusterKind>().toEqualTypeOf<"guide" | "system" | "compare">();
    expectTypeOf<ClusterRef>().toEqualTypeOf<{ kind: ClusterKind; slug: string }>();
    expectTypeOf(CLUSTER_RELATED).toEqualTypeOf<
      Readonly<Record<PageLocale, Readonly<Record<string, readonly ClusterRef[]>>>>
    >();
    expectTypeOf(clusterRefKey).toEqualTypeOf<(ref: ClusterRef) => string>();
    expectTypeOf(listClusterPages).toEqualTypeOf<(locale: GuideLang, env?: Env) => readonly ClusterRef[]>();
    expectTypeOf<RelatedReadingItem>().toEqualTypeOf<{ ref: ClusterRef; href: string; title: string; summary: string }>();
    expectTypeOf(relatedReadingFor).toEqualTypeOf<
      (ref: ClusterRef, locale: GuideLang, env?: Env) => readonly RelatedReadingItem[]
    >();
    expectTypeOf(validateClusterRelated).toEqualTypeOf<
      (table?: typeof CLUSTER_RELATED, env?: Env) => readonly string[]
    >();
    expectTypeOf(RelatedReadingBlock).toEqualTypeOf<
      (props: { items: readonly RelatedReadingItem[]; locale: GuideLang }) => JSX.Element | null
    >();

    type PageElement = (slug: string, locale: PageLocale) => Promise<JSX.Element>;
    expectTypeOf(guidePageElement).toEqualTypeOf<PageElement>();
    expectTypeOf(systemGuidePageElement).toEqualTypeOf<PageElement>();
    expectTypeOf(comparePageElement).toEqualTypeOf<PageElement>();
  });
});

describe("ADR-0076 상수의 값", () => {
  it("공유 표지와 유입 비콘", () => {
    expect(SHARE_SURFACES).toEqual(["omikuji", "result", "match", "group", "taekil"]);
    expect(SHARE_MARKER_PARAM).toBe("share");
    expect(ENTRY_VIEW_SESSION_KEY).toBe("cf_entry_view");
  });

  it("본문 표지와 이어 읽기", () => {
    expect(BODY_DOM_ATTR).toBe("data-cf-body");
    expect(TEMPLATE_DOM_ATTR).toBe("data-cf-template");
    expect(BODY_PARAGRAPH_TAGS).toEqual(["p", "li", "dd", "blockquote", "td"]);
    expect(RELATED_READING_MIN).toBe(2);
    expect(RELATED_READING_UX_KEYS).toEqual({
      list: "ux.global_reach_10k.02.related_list",
      link: "ux.global_reach_10k.02.related_link",
    });
    expect(RELATED_READING_TITLE).toEqual({ ko: "이어서 읽기", en: "Keep reading" });
  });

  it("이어 읽기 키는 종류와 slug 를 쌍점으로 잇는다", () => {
    expect(clusterRefKey({ kind: "compare", slug: "saju-vs-thai" })).toBe("compare:saju-vs-thai");
  });

  it("언어 표는 유형 목록을 문구가 있는 언어로 묶고 날짜 도구를 켜진 언어 모두에 둔다", () => {
    expect(PAGE_KIND_LOCALES).toEqual({
      home: "enabled",
      system: "enabled",
      compare: "enabled",
      type: "enabled",
      legal: "enabled",
      guide_index: "enabled",
      guide: "enabled",
      type_index: ["ko", "en", "ja", "zh-hant", "th", "vi"],
      omikuji: ["ko", "en", "ja", "zh-hant", "th", "vi"],
      newyear: ["ko", "en", "ja", "zh-hant", "th", "vi"],
      newyear_tojeong: ["ko", "en", "ja", "zh-hant", "th"],
      newyear_family: ["ko", "en", "ja", "zh-hant", "th", "vi"],
      newyear_ddi_index: ["ko", "en", "ja", "zh-hant", "th", "vi"],
      newyear_card: ["ko", "en", "ja", "zh-hant", "th"],
      newyear_greetings: ["ko", "en", "ja", "zh-hant", "th"],
      newyear_ddi: ["ko", "en", "ja", "zh-hant", "th", "vi"],
      date_tool: "enabled",
      sonnal: "enabled",
      calendar: "enabled",
      bell: ["ko", "en", "ja", "zh-hant", "th"],
      age: ["ko"],
      year_info: ["ko", "en", "ja", "zh-hant", "th"],
      samjae: ["ko"],
      age_year: ["ko"],
      sinsal_index: ["ko"],
      sinsal: ["ko"],
      korean_name: ["en", "ja", "zh-hant", "th"],
      korean_name_how: ["en", "ja", "zh-hant", "th"],
      what_to_call: ["en", "ja", "zh-hant", "th"],
      zodiac_match_index: ["ko", "en", "ja", "zh-hant", "th"],
      zodiac_match: ["ko", "en", "ja", "zh-hant", "th"],
      pair_match: ["ko", "en", "ja", "zh-hant", "th"],
      name_match: ["ko", "en", "ja", "zh-hant", "th"],
      hwangap: ["ko"],
      daeboreum: ["ko"],
      seollal: ["ko"],
      yut: ["ko"],
      jesa_sang: ["ko"],
      jesa: ["ko"],
      jesa_jibang: ["ko", "en", "ja", "zh-hant", "th"],
      jesa_49jae: ["ko"],
      jeolgi: ["ko"],
      ipchun: ["ko"],
      ganji: ["ko"],
      method: ["ko", "en", "ja", "zh-hant", "th"],
      lunar: ["ko", "en", "ja", "zh-hant", "th"],
      zodiac: ["ko", "en", "ja", "zh-hant", "th"],
      careful_year: ["ko", "en", "ja", "zh-hant", "th"],
    });
  });

  it("새 이벤트 셋의 칸과 허용 값", () => {
    expect(ANALYTICS_EVENT_PARAMS.entry_view).toEqual(["entry", "lang", "page_type"]);
    expect(ANALYTICS_EVENT_PARAMS.share_view).toEqual(["surface"]);
    expect(ANALYTICS_EVENT_PARAMS.share_click).toEqual(["surface", "method"]);
    expect(ANALYTICS_EVENT_PARAM_VALUES.entry_view).toEqual({
      entry: ["share", "search", "direct", "other"],
      lang: ["ko", "en", "ja", "zh-hant", "th", "vi"],
      page_type: ["home", "guide", "system", "compare", "type", "omikuji", "result"],
    });
    expect(ANALYTICS_EVENT_PARAM_VALUES.share_view).toEqual({ surface: SHARE_SURFACES });
    expect(ANALYTICS_EVENT_PARAM_VALUES.share_click).toEqual({
      surface: SHARE_SURFACES,
      method: ["kakao", "link", "system"],
    });
  });

  it("유입 이벤트는 언어와 페이지 종류 없이도 나가고 표 밖 값이면 막힌다", () => {
    expect(sanitizeEventParams("entry_view", { entry: "direct" })).toEqual({ entry: "direct" });
    expect(sanitizeEventParams("entry_view", { entry: "bogus" as EntrySource })).toBeNull();
    // 공통 수단 표의 copy 가 아니라 이 이벤트의 수단 표를 본다.
    expect(sanitizeEventParams("share_click", { surface: "match", method: "copy" as ShareClickMethod })).toBeNull();
    expect(sanitizeEventParams("share_click", { surface: "match", method: "link" })).toEqual({ surface: "match", method: "link" });
  });
});
