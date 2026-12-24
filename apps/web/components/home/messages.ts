/**
 * 첫 화면 주인공 조각과 진입 조각 셋의 문구다.
 */
import type { AppLocale } from "@/i18n/config";
import { LOCALE_SCREENS } from "@/i18n/locale-screens";
import { screenMessages } from "@/lib/i18n/stretch";

export type HomeCardId = "personal" | "group" | "match";

export interface HomeMessages {
  introTitle: string;
  introLead: string;
  cards: Readonly<Record<HomeCardId, { name: string; desc: string }>>;
}

export const HOME_MESSAGES_KO: HomeMessages = {
  introTitle: "생년월일로 보는 내 성격, 연애, 돈 이야기",
  introLead: "사주, 서양 점성술, 수비학, 태국 점성술을 한 번에 겹쳐 봐요",
  cards: {
    personal: { name: "개인 운세", desc: "성격부터 연애·일·돈까지 무료로 봐요" },
    group: { name: "그룹 운세", desc: "동료와 초대 링크 하나로 함께 봐요" },
    match: { name: "궁합", desc: "둘이서 봐요. 상대는 링크로 생년월일만 넣어요" },
  },
};

export const HOME_MESSAGES_EN: HomeMessages = {
  introTitle: "Four readings from one birth date",
  introLead: "Saju, Western astrology, Numerology and Thai astrology in one look",
  cards: {
    personal: { name: "Personal fortune", desc: "Your fortune from four readings, side by side" },
    group: { name: "Group fortune", desc: "Look together with coworkers from one invite link" },
    match: { name: "Compatibility", desc: "For two. Your partner only adds a birth date from your link" },
  },
};

const MESSAGES: Readonly<Record<AppLocale, HomeMessages>> = screenMessages({
  ko: HOME_MESSAGES_KO,
  en: HOME_MESSAGES_EN,
  ja: LOCALE_SCREENS.ja.home,
  "zh-hant": LOCALE_SCREENS["zh-hant"].home,
  th: LOCALE_SCREENS.th.home,
  vi: LOCALE_SCREENS.vi.home,
});

export function getHomeMessages(locale: AppLocale): HomeMessages {
  return MESSAGES[locale];
}
