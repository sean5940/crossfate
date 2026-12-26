"use client";

/**
 * 언어 신호를 분석 이벤트로 보내고 화면 안 언어 이동을 쿠키에 적는 비콘이다(ADR-0074 6절). 보이는 요소가 없다.
 * 루트 레이아웃이 `ConsentProvider` 안에 한 번 그린다.
 */
import { usePathname } from "next/navigation";
import { useEffect } from "react";

import {
  LOCALE_SIGNAL_HASH_KEY,
  LOCALE_SIGNAL_META_NAME,
  englishStandIn,
  localeOfPath,
  localePrefCookieString,
  parseLocalePref,
  parseLocaleSignal,
  type LocaleSignal,
  type OperatorLocale,
} from "@/i18n/locale-route";
import { trackEvent } from "@/lib/analytics/client";

/**
 * 마지막으로 본 경로다. 언어가 바뀌면 루트 레이아웃이 다시 마운트되므로 컴포넌트 밖에 둔다.
 * 문서로 새로 연 페이지에서는 비어 있어 첫 마운트를 알아본다.
 */
let lastPath: string | null = null;

export function LocaleSignalBeacon(props: { open: readonly OperatorLocale[] }): null {
  const { open } = props;
  const pathname = usePathname();

  useEffect(() => {
    const prevPath = lastPath;
    lastPath = pathname;
    if (prevPath === null) {
      // 문서 이동의 쿠키는 Worker 가 이미 썼다. 응답에 실린 신호만 보낸다.
      for (const signal of takePageSignals()) sendSignal(signal);
      return;
    }
    const { writeCookie, signal } = clientLocaleTransition({
      prevPath,
      nextPath: pathname,
      cookieValue: parseLocalePref(document.cookie, open),
      open,
    });
    if (writeCookie !== null) document.cookie = localePrefCookieString(writeCookie, location.protocol === "https:");
    if (signal !== null) sendSignal(signal);
  }, [pathname, open]);

  return null;
}

/** 주소 조각과 meta 에 실린 신호를 읽고 지운다. 값이 틀렸어도 지운다. */
function takePageSignals(): LocaleSignal[] {
  const signals: (LocaleSignal | null)[] = [];
  const { hash } = location;
  if (hash.slice(1).split("=")[0] === LOCALE_SIGNAL_HASH_KEY) {
    signals.push(parseLocaleSignal({ hash }));
    history.replaceState(history.state, "", `${location.pathname}${location.search}`);
  }
  for (const meta of document.querySelectorAll<HTMLMetaElement>(`meta[name="${LOCALE_SIGNAL_META_NAME}"]`)) {
    signals.push(parseLocaleSignal({ meta: meta.content }));
    meta.remove();
  }
  return signals.filter((signal) => signal !== null);
}

export interface ClientLocaleTransition {
  writeCookie: OperatorLocale | null;
  signal: Extract<LocaleSignal, { kind: "switch" }> | null;
}

/** 화면 안 이동에서 쓸 쿠키와 보낼 신호를 정한다. 첫 마디 언어가 같거나 새 언어가 닫혀 있거나 고른 언어에 없는 화면을 영어로 대신 보면 둘 다 null 이다. */
export function clientLocaleTransition(input: {
  prevPath: string;
  nextPath: string;
  cookieValue: string | null;
  open: readonly OperatorLocale[];
}): ClientLocaleTransition {
  const to = localeOfPath(input.nextPath);
  if (to === null || !input.open.includes(to) || to === localeOfPath(input.prevPath)) {
    return { writeCookie: null, signal: null };
  }
  const from = input.open.find((locale) => locale === input.cookieValue);
  if (from !== undefined && englishStandIn(input.nextPath, from)) return { writeCookie: null, signal: null };
  return { writeCookie: to, signal: from !== undefined && from !== to ? { kind: "switch", from, to } : null };
}

type LocaleSignalEvent =
  | { name: "locale_auto_route"; params: { locale: OperatorLocale; browser_lang: string } }
  | { name: "locale_switch"; params: { from: OperatorLocale; to: OperatorLocale } }
  | { name: "locale_pref_ignored"; params: { pref: OperatorLocale; served: OperatorLocale } };

/** 신호를 이벤트 이름과 매개변수로 옮긴다. */
export function signalToEvent(signal: LocaleSignal): LocaleSignalEvent {
  switch (signal.kind) {
    case "auto_route":
      return { name: "locale_auto_route", params: { locale: signal.locale, browser_lang: signal.browserLang } };
    case "switch":
      return { name: "locale_switch", params: { from: signal.from, to: signal.to } };
    case "pref_ignored":
      return { name: "locale_pref_ignored", params: { pref: signal.pref, served: signal.served } };
  }
}

function sendSignal(signal: LocaleSignal): void {
  const event = signalToEvent(signal);
  trackEvent(event.name, event.params);
}
