/**
 * 이번 주·올해·그룹 운세 화면의 한국어 밖 문구다. 한국어 문구는 `components/fortune-calendar/{messages,group-messages}.ts` 상수가 정본이다.
 * 서버가 보는 사람 언어의 묶음 하나만 골라 클라이언트 컴포넌트에 넘긴다. 클라이언트 모듈은 이 파일의 타입만 가져온다.
 */
import en from "./en/fortune-calendar.json";
import { isFortuneCalendarLocale, type FortuneCalendarForeignLocale } from "./fortune-calendar-locales";
import ja from "./ja/fortune-calendar.json";
import th from "./th/fortune-calendar.json";
import vi from "./vi/fortune-calendar.json";
import zhHant from "./zh-hant/fortune-calendar.json";

export type FortuneScreens = typeof en;

const SCREENS: Readonly<Record<FortuneCalendarForeignLocale, FortuneScreens>> = { en, ja, "zh-hant": zhHant, th, vi };

/** 한국어면 undefined 다. 부르는 쪽 문구 함수가 undefined 를 한국어 상수로 읽는다. 화면이 없는 언어면 던진다. */
export function fortuneScreens(locale: string): FortuneScreens | undefined {
  if (!isFortuneCalendarLocale(locale)) throw new Error(`이번 주·올해·그룹 운세 문구가 없는 언어다: ${locale}`);
  return locale === "ko" ? undefined : SCREENS[locale];
}
