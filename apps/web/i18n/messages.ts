import type { Locale } from "@crossfate/narrate";

import { screenMessages } from "@/lib/i18n/stretch";

import arCompares from "./ar/compares.json";
import arFaq from "./ar/faq.json";
import arSystems from "./ar/systems.json";
import arUi from "./ar/ui.json";
import enCompares from "./en/compares.json";
import enFaq from "./en/faq.json";
import enSystems from "./en/systems.json";
import enUi from "./en/ui.json";
import idCompares from "./id/compares.json";
import idFaq from "./id/faq.json";
import idSystems from "./id/systems.json";
import idUi from "./id/ui.json";
import jaCompares from "./ja/compares.json";
import jaFaq from "./ja/faq.json";
import jaSystems from "./ja/systems.json";
import jaUi from "./ja/ui.json";
import koCompares from "./ko/compares.json";
import koFaq from "./ko/faq.json";
import koSystems from "./ko/systems.json";
import koUi from "./ko/ui.json";
import thCompares from "./th/compares.json";
import thFaq from "./th/faq.json";
import thSystems from "./th/systems.json";
import thUi from "./th/ui.json";
import viCompares from "./vi/compares.json";
import viFaq from "./vi/faq.json";
import viSystems from "./vi/systems.json";
import viUi from "./vi/ui.json";
import zhHansCompares from "./zh-hans/compares.json";
import zhHansFaq from "./zh-hans/faq.json";
import zhHansSystems from "./zh-hans/systems.json";
import zhHansUi from "./zh-hans/ui.json";
import zhHantCompares from "./zh-hant/compares.json";
import zhHantFaq from "./zh-hant/faq.json";
import zhHantSystems from "./zh-hant/systems.json";
import zhHantUi from "./zh-hant/ui.json";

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
};

export type Messages = typeof KO;
export type UiMessages = Messages["ui"];

/** 클라이언트 컴포넌트가 쓰는 문구만 골라 보낸다. 페이지마다 실려 가므로 작게 둔다. */
export type ClientMessages = Pick<
  UiMessages,
  "birthForm" | "loading" | "share" | "inviteLink" | "paywall" | "art" | "notFound" | "errorScreen"
>;

export function pickClientMessages(ui: UiMessages): ClientMessages {
  return {
    birthForm: ui.birthForm,
    loading: ui.loading,
    share: ui.share,
    inviteLink: ui.inviteLink,
    paywall: ui.paywall,
    art: ui.art,
    notFound: ui.notFound,
    errorScreen: ui.errorScreen,
  };
}

// 다른 언어는 한국어 기준본의 모양을 따라야 한다. 빠진 키가 있으면 여기서 타입 오류가 난다.
const MESSAGES: Partial<Record<Locale, Messages>> = {
  ko: KO,
  en: { ui: enUi, faq: enFaq, systems: enSystems, compares: enCompares },
  ja: { ui: jaUi, faq: jaFaq, systems: jaSystems, compares: jaCompares },
  "zh-hant": { ui: zhHantUi, faq: zhHantFaq, systems: zhHantSystems, compares: zhHantCompares },
  "zh-hans": { ui: zhHansUi, faq: zhHansFaq, systems: zhHansSystems, compares: zhHansCompares },
  th: { ui: thUi, faq: thFaq, systems: thSystems, compares: thCompares },
  vi: { ui: viUi, faq: viFaq, systems: viSystems, compares: viCompares },
  id: { ui: idUi, faq: idFaq, systems: idSystems, compares: idCompares },
  ar: { ui: arUi, faq: arFaq, systems: arSystems, compares: arCompares },
};

/**
 * 번역이 아직 없는 언어는 한국어로 물러선다. 켜지 않은 언어는 여기까지 오지 않는다.
 * 말 길이 시험 판에서는 화면 문구(`ui`)만 길어진다. 해설·문답·체계 글은 색인 본문이라 그대로 둔다.
 */
export function getMessages(locale: Locale): Messages {
  const messages = MESSAGES[locale] ?? KO;
  const ui = screenMessages(messages.ui);
  return ui === messages.ui ? messages : { ...messages, ui };
}
