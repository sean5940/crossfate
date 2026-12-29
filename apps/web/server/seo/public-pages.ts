import { typeNames } from "@crossfate/narrate";

import { TYPE_PAGE_LOCALES } from "@/content/type-pages/locales";
import { BELL_LOCALES } from "@/i18n/bell-locales";
import { BIRTH_YEAR_LOCALES, YEAR_INFO_LOCALES, yearInfoLocales } from "@/i18n/birth-year-locales";
import { enabledLocales, isAppLocale, isSupportedLocale } from "@/i18n/config";
import { DAEBOREUM_LOCALES } from "@/i18n/daeboreum-locales";
import { GANJI_LOCALES } from "@/i18n/ganji-locales";
import { SEOLLAL_LOCALES } from "@/i18n/seollal-locales";
import { YUT_LOCALES } from "@/i18n/yut-locales";
import { HWANGAP_LOCALES } from "@/i18n/hwangap-locales";
import { JEOLGI_LOCALES } from "@/i18n/jeolgi-locales";
import { JESA_LOCALES, JIBANG_LOCALES } from "@/i18n/jesa-locales";
import { KOREAN_NAME_INDEXED_LOCALES } from "@/i18n/korean-name-locales";
import { LUNAR_LOCALES } from "@/i18n/lunar-locales";
import { MATCH_PAGE_LOCALES } from "@/i18n/match-page-locales";
import { getMessages } from "@/i18n/messages";
import { METHOD_LOCALES } from "@/i18n/method-locales";
import { NAME_MATCH_LOCALES } from "@/i18n/name-match-locales";
import { NEWYEAR_CARD_LOCALES } from "@/i18n/newyear-card-locales";
import { NEWYEAR_GREETINGS_LOCALES } from "@/i18n/newyear-greetings-locales";
import { NEWYEAR_LOCALES } from "@/i18n/newyear-locales";
import { publicPath } from "@/i18n/public-path";
import { SANTONG_LOCALES } from "@/i18n/santong-locales";
import { SINSAL_LOCALES } from "@/i18n/sinsal-locales";
import { WHAT_TO_CALL_LOCALES } from "@/i18n/what-to-call-locales";
import { CAREFUL_YEAR_LOCALES } from "@/i18n/careful-year-locales";
import { ZODIAC_MATCH_LOCALES } from "@/i18n/zodiac-match-locales";
import { ZODIAC_LOCALES } from "@/i18n/zodiac-locales";
import { TOJEONG_LOCALES } from "@/i18n/tojeong-locales";
import { AGE_PATH, ageYearPath, INDEXED_AGE_YEARS, SAMJAE_PATH, YEAR_INFO_YEARS, yearInfoPath } from "@/lib/birth-year/years";
import { CALENDAR_PATH } from "@/lib/calendar/paths";
import { DAEBOREUM_PATH } from "@/lib/daeboreum/paths";
import { SEOLLAL_PATH } from "@/lib/seollal/paths";
import { YUT_PATH } from "@/lib/yut/paths";
import { findCompare } from "@/lib/compareGuide";
import { DATE_TOOL_ENTRIES, dateToolHref } from "@/lib/date-tools/entries";
import { SONNAL_MONTHS, sonnalHref } from "@/lib/date-tools/sonnal";
import { GANJI_PATH } from "@/lib/ganji/paths";
import { HWANGAP_PATH } from "@/lib/hwangap/paths";
import { LEGAL_SLUGS, legalDocs } from "@/lib/legal";
import { IPCHUN_PATH } from "@/lib/ipchun/paths";
import { JEOLGI_PATH } from "@/lib/jeolgi/paths";
import { JESA_49JAE_PATH, JESA_JIBANG_PATH, JESA_PATH, JESA_SANG_PATH } from "@/lib/jesa/paths";
import { KOREAN_NAME_HOW_PATH, KOREAN_NAME_PATH } from "@/lib/korean-name/paths";
import { METHOD_PATH } from "@/lib/method/paths";
import { LUNAR_PATH } from "@/lib/lunar/paths";
import { PAIR_MATCH_PATH } from "@/lib/pair-match/paths";
import { NAME_MATCH_PATH } from "@/lib/name-match/paths";
import { CARD_SLUGS } from "@/lib/sinsal/cards";
import { SINSAL_PATH, sinsalPath } from "@/lib/sinsal/paths";
import { findGuide, SYSTEM_SLUGS } from "@/lib/systemGuide";
import { toSlug } from "@/lib/typeSlug";
import { WHAT_TO_CALL_PATH } from "@/lib/what-to-call/paths";
import { CAREFUL_YEAR_PATH } from "@/lib/careful-year/paths";
import { ZODIAC_MATCH_PATH, zodiacSignPath } from "@/lib/zodiac-match/paths";
import { ZODIAC_PATH } from "@/lib/zodiac/paths";
import { getGuideArticles } from "@/server/guides/guide-source";
import { DDI_SLUGS } from "@/server/newyear/constants";
import { NEWYEAR_GREETINGS_PATH, TOJEONG_PATH } from "@/server/newyear/paths";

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
  | "omikuji"
  | "newyear"
  | "newyear_tojeong"
  | "newyear_family"
  | "newyear_ddi_index"
  | "newyear_card"
  | "newyear_greetings"
  | "newyear_ddi"
  | "date_tool"
  | "sonnal"
  | "bell"
  | "age"
  | "year_info"
  | "samjae"
  | "age_year"
  | "calendar"
  | "sinsal_index"
  | "sinsal"
  | "korean_name"
  | "korean_name_how"
  | "what_to_call"
  | "method"
  | "lunar"
  | "zodiac"
  | "careful_year"
  | "zodiac_match_index"
  | "zodiac_match"
  | "pair_match"
  | "name_match"
  | "hwangap"
  | "daeboreum"
  | "seollal"
  | "yut"
  | "jesa_sang"
  | "jesa"
  | "jesa_jibang"
  | "jesa_49jae"
  | "jeolgi"
  | "ipchun"
  | "ganji";

