/**
 * 시작 표시 문구. 값은 epic-20261102 화면 명세 02·03 의 정본 문구를 그대로 쓴다.
 * group 항목은 그룹 화면이 있는 언어(`FORTUNE_CALENDAR_LOCALES`)에만 있다.
 */
import type { AppLocale } from "@/i18n/config";
import { fortuneScreens } from "@/i18n/fortune-calendar-screens";
import { LOCALE_SCREENS } from "@/i18n/locale-screens";
import type { StartIntent } from "@/lib/start-intent";

export interface StartIntentMessages {
  birthTitle: string;
  birthLead: string;
  slotHeading: string;
}

export const START_INTENT_MESSAGES: Readonly<
  Record<AppLocale, Readonly<Partial<Record<StartIntent, StartIntentMessages>>>>
> = {
  ko: {
    group: {
      birthTitle: "그룹 운세를 시작해요",
      birthLead: "먼저 내 생년월일을 넣어요. 결과가 나오면 그룹 만들기 자리로 바로 가요.",
      slotHeading: "여기서 그룹 운세를 시작해요",
    },
    match: {
      birthTitle: "궁합 보기를 시작해요",
      birthLead: "먼저 내 생년월일을 넣어요. 결과가 나오면 궁합 초대 자리로 바로 가요.",
      slotHeading: "여기서 궁합 보기를 시작해요",
    },
  },
  en: {
    group: fortuneScreens("en")?.start,
    match: {
      birthTitle: "Start a compatibility reading",
      birthLead: "First, add your birth date. Your result opens right at the invite step.",
      slotHeading: "Start your compatibility reading here",
    },
  },
  ja: { group: fortuneScreens("ja")?.start, match: LOCALE_SCREENS.ja.startMatch },
  "zh-hant": { group: fortuneScreens("zh-hant")?.start, match: LOCALE_SCREENS["zh-hant"].startMatch },
  th: { group: fortuneScreens("th")?.start, match: LOCALE_SCREENS.th.startMatch },
  vi: { group: fortuneScreens("vi")?.start, match: LOCALE_SCREENS.vi.startMatch },
};

export function getStartIntentMessages(
  locale: AppLocale,
  intent: StartIntent,
): StartIntentMessages {
  const found = START_INTENT_MESSAGES[locale][intent];
  if (found === undefined) {
    throw new Error(`시작 표시 문구가 없다: ${locale}/${intent}`);
  }
  return found;
}
