/**
 * 언어 고르기 줄이 쓰는 링크 목록이다 (ADR-0076 2.10·6절). 등록표만 읽는 순수 모듈이다.
 */
import { isTypePageLocale } from "@/content/type-pages/locales";
import { isBellLocale } from "@/i18n/bell-locales";
import { ABROAD_YEARS, isAbroadYearLocale, isBirthYearLocale } from "@/i18n/birth-year-locales";
import { DEFAULT_LOCALE, enabledLocales, isSupportedLocale, type AppLocale, type SupportedLocale } from "@/i18n/config";
import { isDaeboreumLocale } from "@/i18n/daeboreum-locales";
import { isSeollalLocale } from "@/i18n/seollal-locales";
import { isYutLocale } from "@/i18n/yut-locales";
import { isFortuneCalendarLocale } from "@/i18n/fortune-calendar-locales";
import { isGanjiLocale } from "@/i18n/ganji-locales";
import { isHwangapLocale } from "@/i18n/hwangap-locales";
import type { OperatorLocale } from "@/i18n/locale-route";
import { isJeolgiLocale } from "@/i18n/jeolgi-locales";
import { isJesaLocale, isJibangLocale } from "@/i18n/jesa-locales";
import { isKoreanNameIndexedLocale, isKoreanNameLocale } from "@/i18n/korean-name-locales";
import { isMatchPageLocale } from "@/i18n/match-page-locales";
import { isMethodLocale } from "@/i18n/method-locales";
import { isLunarLocale } from "@/i18n/lunar-locales";
import { isNameMatchLocale } from "@/i18n/name-match-locales";
import { isNewyearCardLocale } from "@/i18n/newyear-card-locales";
import { isNewyearGreetingsLocale } from "@/i18n/newyear-greetings-locales";
import { isNewyearLocale } from "@/i18n/newyear-locales";
import { publicPath } from "@/i18n/public-path";
import { isSantongLocale } from "@/i18n/santong-locales";
import { isSinsalLocale } from "@/i18n/sinsal-locales";
import { isWhatToCallLocale } from "@/i18n/what-to-call-locales";
import { isCarefulYearLocale } from "@/i18n/careful-year-locales";
import { isZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { isZodiacLocale } from "@/i18n/zodiac-locales";
import { isTojeongLocale } from "@/i18n/tojeong-locales";
import { IPCHUN_PATH } from "@/lib/ipchun/paths";
import { JEOLGI_PATH } from "@/lib/jeolgi/paths";
import { JESA_49JAE_PATH, JESA_JIBANG_PATH, JESA_PATH, JESA_SANG_PATH } from "@/lib/jesa/paths";
import { KOREAN_NAME_HOW_PATH, KOREAN_NAME_PATH } from "@/lib/korean-name/paths";
import { METHOD_PATH } from "@/lib/method/paths";
import { LUNAR_PATH } from "@/lib/lunar/paths";
import { PAIR_MATCH_PATH } from "@/lib/pair-match/paths";
import { GANJI_PATH } from "@/lib/ganji/paths";
import { HWANGAP_PATH } from "@/lib/hwangap/paths";
import { DAEBOREUM_PATH } from "@/lib/daeboreum/paths";
import { SEOLLAL_PATH } from "@/lib/seollal/paths";
import { YUT_PATH } from "@/lib/yut/paths";
import { NAME_MATCH_PATH } from "@/lib/name-match/paths";
import { WHAT_TO_CALL_PATH } from "@/lib/what-to-call/paths";
import { CAREFUL_YEAR_PATH } from "@/lib/careful-year/paths";
import { ZODIAC_PATH } from "@/lib/zodiac/paths";
import { getGuideArticles } from "@/server/guides/guide-source";
import { isGuideLang } from "@/server/guides/guide-types";
import { NEWYEAR_GREETINGS_PATH, TOJEONG_PATH } from "@/server/newyear/paths";
import { SITE_LOCALES, type SiteLocale } from "@/server/seo/locales";
import { listPublicPages } from "@/server/seo/public-pages";

export interface LanguageLink {
  locale: SiteLocale;
  href: string;
  /** null 이면 링크에 hreflang 을 달지 않고 lang 만 단다. 그 언어에 같은 내용의 페이지가 없다는 뜻이다. */
  hreflang: SiteLocale | null;
}

/** 짝이 없으면 홈보다 해설 목록이 가까운 첫 조각이다. */
const GUIDE_SECTIONS: ReadonlySet<string> = new Set(["guides", "system", "compare"]);

/** 유형 주소는 한글이라 브라우저와 등록표의 인코딩이 다를 수 있다. 풀리지 않는 글자는 그대로 둔다. */
function decoded(path: string): string {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

/** 라우터는 안쪽 주소 `/ko/...` 를 줄 수 있고 공개 주소에는 `/ko` 가 없다. 그래서 언어를 먼저 떼어 낸다. */
function splitLocale(pathname: string): { locale: SupportedLocale; segments: readonly string[] } {
  const parts = pathname.split("/").filter(Boolean);
  const [first] = parts;
  if (first !== undefined && isSupportedLocale(first)) return { locale: first, segments: parts.slice(1) };
  return { locale: DEFAULT_LOCALE, segments: parts };
}

/** 지금 언어를 뺀 열린 언어마다 하나씩 낸다. 등록표에 짝이 없으면 그 언어의 해설 목록이나 홈으로 보낸다. */
export function languageLinksFor(
  pathname: string,
  env?: Readonly<Record<string, string | undefined>>,
): readonly LanguageLink[] {
  const { locale: current, segments } = splitLocale(pathname);
  const enabled = enabledLocales(env);
  const others = SITE_LOCALES.filter((l) => l !== current && enabled.includes(l));
  if (others.length === 0) return [];

  const pages = listPublicPages(env);
  const here = decoded(publicPath(current, segments.length === 0 ? "" : `/${segments.join("/")}`));
  const page = pages.find((p) => {
    const own = p.paths.get(current);
    return own !== undefined && decoded(own) === here;
  });
  const guideIndex = GUIDE_SECTIONS.has(segments[0] ?? "") ? pages.find((p) => p.kind === "guide_index") : undefined;

  return others.map((locale) => {
    const pair = page?.paths.get(locale);
    if (pair !== undefined) return { locale, href: pair, hreflang: locale };
    return { locale, href: guideIndex?.paths.get(locale) ?? publicPath(locale, ""), hreflang: null };
  });
}

/** 여섯 언어에 다 있는 화면이다. */
const COMMON_ROUTES = [
  "/",
  "/birth",
  "/calendar/2027",
  "/compare/[slug]",
  "/deleted",
  "/iljin",
  "/invite/[id]",
  "/manse",
  "/match/[id]",
  "/result/[id]",
  "/system/[slug]",
  "/taekil",
  "/taekil/sonnal",
  "/taekil/sonnal/[month]",
  "/type/[slug]",
] as const;

/** 한국어와 영어에 다 있는 화면이다. 결제·약관은 두 언어에만 있고 해설 글과 유형 목록은 번역한 언어에도 있다. */
const SHARED_ROUTES = [
  ...COMMON_ROUTES,
  "/guides",
  "/guides/[slug]",
  "/legal/[slug]",
  "/legal/[slug]/editions/[date]",
  "/match/[id]/checkout",
  "/result/[id]/checkout",
  "/type",
] as const;

/** 산통 뽑기 화면이다. 번역을 마친 언어에만 있다(i18n/santong-locales.ts). */
const SANTONG_ROUTES = ["/santong", "/santong/result/[day]/[n]", "/santong/s/[shareId]"] as const;

/** 제야의 종 화면이다. 글을 마친 언어에만 있다(i18n/bell-locales.ts). */
const BELL_ROUTES = ["/bell", "/bell/[id]"] as const;

/** 신년 운세 화면이다. 번역을 마친 언어에만 있다(i18n/newyear-locales.ts). */
const NEWYEAR_ROUTES = [
  "/newyear",
  "/newyear/ddi",
  "/newyear/ddi/[slug]",
  "/newyear/family",
  "/newyear/me",
  "/newyear/r/[token]",
] as const;

/** 토정비결 조견표다. 글을 마친 언어에만 있다(i18n/tojeong-locales.ts). */
const TOJEONG_ROUTES = [TOJEONG_PATH] as const;

/** 새해 연하장이다. 문구를 마친 언어에만 있다(i18n/newyear-card-locales.ts). */
const NEWYEAR_CARD_ROUTES = ["/newyear/card"] as const;

/** 연말·새해 인사말 쪽이다. 글을 마친 언어에만 있다(i18n/newyear-greetings-locales.ts). */
const newyearGreetingsRoutes = (locale: OperatorLocale): readonly string[] => (isNewyearGreetingsLocale(locale) ? [NEWYEAR_GREETINGS_PATH] : []);

/** 그룹 화면이다. 문구를 마친 언어에만 있다(i18n/fortune-calendar-locales.ts). 그룹 결제는 한국어에만 있다. */
const GROUP_ROUTES = ["/group/[id]", "/group/[id]/join"] as const;

/** 나이표·해별 나이·해 소개·삼재 화면이다. 글을 마친 언어에만 있다(i18n/birth-year-locales.ts). */
const BIRTH_YEAR_ROUTES = ["/age", "/age/[year]", "/samjae", "/year/[year]"] as const;

/** 신살 찾기 화면이다. 글을 마친 언어에만 있다(i18n/sinsal-locales.ts). */
const SINSAL_ROUTES = ["/sinsal", "/sinsal/[slug]"] as const;

/** 생일로 받는 한국 이름이다. 글을 마친 언어에만 있고 짓는 법 쪽은 색인하는 언어에만 있다(i18n/korean-name-locales.ts). */
const koreanNameRoutes = (locale: OperatorLocale): readonly string[] => [
  ...(isKoreanNameLocale(locale) ? [KOREAN_NAME_PATH] : []),
  ...(isKoreanNameIndexedLocale(locale) ? [KOREAN_NAME_HOW_PATH] : []),
];

/** 한국어로 서로 부르는 말이다. 글을 마친 해외 언어에만 있다(i18n/what-to-call-locales.ts). */
const whatToCallRoutes = (locale: OperatorLocale): readonly string[] => (isWhatToCallLocale(locale) ? [WHAT_TO_CALL_PATH] : []);

/** 띠 궁합 허브와 띠마다의 쪽이다. 글을 마친 언어에만 있다(i18n/zodiac-match-locales.ts). */
const zodiacMatchRoutes = (locale: OperatorLocale): readonly string[] => (isZodiacMatchLocale(locale) ? ["/zodiac-match", "/zodiac-match/[slug]"] : []);
/** 이름 궁합이다. 글을 마친 언어에만 있다(i18n/name-match-locales.ts). */
const nameMatchRoutes = (locale: OperatorLocale): readonly string[] => (isNameMatchLocale(locale) ? [NAME_MATCH_PATH] : []);
/** 환갑·칠순·팔순 나이다. 글을 마친 언어에만 있다(i18n/hwangap-locales.ts). */
const hwangapRoutes = (locale: OperatorLocale): readonly string[] => (isHwangapLocale(locale) ? [HWANGAP_PATH] : []);
/** 정월대보름의 달 뜨는 시각이다. 한국어에만 있다(i18n/daeboreum-locales.ts). */
const daeboreumRoutes = (locale: OperatorLocale): readonly string[] => (isDaeboreumLocale(locale) ? [DAEBOREUM_PATH] : []);
/** 설날 날짜와 연휴다. 한국어에만 있다(i18n/seollal-locales.ts). */
const seollalRoutes = (locale: OperatorLocale): readonly string[] => (isSeollalLocale(locale) ? [SEOLLAL_PATH] : []);
/** 윷놀이 규칙과 윷 던지기다. 한국어에만 있다(i18n/yut-locales.ts). */
const yutRoutes = (locale: OperatorLocale): readonly string[] => (isYutLocale(locale) ? [YUT_PATH] : []);
/** 제사상 차림, 제사 순서, 49재와 삼우제 날짜는 한국어에만 있고 지방 쓰는 법은 글을 마친 언어에만 있다(i18n/jesa-locales.ts). */
const jesaRoutes = (locale: OperatorLocale): readonly string[] => [
  ...(isJesaLocale(locale) ? [JESA_SANG_PATH, JESA_PATH, JESA_49JAE_PATH] : []),
  ...(isJibangLocale(locale) ? [JESA_JIBANG_PATH] : []),
];
/** 24절기와 입춘 쪽이다. 한국어에만 있다(i18n/jeolgi-locales.ts). */
const jeolgiRoutes = (locale: OperatorLocale): readonly string[] => (isJeolgiLocale(locale) ? [JEOLGI_PATH, IPCHUN_PATH] : []);
/** 육십갑자 표다. 한국어에만 있다(i18n/ganji-locales.ts). */
const ganjiRoutes = (locale: OperatorLocale): readonly string[] => (isGanjiLocale(locale) ? [GANJI_PATH] : []);
/** 사주 계산 방법 쪽이다. 글을 마친 언어에만 있다(i18n/method-locales.ts). */
const methodRoutes = (locale: OperatorLocale): readonly string[] => (isMethodLocale(locale) ? [METHOD_PATH] : []);
/** 음력 변환과 우리 집 음력 날짜 화면이다. 글을 마친 언어에만 있다(i18n/lunar-locales.ts). */
const lunarRoutes = (locale: OperatorLocale): readonly string[] => (isLunarLocale(locale) ? [LUNAR_PATH] : []);

/** 두 생일로 보는 사주 궁합 화면이다. 글을 마친 언어에만 있다(i18n/match-page-locales.ts). 저장된 궁합은 여섯 언어에 다 있다. */
const pairMatchRoutes = (locale: OperatorLocale): readonly string[] => (isMatchPageLocale(locale) ? [PAIR_MATCH_PATH] : []);

/** 한국 설날을 소개하는 해 쪽이다. 해외 언어에는 글을 쓴 해만 있어 해를 그대로 적는다. */
const ABROAD_YEAR_ROUTES = ABROAD_YEARS.map((year) => `/year/${year}`);

/** 공통 화면에 그 언어가 가진 산통·신년·그룹·나이표 화면, 해설 글, 유형 목록을 더한다. */
function translatedRoutes(locale: OperatorLocale): readonly string[] {
  return [
    ...COMMON_ROUTES,
    ...(isSantongLocale(locale) ? SANTONG_ROUTES : []),
    ...(isBellLocale(locale) ? BELL_ROUTES : []),
    ...(isNewyearLocale(locale) ? NEWYEAR_ROUTES : []),
    ...(isNewyearCardLocale(locale) ? NEWYEAR_CARD_ROUTES : []),
    ...newyearGreetingsRoutes(locale),
    ...(isTojeongLocale(locale) ? TOJEONG_ROUTES : []),
    ...(isFortuneCalendarLocale(locale) ? GROUP_ROUTES : []),
    ...(isBirthYearLocale(locale) ? BIRTH_YEAR_ROUTES : []),
    ...(isSinsalLocale(locale) ? SINSAL_ROUTES : []),
    ...koreanNameRoutes(locale),
    ...whatToCallRoutes(locale),
    ...zodiacMatchRoutes(locale),
    ...nameMatchRoutes(locale),
    ...hwangapRoutes(locale),
    ...daeboreumRoutes(locale),
    ...seollalRoutes(locale),
    ...yutRoutes(locale),
    ...jesaRoutes(locale),
    ...jeolgiRoutes(locale),
    ...ganjiRoutes(locale),
    ...methodRoutes(locale),
    ...lunarRoutes(locale),
    ...pairMatchRoutes(locale),
    ...(isZodiacLocale(locale) ? [ZODIAC_PATH] : []),
    ...(isCarefulYearLocale(locale) ? [CAREFUL_YEAR_PATH] : []),
    ...(isAbroadYearLocale(locale) ? ABROAD_YEAR_ROUTES : []),
    ...(isGuideLang(locale) ? ["/guides", "/guides/[slug]"] : []),
    ...(isTypePageLocale(locale) ? ["/type"] : []),
  ];
}

/**
 * 언어마다 화면이 있는 라우트다(ADR-0078 6절). `[이름]` 은 아무 글자나 받는 한 마디다.
 * 유형 목록(`/type`)이 없는 언어에도 유형 소개(`/type/<이름>`)는 있어 첫 마디만으로는 가르지 못한다.
 * 새 화면을 내거나 언어를 여는 에픽이 이 표를 함께 고친다.
 */
export const LOCALE_ROUTE_TABLE: Readonly<Record<OperatorLocale, readonly string[]>> = {
  ko: [
    ...SHARED_ROUTES,
    ...SANTONG_ROUTES,
    ...BELL_ROUTES,
    ...NEWYEAR_ROUTES,
    ...NEWYEAR_CARD_ROUTES,
    ...newyearGreetingsRoutes("ko"),
    ...TOJEONG_ROUTES,
    ...BIRTH_YEAR_ROUTES,
    ...SINSAL_ROUTES,
    ...koreanNameRoutes("ko"),
    ...zodiacMatchRoutes("ko"),
    ...nameMatchRoutes("ko"),
    ...hwangapRoutes("ko"),
    ...daeboreumRoutes("ko"),
    ...seollalRoutes("ko"),
    ...yutRoutes("ko"),
    ...jesaRoutes("ko"),
    ...jeolgiRoutes("ko"),
    ...ganjiRoutes("ko"),
    ...methodRoutes("ko"),
    ...lunarRoutes("ko"),
    ...pairMatchRoutes("ko"),
    ZODIAC_PATH,
    CAREFUL_YEAR_PATH,
    ...GROUP_ROUTES,
    "/group/[id]/checkout",
    "/bell/wish",
    "/wish/[key]",
  ],
  en: [...SHARED_ROUTES, ...SANTONG_ROUTES, ...BELL_ROUTES, ...NEWYEAR_ROUTES, ...NEWYEAR_CARD_ROUTES, ...newyearGreetingsRoutes("en"), ...TOJEONG_ROUTES, ...ABROAD_YEAR_ROUTES, ...koreanNameRoutes("en"), ...whatToCallRoutes("en"), ...zodiacMatchRoutes("en"), ...nameMatchRoutes("en"), ...hwangapRoutes("en"), ...jesaRoutes("en"), ...jeolgiRoutes("en"), ...ganjiRoutes("en"),...methodRoutes("en"), ...lunarRoutes("en"), ...pairMatchRoutes("en"), ZODIAC_PATH, CAREFUL_YEAR_PATH, ...GROUP_ROUTES],
  ja: translatedRoutes("ja"),
  "zh-hant": translatedRoutes("zh-hant"),
  th: translatedRoutes("th"),
  vi: translatedRoutes("vi"),
};

/** `pathname` 은 언어 접두가 없는 경로다. */
export function hasLocaleRoute(locale: OperatorLocale, pathname: string): boolean {
  const segments = pathname.split("/").filter(Boolean);
  return LOCALE_ROUTE_TABLE[locale].some((route) => {
    const parts = route.split("/").filter(Boolean);
    return parts.length === segments.length && parts.every((part, i) => part.startsWith("[") || part === segments[i]);
  });
}

/** 이름이 언어마다 다르거나 글이 한 언어에만 있을 수 있어 등록표의 짝만 믿는 첫 마디다. */
const REGISTRY_ONLY_SECTIONS: ReadonlySet<string> = new Set([...GUIDE_SECTIONS, "type"]);

/** 등록표를 모든 언어가 켜진 것으로 읽는다. 어느 언어를 보일지는 부르는 쪽의 `open` 이 정한다. */
const EVERY_LOCALE: Readonly<Record<string, string>> = { ENABLED_LOCALES: SITE_LOCALES.join(",") };

/** 그 언어에 있는 해설 목록이나 해설 글이다. 등록표는 색인 공개 전에 해설을 빼므로 글 목록을 바로 본다. */
function hasGuidePage(locale: OperatorLocale, segments: readonly string[]): boolean {
  const [section, slug, ...rest] = segments;
  if (section !== "guides" || rest.length > 0) return false;
  return getGuideArticles().some((a) => a.lang === locale && (slug === undefined || a.slug === slug));
}

/**
 * 지금 화면의 다른 언어 주소다. 등록표의 짝, 그 언어에도 있는 같은 화면, 그 언어 첫 화면 차례로 고른다.
 * 언어·색인 스위치를 보지 않아 어느 프로세스에서 불러도 답이 같다. `pathname` 에 언어 접두가 붙어 있어도 된다.
 */
export function languageAlternateHref(pathname: string, from: AppLocale, to: OperatorLocale): string {
  const { segments } = splitLocale(pathname);
  const path = segments.length === 0 ? "" : `/${segments.join("/")}`;
  if (hasGuidePage(to, segments)) return publicPath(to, path);
  const here = decoded(publicPath(from, path));
  const page = listPublicPages(EVERY_LOCALE).find(({ paths }) => {
    const own = paths.get(from as SiteLocale);
    return own !== undefined && decoded(own) === here;
  });
  const pair = page?.paths.get(to as SiteLocale);
  if (pair !== undefined) return pair;
  if (!REGISTRY_ONLY_SECTIONS.has(segments[0] ?? "") && hasLocaleRoute(to, path)) return publicPath(to, path);
  return publicPath(to, "");
}
