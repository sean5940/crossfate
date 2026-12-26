/**
 * 시작 표시 문구. 값은 epic-20261102 화면 명세 02·03 의 정본 문구를 쓴다.
 * 궁합은 결과를 거치지 않고 자기 초대 화면으로 가므로 안내와 단추 글을 그 길에 맞게 바꿨다(ADR-0135).
 * group 항목은 그룹 화면이 있는 언어(`FORTUNE_CALENDAR_LOCALES`)에만 있다.
 */
import type { AppLocale } from "@/i18n/config";
import { fortuneScreens } from "@/i18n/fortune-calendar-screens";
import { LOCALE_SCREENS } from "@/i18n/locale-screens";
import type { StartIntent } from "@/lib/start-intent";

export interface StartIntentMessages {
  birthTitle: string;
  birthLead: string;
}

interface StartMessagesOf {
  /** 결과 화면에서 그룹 만들기 자리를 감싸는 제목이 함께 있다. */
  group: StartIntentMessages & { slotHeading: string };
  /** 생년월일 폼의 글이 함께 있다. 단추를 누르면 `waitHint` 로 기다린 뒤 보낼 링크가 나오고 친구들은 닉네임을 본다. */
  match: StartIntentMessages & { submit: string; nicknameHint: string; waitHint: string };
}

export const START_INTENT_MESSAGES: Readonly<Record<AppLocale, Readonly<Partial<StartMessagesOf>>>> = {
  ko: {
    group: {
      birthTitle: "그룹 운세를 시작해요",
      birthLead: "먼저 내 생년월일을 넣어요. 결과가 나오면 그룹 만들기 자리로 바로 가요.",
      slotHeading: "여기서 그룹 운세를 시작해요",
    },
    match: {
      birthTitle: "궁합 보기를 시작해요",
      birthLead: "먼저 내 생년월일을 넣어요. 친구들에게 보낼 링크가 바로 나와요.",
      submit: "내 링크 만들기",
      nicknameHint: "친구들에게 이 이름으로 보여요",
      waitHint: "곧 링크가 나와요",
    },
  },
  en: {
    group: fortuneScreens("en")?.start,
    match: {
      birthTitle: "Start a compatibility reading",
      birthLead: "First, add your birth date. You'll get a link to send to your friends.",
      submit: "Get my link",
      nicknameHint: "Your friends will see this name",
      waitHint: "Your link is almost ready",
    },
  },
  ja: { group: fortuneScreens("ja")?.start, match: LOCALE_SCREENS.ja.startMatch },
  "zh-hant": { group: fortuneScreens("zh-hant")?.start, match: LOCALE_SCREENS["zh-hant"].startMatch },
  th: { group: fortuneScreens("th")?.start, match: LOCALE_SCREENS.th.startMatch },
  vi: { group: fortuneScreens("vi")?.start, match: LOCALE_SCREENS.vi.startMatch },
};

export function getStartIntentMessages<I extends StartIntent>(locale: AppLocale, intent: I): StartMessagesOf[I] {
  const found = START_INTENT_MESSAGES[locale][intent];
  if (found === undefined) {
    throw new Error(`시작 표시 문구가 없다: ${locale}/${intent}`);
  }
  return found;
}
