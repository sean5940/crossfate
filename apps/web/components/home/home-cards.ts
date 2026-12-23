/**
 * 메인 기능 카드 목록과 이동 주소다.
 */
import type { AppLocale } from "@/i18n/config";
import { publicPath } from "@/i18n/public-path";
import type { HomeCardId } from "./messages";

export const HOME_CARDS: Readonly<Record<AppLocale, readonly HomeCardId[]>> = {
  ko: ["personal", "group", "match"],
  en: ["personal", "group", "match"],
};

export function homeCardHref(card: HomeCardId, locale: AppLocale): string {
  const birth = publicPath(locale, "/birth");
  return card === "personal" ? birth : `${birth}?start=${card}`;
}
