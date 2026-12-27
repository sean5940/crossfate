import { describe, expect, it, vi } from "vitest";

import type { OperatorLocale } from "../../../i18n/locale-route";
import { sanitizeEventParams } from "../../../lib/analytics/events";
import { clientLocaleTransition, signalToEvent } from "../LocaleSignalBeacon";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

const open: readonly OperatorLocale[] = ["ko", "en"];
const NOTHING = { writeCookie: null, signal: null };

describe("clientLocaleTransition", () => {
  it("clientLocaleTransition writes cookie and signals switch only when the open locale segment changes", () => {
    const move = (prevPath: string, nextPath: string, cookieValue: string | null) =>
      clientLocaleTransition({ prevPath, nextPath, cookieValue, open });

    expect(move("/en", "/ko/santong", "en")).toEqual({
      writeCookie: "ko",
      signal: { kind: "switch", from: "en", to: "ko" },
    });
    expect(move("/en", "/en/guides", "ko")).toEqual(NOTHING);
    expect(move("/ko", "/ja/santong", "ko")).toEqual(NOTHING);
    expect(move("/ko", "/santong", "ko")).toEqual(NOTHING);
    // 이전 값이 없거나 닫힌 언어거나 이미 새 언어면 쓰기만 하고 바꿈으로 세지 않는다.
    for (const cookieValue of [null, "ja", "ko"]) {
      expect(move("/en", "/ko", cookieValue), String(cookieValue)).toEqual({ writeCookie: "ko", signal: null });
    }
  });

  it("고른 언어에 없는 화면을 영어로 대신 보면 고른 언어를 바꾸지 않는다", () => {
    const move = (prevPath: string, nextPath: string, cookieValue: string) =>
      clientLocaleTransition({ prevPath, nextPath, cookieValue, open: ["ko", "en", "ja", "zh-hant", "th"] });

    for (const locale of ["ja", "zh-hant", "th"]) {
      expect(move(`/${locale}/birth`, "/en/legal/privacy", locale), locale).toEqual(NOTHING);
      // 자기 언어에도 있는 화면을 영어로 옮기면 언어 고르기로 영어를 고른 것이다.
      for (const path of ["", "/newyear"]) {
        expect(move(`/${locale}${path}`, `/en${path}`, locale), locale).toEqual({ writeCookie: "en", signal: { kind: "switch", from: locale, to: "en" } });
      }
    }
    expect(move("/ko/lunar", "/en/lunar", "ko")).toEqual({ writeCookie: "en", signal: { kind: "switch", from: "ko", to: "en" } });
  });
});

describe("signalToEvent", () => {
  it("신호 셋을 이벤트 이름과 매개변수로 옮긴다", () => {
    expect(signalToEvent({ kind: "auto_route", locale: "en", browserLang: "ja" })).toEqual({
      name: "locale_auto_route",
      params: { locale: "en", browser_lang: "ja" },
    });
    expect(signalToEvent({ kind: "switch", from: "en", to: "ko" })).toEqual({
      name: "locale_switch",
      params: { from: "en", to: "ko" },
    });
    expect(signalToEvent({ kind: "pref_ignored", pref: "en", served: "ko" })).toEqual({
      name: "locale_pref_ignored",
      params: { pref: "en", served: "ko" },
    });
  });

  it("browser_lang 은 영문 소문자 2~3자나 und 만 보낸다", () => {
    for (const lang of ["ja", "fil", "und"]) {
      expect(sanitizeEventParams("locale_auto_route", { locale: "en", browser_lang: lang }), lang).toEqual({
        locale: "en",
        browser_lang: lang,
      });
    }
    for (const lang of ["", "JA", "abcd", "ja-JP", "010-1234"]) {
      expect(sanitizeEventParams("locale_auto_route", { locale: "en", browser_lang: lang }), lang).toBeNull();
    }
  });
});
