/**
 * 메인 대시보드 문구. 영어에는 그룹 카드가 없다.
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
  introTitle: "생년월일 하나로 네 가지 운세를 겹쳐 봐요",
  introLead: "어느 운세든 생년월일 입력으로 시작해요. 설치나 가입은 없어요.",
  readingCountTemplate: "지금까지 {count}번 운세를 봤어요",
  cards: {
    personal: { name: "개인 운세", desc: "네 가지 풀이를 겹쳐 내 운세를 봐요" },
    group: { name: "그룹 운세", desc: "동료·친구와 초대 링크 하나로 함께 봐요" },
    match: { name: "궁합", desc: "둘이서 봐요. 상대는 링크로 생년월일만 넣어요" },
  },
};

export const HOME_MESSAGES_EN: HomeMessages = {
  introTitle: "Four readings from one birth date",
  introLead: "Every reading starts with your birth date. No app, no sign-up.",
  readingCountTemplate: "Fortunes read so far: {count}",
  cards: {
    personal: { name: "Personal fortune", desc: "Your fortune from four readings, side by side" },
    match: { name: "Compatibility", desc: "For two. Your partner only adds a birth date from your link" },
  },
};

export function getHomeMessages(locale: AppLocale): HomeMessages {
  return locale === "en" ? HOME_MESSAGES_EN : HOME_MESSAGES_KO;
}

/** 숫자만 천 단위 쉼표로 적는다. 화면에서 숫자만 강조할 때 쓴다. */
export function formatReadingCountNumber(count: number, locale: AppLocale): string {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "ko-KR").format(count);
}

export function formatReadingCountLine(
  count: number,
  locale: AppLocale,
  messages: HomeMessages = getHomeMessages(locale),
): string {
  return messages.readingCountTemplate.replace("{count}", formatReadingCountNumber(count, locale));
}
