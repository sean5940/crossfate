/**
 * 공개 경로 도우미. 구현의 publicPath 를 쓰지 않는 독립 값이다.
 */

import { getGuideArticles } from "../../../../apps/web/server/guides/guide-source";
import type { GuideArticle } from "../../../../apps/web/server/guides/guide-types";

import { COMPARE_SLUGS, LEGAL_PATHS, N_CMP, N_SYS, PROD_ORIGIN, SYSTEM_SLUGS, TYPE_SLUGS } from "./constants";
import { pp } from "./paths";

export { pp };

/** 한국어 유형 허브(`/type`)의 공개 주소다. */
export const TYPE_HUB_URL_KO = PROD_ORIGIN + pp("ko", "/type");

/** 영어 유형 허브(`/en/type`)의 공개 주소다. */
export const TYPE_HUB_URL_EN = PROD_ORIGIN + pp("en", "/type");

/** 언어 l 의 유형 허브 수다. 한국어와 영어가 1이다. */
export function hubCount(l: string): number {
  return l === "ko" || l === "en" ? 1 : 0;
}

/** 한국어 뽑기 화면(`/santong`)의 공개 주소다. */
export const OMIKUJI_URL_KO = PROD_ORIGIN + pp("ko", "/santong");

/** 영어 뽑기 화면(`/en/santong`)의 공개 주소다. */
export const OMIKUJI_URL_EN = PROD_ORIGIN + pp("en", "/santong");

/** 언어 l 의 뽑기 화면 수다. 한국어와 영어만 1이다. */
export function omikujiCount(l: string): number {
  return l === "ko" || l === "en" ? 1 : 0;
}

/** 만세력·오늘의 일진·택일 화면의 경로다. 세 화면은 켜진 언어 모두에 있다. */
export const DATE_TOOL_PATHS: readonly string[] = ["/manse", "/iljin", "/taekil"];

/** 한 해 달력이다. 켜진 언어 모두에 있다. 손으로 적은 값이다. */
export const CALENDAR_PATHS: readonly string[] = ["/calendar/2027"];

/** 손 없는 날의 달 목록과 달마다 한 쪽이다. 켜진 언어 모두에 있다. 손으로 적은 값이다. */
export const SONNAL_PATHS: readonly string[] = [
  "/taekil/sonnal",
  "/taekil/sonnal/2026-12",
  "/taekil/sonnal/2027-01",
  "/taekil/sonnal/2027-02",
  "/taekil/sonnal/2027-03",
  "/taekil/sonnal/2027-04",
  "/taekil/sonnal/2027-05",
  "/taekil/sonnal/2027-06",
  "/taekil/sonnal/2027-07",
  "/taekil/sonnal/2027-08",
  "/taekil/sonnal/2027-09",
  "/taekil/sonnal/2027-10",
  "/taekil/sonnal/2027-11",
  "/taekil/sonnal/2027-12",
];

/** 띠별 신년 공개 쪽(`/newyear/ddi/<slug>`)의 주소 조각이다. 지지 번호 0(자)~11(해) 순서로 손으로 적은 값이다. */
export const NEWYEAR_DDI_SLUGS: readonly string[] = [
  "rat", "ox", "tiger", "rabbit", "dragon", "snake", "horse", "goat", "monkey", "rooster", "dog", "pig",
];

/** 언어 l 의 띠별 신년 공개 쪽 수다. 한국어와 영어만 12이다. */
export function newyearDdiCount(l: string): number {
  return l === "ko" || l === "en" ? 12 : 0;
}

/** 신년 운세 입구(`/newyear`)의 수다. 한국어와 영어만 1이다(ADR-0085). */
export function newyearEntryCount(l: string): number {
  return l === "ko" || l === "en" ? 1 : 0;
}

/** 띠별 운세 모음(`/newyear/ddi`)의 수다. 한국어와 영어만 1이다. */
export function newyearDdiIndexCount(l: string): number {
  return l === "ko" || l === "en" ? 1 : 0;
}

/** 새해 연하장(`/newyear/card`)의 수다. 한국어와 영어만 1이다. */
export function newyearCardCount(l: string): number {
  return l === "ko" || l === "en" ? 1 : 0;
}

/** 연말·새해 인사말(`/newyear/greetings`)의 수다. 이 시험이 보는 언어 가운데 한국어와 영어가 1이다. */
export function newyearGreetingsCount(l: string): number {
  return l === "ko" || l === "en" ? 1 : 0;
}

