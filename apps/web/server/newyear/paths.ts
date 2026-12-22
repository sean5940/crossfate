/** 신년 화면의 주소를 만드는 곳이다(ADR-0077 6절). 아직 빈 값을 낸다. */
import type { DdiSlug } from "./constants";
import type { NewyearLocale } from "./texts";

/** `/newyear` */
export function newyearInputPath(locale: NewyearLocale): string {
  void locale;
  return "";
}

/** `/newyear/me` */
export function newyearMyResultPath(locale: NewyearLocale): string {
  void locale;
  return "";
}

/** `/newyear/ddi/<slug>` */
export function newyearDdiPagePath(locale: NewyearLocale, slug: DdiSlug): string {
  void locale;
  void slug;
  return "";
}

/** `/birth` */
export function birthPagePath(locale: NewyearLocale): string {
  void locale;
  return "";
}