export interface PublicPage {
  key: string;
  kind: PublicPageKind;
  slug: string | null;
  paths: ReadonlyMap<SiteLocale, string>;
  lastModified: string | null;
}

/**
 * 페이지 종류마다 내놓는 언어다 (ADR-0076 2.1·6절). `enabled` 는 켜진 언어 모두라는 뜻이다.
 * 유형 목록은 문구가 있는 언어(`TYPE_PAGE_LOCALES`)에만 있고 산통 뽑기는 번역을 마친 언어(`SANTONG_LOCALES`)에 있다. 다른 언어로 열면 이 표를 고친다.
 */
export const PAGE_KIND_LOCALES: Readonly<Record<PublicPageKind, "enabled" | readonly SiteLocale[]>> = {
  home: "enabled",
  system: "enabled",
  compare: "enabled",
  type: "enabled",
  legal: "enabled",
  guide_index: "enabled",
  guide: "enabled",
  type_index: TYPE_PAGE_LOCALES,
  omikuji: SANTONG_LOCALES,
  newyear: NEWYEAR_LOCALES,
  newyear_tojeong: TOJEONG_LOCALES,
  newyear_family: NEWYEAR_LOCALES,
  newyear_ddi_index: NEWYEAR_LOCALES,
  newyear_card: NEWYEAR_CARD_LOCALES,
  newyear_greetings: NEWYEAR_GREETINGS_LOCALES,
  newyear_ddi: NEWYEAR_LOCALES,
  date_tool: "enabled",
  sonnal: "enabled",
  bell: BELL_LOCALES,
  age: BIRTH_YEAR_LOCALES,
  // 해마다 언어가 다르다. 등록할 때 `yearInfoLocales` 로 한 번 더 거른다.
  year_info: YEAR_INFO_LOCALES,
  samjae: BIRTH_YEAR_LOCALES,
  age_year: BIRTH_YEAR_LOCALES,
  calendar: "enabled",
  sinsal_index: SINSAL_LOCALES,
  sinsal: SINSAL_LOCALES,
  korean_name: KOREAN_NAME_INDEXED_LOCALES,
  korean_name_how: KOREAN_NAME_INDEXED_LOCALES,
  what_to_call: WHAT_TO_CALL_LOCALES,
  method: METHOD_LOCALES,
  lunar: LUNAR_LOCALES,
  zodiac: ZODIAC_LOCALES,
  careful_year: CAREFUL_YEAR_LOCALES,
  zodiac_match_index: ZODIAC_MATCH_LOCALES,
  zodiac_match: ZODIAC_MATCH_LOCALES,
  pair_match: MATCH_PAGE_LOCALES,
  name_match: NAME_MATCH_LOCALES,
  hwangap: HWANGAP_LOCALES,
  daeboreum: DAEBOREUM_LOCALES,
  seollal: SEOLLAL_LOCALES,
  yut: YUT_LOCALES,
  jesa_sang: JESA_LOCALES,
  jesa_jibang: JIBANG_LOCALES,
  jesa: JESA_LOCALES,
  jesa_49jae: JESA_LOCALES,
  jeolgi: JEOLGI_LOCALES,
  ipchun: JEOLGI_LOCALES,
  ganji: GANJI_LOCALES,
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
 * 공개 페이지 등록표. 켜진 언어 가운데 `PAGE_KIND_LOCALES` 가 그 종류에 허락한 언어마다 경로를 둔다.
 * 사이트맵·대체 언어·llms.txt 가 모두 이 경로를 읽는다.
 * 순서는 홈, 체계 해설, 비교, 유형 목록, 유형, 뽑기 화면, 띠별 신년 운세, 약관, 제야의 종, 신년 운세 입구, 토정비결 조견표, 띠별 운세 모음, 새해 연하장, 연말·새해 인사말, 가족 띠·삼재, 만세력·오늘의 일진·택일, 손 없는 날, 나이표·해 소개·삼재, 해별 나이, 달력, 신살 찾기, 한국 이름, 한국어로 서로 부르는 말, 사주 계산 방법, 음력 변환, 띠 순서, 네 나라의 조심하는 해, 띠 궁합, 두 생일 궁합, 이름 궁합, 환갑·칠순·팔순 나이, 정월대보름 달 뜨는 시각, 설날 날짜와 연휴, 윷놀이, 제사상 차림, 제사 순서, 49재와 삼우제 날짜, 24절기, 육십갑자 표, 해설 글 목록, 해설 글이다.
 * 해설 글 갈래는 표지가 켜졌을 때만 만든다.
 */
export function listPublicPages(env?: Env): readonly PublicPage[] {
  const enabled = enabledLocales(env);
  const localesOf = (kind: PublicPageKind): readonly SiteLocale[] => {
    const allowed = PAGE_KIND_LOCALES[kind];
    return SITE_LOCALES.filter((l) => enabled.includes(l) && (allowed === "enabled" || allowed.includes(l)));
  };
  const pages: PublicPage[] = [];

  pages.push(entry("home", "home", null, new Map(localesOf("home").map((l) => [l, publicPath(l, "")]))));

  for (const slug of SYSTEM_SLUGS) {
    const paths = new Map<SiteLocale, string>();
    for (const l of localesOf("system")) if (findGuide(l, slug)) paths.set(l, publicPath(l, `/system/${slug}`));
    pages.push(entry(`system:${slug}`, "system", slug, paths));
  }

  for (const compare of getMessages("ko").compares) {
    const paths = new Map<SiteLocale, string>();
    for (const l of localesOf("compare")) if (findCompare(l, compare.slug)) paths.set(l, publicPath(l, `/compare/${compare.slug}`));
    pages.push(entry(`compare:${compare.slug}`, "compare", compare.slug, paths));
  }

  // 문구가 있는 언어에만 있지만 켜진 언어에는 한국어가 늘 들어 있어(parseEnabledLocales) 경로가 비지 않는다.
  pages.push(entry("type_index", "type_index", null, new Map(localesOf("type_index").map((l) => [l, publicPath(l, "/type")]))));

  for (const [typeKey, koType] of Object.entries(typeNames("ko"))) {
    const paths = new Map<SiteLocale, string>();
    for (const l of localesOf("type")) {
      const name = typeNames(l)[typeKey]?.name;
      if (name !== undefined) paths.set(l, publicPath(l, `/type/${toSlug(name)}`));
    }
    pages.push(entry(`type:${typeKey}`, "type", toSlug(koType.name), paths));
  }

  // 산통 화면이 있는 언어가 모두 꺼진 빌드에서는 담지 않는다.
  const omikujiPaths = new Map(localesOf("omikuji").map((l) => [l, publicPath(l, "/santong")]));
  if (omikujiPaths.size > 0) pages.push(entry("omikuji", "omikuji", null, omikujiPaths));

  for (const slug of DDI_SLUGS) {
    pages.push(entry(`newyear_ddi:${slug}`, "newyear_ddi", slug, new Map(localesOf("newyear_ddi").map((l) => [l, publicPath(l, `/newyear/ddi/${slug}`)]))));
  }

  for (const slug of LEGAL_SLUGS) {
    const paths = new Map<SiteLocale, string>();
    for (const l of localesOf("legal")) if (legalDocs(l).some((d) => d.slug === slug)) paths.set(l, publicPath(l, `/legal/${slug}`));
    if (paths.size > 0) pages.push(entry(`legal:${slug}`, "legal", slug, paths));
  }

  const bellPaths = new Map(localesOf("bell").map((l) => [l, publicPath(l, "/bell")]));
  if (bellPaths.size > 0) pages.push(entry("bell", "bell", null, bellPaths));

  const newyearPaths = new Map(localesOf("newyear").map((l) => [l, publicPath(l, "/newyear")]));
  if (newyearPaths.size > 0) pages.push(entry("newyear", "newyear", null, newyearPaths));

  const tojeongPaths = new Map(localesOf("newyear_tojeong").map((l) => [l, publicPath(l, TOJEONG_PATH)]));
  if (tojeongPaths.size > 0) pages.push(entry("newyear_tojeong", "newyear_tojeong", null, tojeongPaths));

  const ddiIndexPaths = new Map(localesOf("newyear_ddi_index").map((l) => [l, publicPath(l, "/newyear/ddi")]));
  if (ddiIndexPaths.size > 0) pages.push(entry("newyear_ddi_index", "newyear_ddi_index", null, ddiIndexPaths));

  const cardPaths = new Map(localesOf("newyear_card").map((l) => [l, publicPath(l, "/newyear/card")]));
  if (cardPaths.size > 0) pages.push(entry("newyear_card", "newyear_card", null, cardPaths));

  const greetingsPaths = new Map(localesOf("newyear_greetings").map((l) => [l, publicPath(l, NEWYEAR_GREETINGS_PATH)]));
  if (greetingsPaths.size > 0) pages.push(entry("newyear_greetings", "newyear_greetings", null, greetingsPaths));

  const familyPaths = new Map(localesOf("newyear_family").map((l) => [l, publicPath(l, "/newyear/family")]));
  if (familyPaths.size > 0) pages.push(entry("newyear_family", "newyear_family", null, familyPaths));

  const dateToolLocales = localesOf("date_tool").filter(isAppLocale);
  for (const { tool } of DATE_TOOL_ENTRIES) {
    const paths = new Map(dateToolLocales.map((l) => [l, dateToolHref(tool, l)]));
    if (paths.size > 0) pages.push(entry(`date_tool:${tool}`, "date_tool", tool, paths));
  }

  const sonnalLocales = localesOf("sonnal").filter(isAppLocale);
  if (sonnalLocales.length > 0) {
    for (const month of [null, ...SONNAL_MONTHS]) {
      const paths = new Map(sonnalLocales.map((l) => [l, sonnalHref(l, month)]));
      pages.push(entry(`sonnal:${month ?? "index"}`, "sonnal", month, paths));
    }
  }

  const birthYearPages = [
    { key: "age", kind: "age", slug: null, path: AGE_PATH },
    ...YEAR_INFO_YEARS.map((year) => ({ key: `year_info:${year}`, kind: "year_info", slug: String(year), path: yearInfoPath(year) }) as const),
    { key: "samjae", kind: "samjae", slug: null, path: SAMJAE_PATH },
    // 해별 쪽은 여든 해가 모두 열리지만 색인하는 해만 등록한다.
    ...INDEXED_AGE_YEARS.map((year) => ({ key: `age_year:${year}`, kind: "age_year", slug: String(year), path: ageYearPath(year) }) as const),
  ] as const;
  for (const { key, kind, slug, path } of birthYearPages) {
    const written: readonly SiteLocale[] = kind === "year_info" ? yearInfoLocales(Number(slug)) : BIRTH_YEAR_LOCALES;
    const paths = new Map(localesOf(kind).filter((l) => written.includes(l)).map((l) => [l, publicPath(l, path)]));
    if (paths.size > 0) pages.push(entry(key, kind, slug, paths));
  }

  const calendarPaths = new Map(localesOf("calendar").filter(isAppLocale).map((l) => [l, publicPath(l, CALENDAR_PATH)]));
  if (calendarPaths.size > 0) pages.push(entry("calendar:2027", "calendar", "2027", calendarPaths));

  const sinsalPages = [
    { key: "sinsal_index", kind: "sinsal_index", slug: null, path: SINSAL_PATH },
    ...CARD_SLUGS.map((slug) => ({ key: `sinsal:${slug}`, kind: "sinsal", slug, path: sinsalPath(slug) }) as const),
  ] as const;
  for (const { key, kind, slug, path } of sinsalPages) {
    const paths = new Map(localesOf(kind).map((l) => [l, publicPath(l, path)]));
    if (paths.size > 0) pages.push(entry(key, kind, slug, paths));
  }

  for (const [kind, path] of [["korean_name", KOREAN_NAME_PATH], ["korean_name_how", KOREAN_NAME_HOW_PATH], ["what_to_call", WHAT_TO_CALL_PATH], ["method", METHOD_PATH]] as const) {
    const paths = new Map(localesOf(kind).map((l) => [l, publicPath(l, path)]));
    if (paths.size > 0) pages.push(entry(kind, kind, null, paths));
  }

  const lunarPaths = new Map(localesOf("lunar").map((l) => [l, publicPath(l, LUNAR_PATH)]));
  if (lunarPaths.size > 0) pages.push(entry("lunar", "lunar", null, lunarPaths));
  const zodiacPaths = new Map(localesOf("zodiac").map((l) => [l, publicPath(l, ZODIAC_PATH)]));
  if (zodiacPaths.size > 0) pages.push(entry("zodiac", "zodiac", null, zodiacPaths));
  const carefulYearPaths = new Map(localesOf("careful_year").map((l) => [l, publicPath(l, CAREFUL_YEAR_PATH)]));
  if (carefulYearPaths.size > 0) pages.push(entry("careful_year", "careful_year", null, carefulYearPaths));

  const zodiacMatchPages = [
    { key: "zodiac_match_index", kind: "zodiac_match_index", slug: null, path: ZODIAC_MATCH_PATH },
    ...DDI_SLUGS.map((slug) => ({ key: `zodiac_match:${slug}`, kind: "zodiac_match", slug, path: zodiacSignPath(slug) }) as const),
  ] as const;
  for (const { key, kind, slug, path } of zodiacMatchPages) {
    const paths = new Map(localesOf(kind).map((l) => [l, publicPath(l, path)]));
    if (paths.size > 0) pages.push(entry(key, kind, slug, paths));
  }

  const pairMatchPaths = new Map(localesOf("pair_match").map((l) => [l, publicPath(l, PAIR_MATCH_PATH)]));
  if (pairMatchPaths.size > 0) pages.push(entry("pair_match", "pair_match", null, pairMatchPaths));
  const nameMatchPaths = new Map(localesOf("name_match").map((l) => [l, publicPath(l, NAME_MATCH_PATH)]));
  if (nameMatchPaths.size > 0) pages.push(entry("name_match", "name_match", null, nameMatchPaths));
  const hwangapPaths = new Map(localesOf("hwangap").map((l) => [l, publicPath(l, HWANGAP_PATH)]));
  if (hwangapPaths.size > 0) pages.push(entry("hwangap", "hwangap", null, hwangapPaths));
  const daeboreumPaths = new Map(localesOf("daeboreum").map((l) => [l, publicPath(l, DAEBOREUM_PATH)]));
  if (daeboreumPaths.size > 0) pages.push(entry("daeboreum", "daeboreum", null, daeboreumPaths));
  const seollalPaths = new Map(localesOf("seollal").map((l) => [l, publicPath(l, SEOLLAL_PATH)]));
  if (seollalPaths.size > 0) pages.push(entry("seollal", "seollal", null, seollalPaths));
  const yutPaths = new Map(localesOf("yut").map((l) => [l, publicPath(l, YUT_PATH)]));
  if (yutPaths.size > 0) pages.push(entry("yut", "yut", null, yutPaths));

  for (const [kind, path] of [["jesa_sang", JESA_SANG_PATH], ["jesa", JESA_PATH], ["jesa_jibang", JESA_JIBANG_PATH], ["jesa_49jae", JESA_49JAE_PATH], ["jeolgi", JEOLGI_PATH], ["ipchun", IPCHUN_PATH], ["ganji", GANJI_PATH]] as const) {
    const paths = new Map(localesOf(kind).map((l) => [l, publicPath(l, path)]));
    if (paths.size > 0) pages.push(entry(kind, kind, null, paths));
  }

  if (isIndexingReleased()) {
    const guideLocales = localesOf("guide");
    const articles = getGuideArticles().filter((a) => guideLocales.includes(a.lang));
    const indexPaths = new Map<SiteLocale, string>();
    for (const l of localesOf("guide_index")) if (articles.some((a) => a.lang === l)) indexPaths.set(l, publicPath(l, "/guides"));
    if (indexPaths.size > 0) pages.push(entry("guide_index", "guide_index", null, indexPaths));

    for (const slug of new Set(articles.map((a) => a.slug))) {
      const paths = new Map<SiteLocale, string>();
      for (const l of guideLocales) if (articles.some((a) => a.slug === slug && a.lang === l)) paths.set(l, publicPath(l, `/guides/${slug}`));
      pages.push(entry(`guide:${slug}`, "guide", slug, paths));
    }
  }

  return pages;
}

export function findPublicPage(key: string, env?: Env): PublicPage | null {
  return listPublicPages(env).find((p) => p.key === key) ?? null;
}

/** 등록표가 쓰는 slug 출처를 기존 순서 그대로 낸다. */
export function publicPageSlugs(kind: "system" | "compare" | "type" | "newyear_ddi"): readonly string[] {
  if (kind === "system") return [...SYSTEM_SLUGS];
  if (kind === "newyear_ddi") return [...DDI_SLUGS];
  if (kind === "compare") return getMessages("ko").compares.map((c) => c.slug);
  return Object.values(typeNames("ko")).map((t) => toSlug(t.name));
}

/** 등록표에서 그 언어 경로가 있는 항목 수. */
export function countPublicPages(locale: SiteLocale, env?: Env): number {
  return listPublicPages(env).filter((p) => p.paths.has(locale)).length;
}

export const PRIVATE_PATH_SEGMENTS: readonly ["result", "match", "invite"] = ["result", "match", "invite"];

/**
 * 비공개 경로인가. 앞의 언어 접두어는 켜졌는지와 상관없이 떼어 내고 본다.
 * `/match` 한 마디는 누구나 보는 궁합 쪽이고 아이디가 붙은 주소만 저장된 궁합이다.
 */
export function isPrivatePath(pathname: string): boolean {
  const parts = pathname.split("/").filter(Boolean);
  const first = parts[0];
  const [head = "", ...rest] = first !== undefined && isSupportedLocale(first) ? parts.slice(1) : parts;
  if (head === "match" && rest.length === 0) return false;
  return (PRIVATE_PATH_SEGMENTS as readonly string[]).includes(head);
}
