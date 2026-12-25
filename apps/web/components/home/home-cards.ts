/**
 * 메인 기능 카드 목록과 이동 주소다.
 */
import type { AppLocale } from "@/i18n/config";
import { publicPath } from "@/i18n/public-path";
import type { HomeCardId } from "./messages";

const ALL_CARDS: readonly HomeCardId[] = ["personal", "group", "match"];
/** 그룹 화면은 한국어에만 있다. 조각만 두면 눌러도 그룹을 시작할 곳이 없다. */
const WITHOUT_GROUP: readonly HomeCardId[] = ["personal", "match"];

export const HOME_CARDS: Readonly<Record<AppLocale, readonly HomeCardId[]>> = {
  ko: ALL_CARDS,
  en: WITHOUT_GROUP,
  ja: WITHOUT_GROUP,
  "zh-hant": WITHOUT_GROUP,
  th: WITHOUT_GROUP,
  vi: WITHOUT_GROUP,
};

export function homeCardHref(card: HomeCardId, locale: AppLocale): string {
  const birth = publicPath(locale, "/birth");
  return card === "personal" ? birth : `${birth}?start=${card}`;
}