/** 토정비결 조견표(`/newyear/tojeong`)의 수다. 이 시험이 보는 언어 가운데 한국어와 영어가 1이다. */
export function newyearTojeongCount(l: string): number {
  return l === "ko" || l === "en" ? 1 : 0;
}

/** 가족 띠·삼재 화면(`/newyear/family`)의 수다. 한국어와 영어만 1이다. */
export function newyearFamilyCount(l: string): number {
  return l === "ko" || l === "en" ? 1 : 0;
}

/** 제야의 종(`/bell`)의 수다. 이 시험이 보는 언어 가운데 한국어와 영어가 1이다. */
export function bellCount(l: string): number {
  return l === "ko" || l === "en" ? 1 : 0;
}

/** 검색에 여는 해별 나이 쪽이다. 여든 해 가운데 열둘만 연다. 손으로 적은 값이다. */
export const AGE_YEAR_PATHS: readonly string[] = [
  "/age/1988", "/age/1989", "/age/1990", "/age/1991", "/age/1992", "/age/1993",
  "/age/1994", "/age/1995", "/age/1996", "/age/1997", "/age/1998", "/age/1999",
];

/** 나이표, 2027년과 2028년 소개, 삼재, 해별 나이 쪽이다. 손으로 적은 값이다. */
export const BIRTH_YEAR_PATHS: readonly string[] = ["/age", "/year/2027", "/year/2028", "/samjae", ...AGE_YEAR_PATHS];

/** 언어 l 의 나이표 묶음 쪽 주소다. 한국어에는 다 있고 영어에는 한국 설날을 알리는 2027년 소개만 있다. */
export function birthYearPaths(l: string): readonly string[] {
  if (l === "ko") return BIRTH_YEAR_PATHS;
  return l === "en" ? ["/year/2027"] : [];
}

/** 신살 도구와 이름마다의 뜻 쪽이다. 한국어에만 있다. 손으로 적은 값이다. */
export const SINSAL_PATHS: readonly string[] = [
  "/sinsal", "/sinsal/dohwasal", "/sinsal/yeokmasal", "/sinsal/hwagaesal", "/sinsal/banansal", "/sinsal/cheoneulgwiin", "/sinsal/taegeukgwiin",
  "/sinsal/hongyeomsal", "/sinsal/yanginsal", "/sinsal/hyeonchimsal", "/sinsal/goegangsal", "/sinsal/wonjinsal", "/sinsal/gwimungwansal",
];

export function sinsalPaths(l: string): readonly string[] {
  return l === "ko" ? SINSAL_PATHS : [];
}

/** 생일로 받는 한국 이름과 짓는 법 쪽이다. 한국어 화면은 색인하지 않아 영어에만 있다. 손으로 적은 값이다. */
export const KOREAN_NAME_PATHS: readonly string[] = ["/korean-name", "/korean-name/how"];

/** 계산 방법과 열두 시 표 쪽이다. 한국어, 영어, 일본어에 있다. 손으로 적은 값이다. */
export const METHOD_PATHS: readonly string[] = ["/method"];

export function koreanNamePaths(l: string): readonly string[] {
  return l === "en" ? KOREAN_NAME_PATHS : [];
}

/** 한국어로 서로 부르는 말이다. 이 시험이 보는 언어 가운데 영어에만 있다. 손으로 적은 값이다. */
export const WHAT_TO_CALL_PATHS: readonly string[] = ["/what-to-call"];

export function whatToCallPaths(l: string): readonly string[] {
  return l === "en" ? WHAT_TO_CALL_PATHS : [];
}

/** 띠 궁합 허브와 띠마다의 쪽이다. 이 시험이 보는 언어 가운데 한국어와 영어에 있다. 손으로 적은 값이다. */
export const ZODIAC_MATCH_PATHS: readonly string[] = [
  "/zodiac-match", "/zodiac-match/rat", "/zodiac-match/ox", "/zodiac-match/tiger", "/zodiac-match/rabbit", "/zodiac-match/dragon", "/zodiac-match/snake",
  "/zodiac-match/horse", "/zodiac-match/goat", "/zodiac-match/monkey", "/zodiac-match/rooster", "/zodiac-match/dog", "/zodiac-match/pig",
];

export function zodiacMatchPaths(l: string): readonly string[] {
  return l === "ko" || l === "en" ? ZODIAC_MATCH_PATHS : [];
}

/** 두 생일로 보는 사주 궁합이다. 한국어, 영어, 일본어에 있다. 손으로 적은 값이다. */
export const PAIR_MATCH_PATHS: readonly string[] = ["/match"];

export function pairMatchPaths(l: string): readonly string[] {
  return l === "ko" || l === "en" ? PAIR_MATCH_PATHS : [];
}

