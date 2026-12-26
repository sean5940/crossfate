/** 신년 화면이 해를 적는 꼴이다. 태국은 불기를, 대만은 서기 곁에 민국 해를 함께 적는다. 순수 모듈이라 브라우저에서도 쓴다. */
import type { NewyearLocale } from "@/i18n/newyear-locales";

const BUDDHIST_OFFSET = 543;
const MINGUO_OFFSET = 1911;

/** 화면에 적을 해다. 태국어만 불기로 바꾼다. */
export function shownYear(locale: NewyearLocale, year: number): number {
  return locale === "th" ? year + BUDDHIST_OFFSET : year;
}

/** 해 곁에 작게 적을 글이다. 번체는 민국 해, 태국어는 서기 해이고 나머지 언어는 null 이다. */
export function besideYear(locale: NewyearLocale, year: number): string | null {
  if (locale === "th") return `ค.ศ. ${year}`;
  return locale === "zh-hant" ? `\u6c11\u570b${year - MINGUO_OFFSET}\u5e74` : null;
}
