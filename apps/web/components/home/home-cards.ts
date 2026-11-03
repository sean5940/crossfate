/**
 * 메인 기능 카드 목록과 이동 주소. 그룹 카드는 한국어에만 있다.
 */
import type { AppLocale } from "@/i18n/config";
import { publicPath } from "@/i18n/public-path";
import type { HomeCardId } from "./messages";

export const HOME_CARDS: Readonly<Record<AppLocale, readonly HomeCardId[]>> = {
  ko: ["personal", "group", "match"],
  en: ["personal", "match"],
};

export function homeCardHref(card: HomeCardId, locale: AppLocale): string {
  const birth = publicPath(locale, "/birth");
  if (card === "group") {
    if (locale !== "ko") throw new Error(`group 카드는 ${locale} 에 없다`);
    return `${birth}?start=group`;
  }
  if (card === "match") return `${birth}?start=match`;
  return birth;
}
