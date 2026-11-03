/**
 * 메인 기능 카드 목록과 이동 주소. 지금은 몸체 없는 스텁이라 목록은 비고 주소는 빈 문자열이다.
 */
import type { AppLocale } from "@/i18n/config";
import type { HomeCardId } from "./messages";

export const HOME_CARDS: Readonly<Record<AppLocale, readonly HomeCardId[]>> = {
  ko: [],
  en: [],
};

export function homeCardHref(card: HomeCardId, locale: AppLocale): string {
  void card;
  void locale;
  return "";
}
