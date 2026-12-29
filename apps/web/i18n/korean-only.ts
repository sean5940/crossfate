/**
 * 한국어에만 있는 화면의 주소다. 다른 언어로 온 방문자를 `/en/…` 으로 옮기면 404 가 뜨므로 옮기지 않고 한국어 화면을 보인다.
 * Worker 진입점이 부르므로 `@/` 별칭을 쓰지 않는다. `LOCALE_ROUTE_TABLE` 과 어긋나지 않는지 시험이 본다.
 */
import { isTypePageLocale } from "../content/type-pages/locales";
import { isGuideLang } from "../server/guides/guide-types";
import { isBellLocale } from "./bell-locales";
import { isCarefulYearLocale } from "./careful-year-locales";
import { BIRTH_YEAR_SECTIONS, isBirthYearLocale, yearInfoLocales } from "./birth-year-locales";
import { DAEBOREUM_LOCALES, isDaeboreumLocale } from "./daeboreum-locales";
import { isFortuneCalendarLocale } from "./fortune-calendar-locales";
import { GANJI_LOCALES, isGanjiLocale } from "./ganji-locales";
import { HWANGAP_LOCALES, isHwangapLocale } from "./hwangap-locales";
import { isJeolgiLocale, JEOLGI_LOCALES } from "./jeolgi-locales";
import { jesaPathLocales } from "./jesa-locales";
import { isKoreanNameIndexedLocale, isKoreanNameLocale } from "./korean-name-locales";
import { isMatchPageLocale, MATCH_PAGE_LOCALES } from "./match-page-locales";
import { isMethodLocale } from "./method-locales";
import { isLunarLocale } from "./lunar-locales";
import { isNameMatchLocale, NAME_MATCH_LOCALES } from "./name-match-locales";
import { isNewyearCardLocale } from "./newyear-card-locales";
import { isNewyearGreetingsLocale, NEWYEAR_GREETINGS_LOCALES } from "./newyear-greetings-locales";
import { isNewyearLocale } from "./newyear-locales";
import { isSantongLocale } from "./santong-locales";
import { isSinsalLocale } from "./sinsal-locales";
import { isWhatToCallLocale } from "./what-to-call-locales";
import { isZodiacMatchLocale, ZODIAC_MATCH_LOCALES } from "./zodiac-match-locales";
import { isZodiacLocale } from "./zodiac-locales";
import { isSeollalLocale, SEOLLAL_LOCALES } from "./seollal-locales";
import { isYutLocale, YUT_LOCALES } from "./yut-locales";
import { isTojeongLocale } from "./tojeong-locales";

/** 아래 주소까지 모두 한국어에만 있는 첫 마디다. `omikuji` 는 `/santong` 으로 넘어가는 옛 한국어 주소라 다른 언어 주소가 없다. `wish` 는 1,000원 소원지 한 장이다. */
const KOREAN_ONLY_SECTIONS: ReadonlySet<string> = new Set(["omikuji", "wish"]);

/** `locale` 은 방문자를 보내려는 언어다. 그룹 화면은 언어마다 있고 없음이 갈린다. */
export function koreanOnlyPage(pathname: string, locale = "en"): boolean {
  const segments = pathname.split("/").filter(Boolean);
  // 그룹과 들어오기는 문구가 있는 언어에 있고 결제(`/group/<id>/checkout`)는 한국어에만 있다.
  if (segments[0] === "group") return segments.at(-1) === "checkout" || !isFortuneCalendarLocale(locale);
  if (BIRTH_YEAR_SECTIONS.has(segments[0] ?? "")) return !isBirthYearLocale(locale);
  if (segments[0] === "sinsal") return !isSinsalLocale(locale);
  // 종은 다섯 언어에 있지만 1,000원 소원지를 쓰는 화면은 한국어에만 있다.
  if (segments[0] === "bell" && segments[1] === "wish") return locale !== "ko";
  // 영어판이 있으면 글이 없는 언어의 방문자에게 영어 화면을 보인다.
  if (segments[0] === "zodiac-match") return !ZODIAC_MATCH_LOCALES.some((has: string) => has === locale || has === "en");
  if (segments[0] === "newyear" && segments[1] === "greetings") return !NEWYEAR_GREETINGS_LOCALES.some((has: string) => has === locale || has === "en");
  // `/match` 한 마디만 두 생일 궁합이다. 아이디가 붙은 저장된 궁합은 여섯 언어에 다 있어 여기서 가르지 않는다.
  if (segments.length === 1 && segments[0] === "match") return !MATCH_PAGE_LOCALES.some((has: string) => has === locale || has === "en");
  if (segments[0] === "name-match") return !NAME_MATCH_LOCALES.some((has: string) => has === locale || has === "en");
  if (segments[0] === "hwangap") return !HWANGAP_LOCALES.some((has: string) => has === locale || has === "en");
  if (segments[0] === "daeboreum") return !DAEBOREUM_LOCALES.some((has: string) => has === locale || has === "en");
  if (segments[0] === "seollal") return !SEOLLAL_LOCALES.some((has: string) => has === locale || has === "en");
  if (segments[0] === "yut") return !YUT_LOCALES.some((has: string) => has === locale || has === "en");
  if (segments[0] === "jesa") return !jesaPathLocales(segments).some((has) => has === locale || has === "en");
  if (segments[0] === "jeolgi") return !JEOLGI_LOCALES.some((has: string) => has === locale || has === "en");
  if (segments[0] === "ganji") return !GANJI_LOCALES.some((has: string) => has === locale || has === "en");
  // 해 소개는 해마다 언어가 다르다. 영어판이 있는 해는 다른 언어로 온 방문자에게 영어 화면을 보인다.
  if (segments[0] === "year") return !yearInfoLocales(Number(segments[1])).some((has) => has === locale || has === "en");
  return KOREAN_ONLY_SECTIONS.has(segments[0] ?? "");
}

