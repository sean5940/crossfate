/** 신년 화면의 주소를 만드는 곳이다(ADR-0077 6절). */
import type { NewyearCardLocale } from "@/i18n/newyear-card-locales";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { publicPath } from "@/i18n/public-path";
import type { TojeongLocale } from "@/i18n/tojeong-locales";

import type { DdiSlug } from "./constants";

/** 토정비결 조견표 쪽의 언어 접두어 없는 주소다. */
export const TOJEONG_PATH = "/newyear/tojeong";

/** `/newyear` */
export function newyearInputPath(locale: NewyearLocale): string {
  return publicPath(locale, "/newyear");
}

/** `/newyear/me` */
export function newyearMyResultPath(locale: NewyearLocale): string {
  return publicPath(locale, "/newyear/me");
}

/** `/newyear/family` */
export function newyearFamilyPath(locale: NewyearLocale): string {
  return publicPath(locale, "/newyear/family");
}

/** `/newyear/ddi` */
export function newyearDdiHubPath(locale: NewyearLocale): string {
  return publicPath(locale, "/newyear/ddi");
}

/** `/newyear/ddi/<slug>` */
export function newyearDdiPagePath(locale: NewyearLocale, slug: DdiSlug): string {
  return publicPath(locale, `/newyear/ddi/${slug}`);
}

/** `/birth` */
export function birthPagePath(locale: NewyearLocale): string {
  return publicPath(locale, "/birth");
}

/** `/newyear/tojeong` */
export function tojeongPath(locale: TojeongLocale): string {
  return publicPath(locale, TOJEONG_PATH);
}

/** `/newyear/card` */
export function newyearCardPath(locale: NewyearCardLocale): string {
  return publicPath(locale, "/newyear/card");
}
