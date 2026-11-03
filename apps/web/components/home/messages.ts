/**
 * 메인 대시보드 문구. 지금은 몸체 없는 스텁이라 모든 문구가 빈 값이다.
 */
import type { AppLocale } from "@/i18n/config";

export type HomeCardId = "personal" | "group" | "match";

export interface HomeMessages {
  introTitle: string;
  introLead: string;
  readingCountTemplate: string;
  cards: Readonly<Partial<Record<HomeCardId, { name: string; desc: string }>>>;
}

export const HOME_MESSAGES_KO: HomeMessages = {
  introTitle: "",
  introLead: "",
  readingCountTemplate: "",
  cards: {},
};

export const HOME_MESSAGES_EN: HomeMessages = {
  introTitle: "",
  introLead: "",
  readingCountTemplate: "",
  cards: {},
};

export function getHomeMessages(locale: AppLocale): HomeMessages {
  void locale;
  return HOME_MESSAGES_KO;
}

export function formatReadingCountLine(
  count: number,
  locale: AppLocale,
  messages?: HomeMessages,
): string {
  void count;
  void locale;
  void messages;
  return "";
}