/** 이름 궁합이다. 손으로 적은 값이다. */
export const NAME_MATCH_PATHS: readonly string[] = ["/name-match"];

export function nameMatchPaths(l: string): readonly string[] {
  return l === "ko" || l === "en" ? NAME_MATCH_PATHS : [];
}

/** 환갑·칠순·팔순 나이다. 한국어에만 있다. 손으로 적은 값이다. */
export const HWANGAP_PATHS: readonly string[] = ["/hwangap"];

export function hwangapPaths(l: string): readonly string[] {
  return l === "ko" ? HWANGAP_PATHS : [];
}

/** 정월대보름의 달 뜨는 시각이다. 한국어에만 있다. 손으로 적은 값이다. */
export const DAEBOREUM_PATHS: readonly string[] = ["/daeboreum"];

export function daeboreumPaths(l: string): readonly string[] {
  return l === "ko" ? DAEBOREUM_PATHS : [];
}

/** 설날 날짜와 연휴다. 한국어에만 있다. 손으로 적은 값이다. */
export const SEOLLAL_PATHS: readonly string[] = ["/seollal"];

export function seollalPaths(l: string): readonly string[] {
  return l === "ko" ? SEOLLAL_PATHS : [];
}

/** 윷놀이 규칙과 윷 던지기다. 한국어에만 있다. 손으로 적은 값이다. */
export const YUT_PATHS: readonly string[] = ["/yut"];

export function yutPaths(l: string): readonly string[] {
  return l === "ko" ? YUT_PATHS : [];
}

/** 제사상 차림, 제사 순서, 지방 쓰는 법, 49재와 삼우제 날짜다. 한국어에 넷이 다 있다. 손으로 적은 값이다. */
export const JESA_PATHS: readonly string[] = ["/jesa/sang", "/jesa", "/jesa/jibang", "/jesa/49jae"];

/** 지방 쓰는 법은 영어와 일본어에도 있다. 손으로 적은 값이다. */
export const JIBANG_PATHS: readonly string[] = ["/jesa/jibang"];

export function jesaPaths(l: string): readonly string[] {
  if (l === "ko") return JESA_PATHS;
  return l === "en" || l === "ja" ? JIBANG_PATHS : [];
}

/** 24절기와 입춘 쪽이다. 한국어에만 있다. 손으로 적은 값이다. */
export const JEOLGI_PATHS: readonly string[] = ["/jeolgi", "/jeolgi/ipchun"];

export function jeolgiPaths(l: string): readonly string[] {
  return l === "ko" ? JEOLGI_PATHS : [];
}

/** 육십갑자 표다. 한국어에만 있다. 손으로 적은 값이다. */
export const GANJI_PATHS: readonly string[] = ["/ganji"];

export function ganjiPaths(l: string): readonly string[] {
  return l === "ko" ? GANJI_PATHS : [];
}

/** 음력 변환과 온 집안 음력 날짜를 달력에 넣는 쪽이다. 한국어, 영어, 일본어에 있다. 손으로 적은 값이다. */
export const LUNAR_PATHS: readonly string[] = ["/lunar"];

export function lunarPaths(l: string): readonly string[] {
  return ["ko", "en", "ja"].includes(l) ? LUNAR_PATHS : [];
}

/** 띠 순서와 12간지 표다. 한국어와 영어에 있다(일본어는 이 묶음이 세지 않는다). */
export const ZODIAC_PATHS: readonly string[] = ["/zodiac"];

export function zodiacPaths(l: string): readonly string[] {
  return l === "ko" || l === "en" ? ZODIAC_PATHS : [];
}

/** 네 나라의 조심하는 해다. 한국어와 영어에 있다(일본어는 이 묶음이 세지 않는다). */
export const CAREFUL_YEAR_PATHS: readonly string[] = ["/careful-year"];

export function carefulYearPaths(l: string): readonly string[] {
  return l === "ko" || l === "en" ? CAREFUL_YEAR_PATHS : [];
}