/** 한국어와 영어에만 있는 첫 마디다. 약관은 다른 언어 번역이 없다. 결제 화면(`…/checkout`)도 두 언어뿐이다. */
const KOREAN_ENGLISH_SECTIONS: ReadonlySet<string> = new Set(["legal"]);

/**
 * 언어 접두어를 뗀 경로와 방문자가 고른 언어를 받는다. 참이면 그 언어 화면이 없어 영어 화면을 보인다.
 * 해설 글(`GUIDE_LANGS`), 신년 운세(`NEWYEAR_LOCALES`), 새해 연하장(`NEWYEAR_CARD_LOCALES`), 연말·새해 인사말(`NEWYEAR_GREETINGS_LOCALES`), 토정비결 조견표(`TOJEONG_LOCALES`), 산통 뽑기(`SANTONG_LOCALES`), 제야의 종(`BELL_LOCALES`), 한국 이름(`KOREAN_NAME_LOCALES`), 서로 부르는 말(`WHAT_TO_CALL_LOCALES`), 사주 계산 방법(`METHOD_LOCALES`), 음력 변환(`LUNAR_LOCALES`), 띠 순서(`ZODIAC_LOCALES`), 네 나라의 조심하는 해(`CAREFUL_YEAR_LOCALES`), 유형 목록(`TYPE_PAGE_LOCALES`)은
 * 번역을 마친 언어마다 자기 화면이 있다. 유형 소개(`/type/<이름>`)는 모든 언어에 있다.
 */
export function koreanEnglishPage(pathname: string, locale: string): boolean {
  const segments = pathname.split("/").filter(Boolean);
  if (segments[0] === "guides") return !isGuideLang(locale);
  if (segments[0] === "newyear" && segments[1] === "card") return !isNewyearCardLocale(locale);
  if (segments[0] === "newyear" && segments[1] === "tojeong") return !isTojeongLocale(locale);
  if (segments[0] === "newyear" && segments[1] === "greetings") return !koreanOnlyPage(pathname, locale) && !isNewyearGreetingsLocale(locale);
  if (segments[0] === "newyear") return !isNewyearLocale(locale);
  if (segments.length === 1 && segments[0] === "type") return !isTypePageLocale(locale);
  if (segments[0] === "santong") return !isSantongLocale(locale);
  if (segments[0] === "bell") return !isBellLocale(locale);
  if (segments[0] === "lunar") return !isLunarLocale(locale);
  if (segments[0] === "zodiac") return !isZodiacLocale(locale);
  if (segments[0] === "careful-year") return !isCarefulYearLocale(locale);
  if (segments[0] === "korean-name") return segments[1] === "how" ? !isKoreanNameIndexedLocale(locale) : !isKoreanNameLocale(locale);
  if (segments[0] === "what-to-call") return !isWhatToCallLocale(locale);
  if (segments[0] === "zodiac-match") return !koreanOnlyPage(pathname, locale) && !isZodiacMatchLocale(locale);
  if (segments.length === 1 && segments[0] === "match") return !koreanOnlyPage(pathname, locale) && !isMatchPageLocale(locale);
  if (segments[0] === "name-match") return !koreanOnlyPage(pathname, locale) && !isNameMatchLocale(locale);
  if (segments[0] === "hwangap") return !koreanOnlyPage(pathname, locale) && !isHwangapLocale(locale);
  if (segments[0] === "daeboreum") return !koreanOnlyPage(pathname, locale) && !isDaeboreumLocale(locale);
  if (segments[0] === "seollal") return !koreanOnlyPage(pathname, locale) && !isSeollalLocale(locale);
  if (segments[0] === "yut") return !koreanOnlyPage(pathname, locale) && !isYutLocale(locale);
  if (segments[0] === "jesa") return !koreanOnlyPage(pathname, locale) && !jesaPathLocales(segments).includes(locale);
  if (segments[0] === "jeolgi") return !koreanOnlyPage(pathname, locale) && !isJeolgiLocale(locale);
  if (segments[0] === "ganji") return !koreanOnlyPage(pathname, locale) && !isGanjiLocale(locale);
  if (segments[0] === "method") return !isMethodLocale(locale);
  if (segments[0] === "year") return !koreanOnlyPage(pathname, locale) && !yearInfoLocales(Number(segments[1])).some((has) => has === locale);
  return KOREAN_ENGLISH_SECTIONS.has(segments[0] ?? "") || segments.at(-1) === "checkout";
}
