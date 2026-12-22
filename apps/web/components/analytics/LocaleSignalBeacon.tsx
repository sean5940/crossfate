"use client";

/**
 * 언어 신호를 분석 이벤트로 보내고 화면 안 언어 이동을 쿠키에 적는 비콘이다(ADR-0074 6절). 보이는 요소가 없다.
 * 지금은 이름과 타입만 있는 스텁이고 루트 레이아웃도 아직 그리지 않는다.
 */
import type { LocaleSignal, OperatorLocale } from "@/i18n/locale-route";

export function LocaleSignalBeacon(props: { open: readonly OperatorLocale[] }): null {
  void props;
  return null;
}

export interface ClientLocaleTransition {
  writeCookie: OperatorLocale | null;
  signal: Extract<LocaleSignal, { kind: "switch" }> | null;
}

/** 화면 안 이동에서 쓸 쿠키와 보낼 신호를 정한다. 첫 마디 언어가 같거나 새 언어가 닫혀 있으면 둘 다 null 이다. */
export function clientLocaleTransition(input: {
  prevPath: string;
  nextPath: string;
  cookieValue: string | null;
  open: readonly OperatorLocale[];
}): ClientLocaleTransition {
  void input;
  return { writeCookie: null, signal: null };
}

type LocaleSignalEvent =
  | { name: "locale_auto_route"; params: { locale: OperatorLocale; browser_lang: string } }
  | { name: "locale_switch"; params: { from: OperatorLocale; to: OperatorLocale } }
  | { name: "locale_pref_ignored"; params: { pref: OperatorLocale; served: OperatorLocale } };

/** 스텁이 매개변수 자리에 넣는 빈 값이다. 허용 값 밖이라 실수로 불려도 이벤트가 나가지 않는다. */
const EMPTY_LOCALE = "" as OperatorLocale;

/** 신호를 이벤트 이름과 매개변수로 옮긴다. 스텁은 이름만 맞고 매개변수는 비어 있다. */
export function signalToEvent(signal: LocaleSignal): LocaleSignalEvent {
  switch (signal.kind) {
    case "auto_route":
      return { name: "locale_auto_route", params: { locale: EMPTY_LOCALE, browser_lang: "" } };
    case "switch":
      return { name: "locale_switch", params: { from: EMPTY_LOCALE, to: EMPTY_LOCALE } };
    case "pref_ignored":
      return { name: "locale_pref_ignored", params: { pref: EMPTY_LOCALE, served: EMPTY_LOCALE } };
  }
}