/** 언어 l 의 공개 페이지 수다. 글 출처의 그 언어 글 수만 구현에서 읽는다. */
export function expectedCount(l: string, articles: readonly GuideArticle[] = getGuideArticles()): number {
  const base = 1 + N_SYS + N_CMP + hubCount(l) + 32 + omikujiCount(l) + DATE_TOOL_PATHS.length + SONNAL_PATHS.length + CALENDAR_PATHS.length + newyearDdiCount(l) + newyearEntryCount(l) + newyearDdiIndexCount(l) + newyearCardCount(l) + newyearGreetingsCount(l) + newyearTojeongCount(l) + newyearFamilyCount(l) + bellCount(l) + birthYearPaths(l).length + sinsalPaths(l).length + koreanNamePaths(l).length + whatToCallPaths(l).length + METHOD_PATHS.length + lunarPaths(l).length + zodiacPaths(l).length + carefulYearPaths(l).length + zodiacMatchPaths(l).length + pairMatchPaths(l).length + nameMatchPaths(l).length + hwangapPaths(l).length + daeboreumPaths(l).length + seollalPaths(l).length + yutPaths(l).length + jesaPaths(l).length + jeolgiPaths(l).length + ganjiPaths(l).length + (LEGAL_PATHS[l] ?? []).length;
  if (l !== "ko" && l !== "en") return base;
  return base + 1 + articles.filter((a) => a.lang === l).length;
}

/** 글 출처만 구현에서 읽는다. 기대 주소는 여기서 계산한다. */
export function expectedPublicUrls(
  locales: readonly string[] = ["ko", "en"],
  articles: readonly GuideArticle[] = getGuideArticles(),
): string[] {
  const urls: string[] = [];
  for (const l of locales) {
    const paths: string[] = [pp(l, "")];
    for (const slug of SYSTEM_SLUGS) paths.push(pp(l, `/system/${slug}`));
    for (const slug of COMPARE_SLUGS) paths.push(pp(l, `/compare/${slug}`));
    if (hubCount(l) === 1) paths.push(pp(l, "/type"));
    const slugs = l === "ko" || l === "en" ? TYPE_SLUGS[l] : [];
    for (const slug of slugs) paths.push(pp(l, `/type/${slug}`));
    if (omikujiCount(l) === 1) paths.push(pp(l, "/santong"));
    for (const path of DATE_TOOL_PATHS) paths.push(pp(l, path));
    for (const path of SONNAL_PATHS) paths.push(pp(l, path));
    for (const path of CALENDAR_PATHS) paths.push(pp(l, path));
    if (newyearDdiCount(l) > 0) for (const slug of NEWYEAR_DDI_SLUGS) paths.push(pp(l, `/newyear/ddi/${slug}`));
    if (newyearEntryCount(l) === 1) paths.push(pp(l, "/newyear"));
    if (newyearDdiIndexCount(l) === 1) paths.push(pp(l, "/newyear/ddi"));
    if (newyearCardCount(l) === 1) paths.push(pp(l, "/newyear/card"));
    if (newyearGreetingsCount(l) === 1) paths.push(pp(l, "/newyear/greetings"));
    if (newyearTojeongCount(l) === 1) paths.push(pp(l, "/newyear/tojeong"));
    if (newyearFamilyCount(l) === 1) paths.push(pp(l, "/newyear/family"));
    if (bellCount(l) === 1) paths.push(pp(l, "/bell"));
    for (const path of birthYearPaths(l)) paths.push(pp(l, path));
    for (const path of sinsalPaths(l)) paths.push(pp(l, path));
    for (const path of koreanNamePaths(l)) paths.push(pp(l, path));
    for (const path of whatToCallPaths(l)) paths.push(pp(l, path));
    for (const path of zodiacMatchPaths(l)) paths.push(pp(l, path));
    for (const path of pairMatchPaths(l)) paths.push(pp(l, path));
    for (const path of nameMatchPaths(l)) paths.push(pp(l, path));
    for (const path of hwangapPaths(l)) paths.push(pp(l, path));
    for (const path of daeboreumPaths(l)) paths.push(pp(l, path));
    for (const path of seollalPaths(l)) paths.push(pp(l, path));
    for (const path of yutPaths(l)) paths.push(pp(l, path));
    for (const path of jesaPaths(l)) paths.push(pp(l, path));
    for (const path of jeolgiPaths(l)) paths.push(pp(l, path));
    for (const path of ganjiPaths(l)) paths.push(pp(l, path));
    for (const path of METHOD_PATHS) paths.push(pp(l, path));
    for (const path of lunarPaths(l)) paths.push(pp(l, path));
    for (const path of zodiacPaths(l)) paths.push(pp(l, path));
    for (const path of carefulYearPaths(l)) paths.push(pp(l, path));
    for (const p of LEGAL_PATHS[l] ?? []) paths.push(pp(l, p));
    if (l === "ko" || l === "en") {
      paths.push(pp(l, "/guides"));
      for (const a of articles) if (a.lang === l) paths.push(pp(l, `/guides/${a.slug}`));
    }
    for (const p of paths) urls.push(PROD_ORIGIN + p);
  }
  return urls;
}
