/**
 * 메인 기능 카드 목록과 이동 주소다.
 */
import type { AppLocale } from "@/i18n/config";
import { publicPath } from "@/i18n/public-path";
import type { HomeCardId } from "./messages";

const ALL_CARDS: readonly HomeCardId[] = ["personal", "group", "match"];

export const HOME_CARDS: Readonly<Record<AppLocale, readonly HomeCardId[]>> = {
  ko: ALL_CARDS,
  en: ALL_CARDS,
  ja: ALL_CARDS,
  "zh-hant": ALL_CARDS,
  th: ALL_CARDS,
  vi: ALL_CARDS,
};

export function homeCardHref(card: HomeCardId, locale: AppLocale): string {
  const birth = publicPath(locale, "/birth");
  return card === "personal" ? birth : `${birth}?start=${card}`;
}
