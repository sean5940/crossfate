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
