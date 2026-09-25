import type { Locale } from "@crossfate/narrate";

import koCompares from "./ko/compares.json";
import koFaq from "./ko/faq.json";
import koLegal from "./ko/legal.json";
import koSystems from "./ko/systems.json";
import koUi from "./ko/ui.json";

/**
 * 언어별 화면 문구.
 *
 * 문구는 언어마다 i18n/<언어>/*.json 에 둔다. 코드에는 틀만 두고 문장을 두지
 * 않는다. 번역가는 JSON 만 보고 옮기면 된다. 한국어 기준본이 곧 타입이라서
 * 다른 언어 파일에 빠진 키가 있으면 타입 검사에서 걸린다.
 */
const KO = {
  ui: koUi,
  faq: koFaq,
  systems: koSystems,
  compares: koCompares,
  legal: koLegal,
};

export type Messages = typeof KO;
export type UiMessages = Messages["ui"];

/** 클라이언트 컴포넌트가 쓰는 문구만 골라 보낸다. 페이지마다 실려 가므로 작게 둔다. */
export type ClientMessages = Pick<
  UiMessages,
  "birthForm" | "loading" | "share" | "inviteLink" | "paywall" | "art"
>;

export function pickClientMessages(ui: UiMessages): ClientMessages {
  return {
    birthForm: ui.birthForm,
    loading: ui.loading,
    share: ui.share,
    inviteLink: ui.inviteLink,
    paywall: ui.paywall,
    art: ui.art,
  };
}

const MESSAGES: Partial<Record<Locale, Messages>> = { ko: KO };

/** 번역이 아직 없는 언어는 한국어로 물러선다. 켜지 않은 언어는 여기까지 오지 않는다. */
export function getMessages(locale: Locale): Messages {
  return MESSAGES[locale] ?? KO;
}
