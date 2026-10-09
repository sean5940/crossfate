/**
 * 출생지 입력.
 *
 * 입력 화면은 나라를 고르고 그 나라 도시 목록에서 도시를 고른다. 목록은 나라마다
 * 공통 파일(`public/geo/base/<나라>.json`: 좌표·시간대·영어 이름)과 언어 파일
 * (`public/geo/<언어>/<나라>.json`: 영어와 다른 이름만)로 나뉘어 있고
 * `scripts/geo/build-cities.mjs` 가 만든다.
 */

import type { BirthPlace, LunarCalendar } from "@crossfate/engines";
import type { Locale } from "@crossfate/narrate";

import COUNTRIES from "./countries.json";

import { isTimeZone } from "./zone";

export { COUNTRIES };

/** 나라별 공통 파일의 모양. 도시는 인구가 많은 순서다. */
export interface CityBase {
  tz: string[];
  /** 1단계 행정구역의 영어 이름. */
  admin: string[];
  /** [아이디, 위도, 경도, 시간대 번호, 행정구역 번호(-1 은 없음), 영어 이름, 옛 지명?] */
  cities: Array<[number, number, number, number, number, string, string?]>;
}

/** 언어 파일의 모양. 영어와 다른 이름만 공통 파일의 번호로 담는다. */
export interface CityNames {
  names: Record<string, string>;
  admin: Record<string, string>;
}

export function cityBaseUrl(country: string): string {
  return `/geo/base/${country}.json`;
}

export function cityNamesUrl(locale: Locale, country: string): string {
  return `/geo/${locale}/${country}.json`;
}

// 접속한 나라를 모를 때 언어로 짐작한다.
const COUNTRY_BY_LOCALE: Record<Locale, string> = {
  ko: "KR",
  en: "US",
  ja: "JP",
  "zh-hant": "TW",
  "zh-hans": "CN",
  th: "TH",
  vi: "VN",
  id: "ID",
  ar: "AE",
};

/**
 * 처음 골라 둘 나라. 한국어 화면은 늘 대한민국이다.
 *
 * 한국어로 쓰는 사람은 해외에서 접속해도 한국에서 태어난 경우가 대부분이라
 * 접속한 나라를 따르지 않는다. 다른 언어는 접속한 나라가 목록에 있으면 그 나라다.
 */
export function defaultCountry(locale: Locale, visitorCountry?: string | null): string {
  if (locale === "ko") return "KR";
  const code = visitorCountry?.toUpperCase();
  if (code && COUNTRIES.includes(code)) return code;
  return COUNTRY_BY_LOCALE[locale];
}

const CALENDAR_BY_COUNTRY: Record<string, LunarCalendar> = {
  KR: "korean",
  KP: "korean",
  CN: "chinese",
  TW: "chinese",
  HK: "chinese",
  MO: "chinese",
  SG: "chinese",
  MY: "chinese",
  VN: "vietnamese",
};

const CALENDAR_BY_LOCALE: Partial<Record<Locale, LunarCalendar>> = {
  ko: "korean",
  "zh-hant": "chinese",
  "zh-hans": "chinese",
  vi: "vietnamese",
};

/** 음력 생일을 흔히 쓰는 언어에서만 달력 선택지를 보여 준다. */
export function offersLunar(locale: Locale): boolean {
  return locale in CALENDAR_BY_LOCALE;
}

/**
 * 음력 생일을 어느 나라 달력으로 셀지.
 *
 * 태어난 나라의 달력을 먼저 따른다. 그 나라가 음력을 쓰지 않으면 화면 언어로 정한다.
 */
export function lunarCalendarFor(country: string | undefined, locale: Locale): LunarCalendar {
  return (country && CALENDAR_BY_COUNTRY[country]) || CALENDAR_BY_LOCALE[locale] || "korean";
}

/** 폼이 보낸 출생지 값. 모두 문자열로 온다. */
export interface PlaceFields {
  country: string;
  city: string;
  name: string;
  lat: string;
  lon: string;
  tz: string;
}

export interface ParsedPlace {
  place: BirthPlace;
  lat: number;
  lon: number;
}

/**
 * 폼 값을 출생지로 바꾼다. 하나라도 어긋나면 `null` 이다.
 *
 * 좌표와 시간대는 화면이 목록에서 읽어 보낸 값이다. 값이 틀리면 그 사람 결과만
 * 틀어지므로 범위와 시간대 이름만 확인한다.
 */
export function parsePlace(f: PlaceFields): ParsedPlace | null {
  const country = f.country.trim().toUpperCase();
  const city = Number(f.city);
  const lat = Number(f.lat);
  const lon = Number(f.lon);
  const name = f.name.trim().slice(0, 80);
  const tz = f.tz.trim();

  if (!COUNTRIES.includes(country)) return null;
  if (!Number.isInteger(city) || city <= 0) return null;
  if (!f.lat || !Number.isFinite(lat) || lat < -90 || lat > 90) return null;
  if (!f.lon || !Number.isFinite(lon) || lon < -180 || lon > 180) return null;
  if (!name || !isTimeZone(tz)) return null;

  return { place: { country, city, name, tz }, lat, lon };
}
