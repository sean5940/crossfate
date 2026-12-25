/**
 * 산통 뽑기 화면 주소와 공유 주소다 (ADR-0035 6절). 순수 모듈이다.
 *
 * 공유 주소는 뽑기 화면 주소에 유입 표시만 붙인다. 뽑기 토큰·뽑기 ID 는 담지 않는다.
 * 언어를 주지 않으면 한국어 주소다. 기록에는 언어가 없어 같은 날짜·회차와 공유 ID 가 모든 언어 주소에서 열린다.
 */

import type { DateKey } from "@/server/fortune-calendar/kst-period";
import { publicPath } from "@/i18n/public-path";
import { SANTONG_LOCALES, isSantongLocale, type SantongLocale } from "@/i18n/santong-locales";

import type { OmikujiSlipGrade } from "@/content/omikuji/slips.ko";

import type { OmikujiDrawIndex, OmikujiGrade } from "./grades";

/** 산통 뽑기 화면을 연 언어다. 목록은 `i18n/santong-locales.ts` 에 있다. */
export const OMIKUJI_LOCALES = SANTONG_LOCALES;
export type OmikujiLocale = SantongLocale;
/** 한국어 글을 다른 언어로 새로 쓴 화면의 언어다. */
export type OmikujiForeignLocale = Exclude<OmikujiLocale, "ko">;

export const isOmikujiLocale = isSantongLocale;

export function omikujiPath(locale: OmikujiLocale = "ko"): string {
  return publicPath(locale, "/santong");
}

export function omikujiResultPath(kstDay: DateKey, drawIndex: OmikujiDrawIndex, locale: OmikujiLocale = "ko"): string {
  return publicPath(locale, `/santong/result/${kstDay}/${drawIndex}`);
}

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** 결과 주소의 날짜와 회차를 읽는다. 'YYYY-MM-DD' 와 '1'·'2'·'3' 밖이면 null 이다. */
export function parseResultParams(day: string, n: string): { kstDay: DateKey; drawIndex: OmikujiDrawIndex } | null {
  if (!DAY_PATTERN.test(day)) return null;
  if (n !== "1" && n !== "2" && n !== "3") return null;
  return { kstDay: day, drawIndex: Number(n) as OmikujiDrawIndex };
}

export function omikujiSharePath(shareId: string, locale: OmikujiLocale = "ko"): string {
  return publicPath(locale, `/santong/s/${shareId}`);
}

export const OMIKUJI_SHARE_QUERY = "utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i3";

/**
 * 공유 주소는 결과 화면과 친구의 대화방에 글자로 보인다. 한국어 밖 주소에는 산통 이름만 드러나게 화면 표지(`share`)까지 따로 적는다.
 */
function shareQuery(locale: OmikujiLocale): string {
  if (locale === "ko") return OMIKUJI_SHARE_QUERY;
  return `utm_source=santong_share&utm_medium=share&utm_campaign=santong-${locale}&share=santong`;
}

export function omikujiShareUrl(siteOrigin: string, shareId: string, locale: OmikujiLocale = "ko"): string {
  return `${siteOrigin}${omikujiSharePath(shareId, locale)}?${shareQuery(locale)}`;
}

/** 개인 결과 주소와 기록 없음 404 가 함께 다는 robots 지시다 (ADR-0044 2.1). */
export const OMIKUJI_RESULT_ROBOTS = { index: false, follow: false } as const;

export const OMIKUJI_PREVIEW_VERSION = "v1";

export const OMIKUJI_PREVIEW_SIZE = { width: 800, height: 400 } as const;

export function omikujiPreviewPath(grade: OmikujiGrade, verseNo: number): string {
  return `/omikuji/og/${OMIKUJI_PREVIEW_VERSION}/${grade}-${verseNo}.png`;
}

/** 공유 페이지 날짜 줄. '2026-12-01' 을 '2026년 12월 1일에 뽑은 운세' 로 쓴다(월·일의 앞 0 은 뗀다). */
export function formatDrawDateKo(kstDay: DateKey): string {
  const [year, month, day] = kstDay.split("-");
  return `${year}년 ${Number(month)}월 ${Number(day)}일에 뽑은 운세`;
}

/** 링크 상자에 보이는 주소. 앞의 'https://' 를 뗀다. */
export function displayShareUrl(url: string): string {
  return url.startsWith("https://") ? url.slice("https://".length) : url;
}

/** 열 등급 판 미리보기의 판이다. 그림을 고치면 올린다. 메신저가 그림 주소를 오래 기억한다. */
export const OMIKUJI_GRADE_PREVIEW_VERSION = "v2";

export const OMIKUJI_GRADE_PREVIEW_SIZE = { width: 1200, height: 630 } as const;

/** 등급마다 한 장이다. `scripts/omikuji-grade-preview/render.mts` 가 미리 그린다. */
export function omikujiGradePreviewPath(grade: OmikujiSlipGrade, locale: OmikujiLocale = "ko"): string {
  return `/omikuji/og/${locale === "ko" ? "" : `${locale}-`}${OMIKUJI_GRADE_PREVIEW_VERSION}/${grade}.png`;
}

/** 등급 없이 산통만 알리는 카드다. 한국어 밖 뽑기 화면과 글이 한국어뿐인 옛 판의 공유가 쓴다. */
export function omikujiInvitePreviewPath(locale: OmikujiForeignLocale): string {
  return `/omikuji/og/${locale}-${OMIKUJI_GRADE_PREVIEW_VERSION}/santong.png`;
}
