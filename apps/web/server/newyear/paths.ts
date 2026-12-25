/** 신년 화면의 주소를 만드는 곳이다(ADR-0077 6절). */
import type { NewyearCardLocale } from "@/i18n/newyear-card-locales";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { publicPath } from "@/i18n/public-path";

import type { DdiSlug } from "./constants";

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

/** `/newyear/card` */
export function newyearCardPath(locale: NewyearCardLocale): string {
  return publicPath(locale, "/newyear/card");
}
