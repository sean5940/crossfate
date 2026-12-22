// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 비콘이 서버가 실은 신호를 분석 이벤트 한 건으로 바꾸는지 보는 인수 테스트다. TC-local-expressions-009·010·011 을 본다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { closePages, localeEvents, openPage, signalMetaCount } from "./support/beacon-page";
import { RULE_ROWS, RULE_ROW_COUNT } from "./support/rule-table";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  usePathname: () => window.location.pathname,
}));

vi.setConfig({ testTimeout: 60_000 });

afterEach(closePages);

describe("TC-local-expressions-009 자동 판정 신호", () => {
  it("TC-local-expressions-009 /en#cf-lr=en.ja 를 열면 locale_auto_route 가 한 건 나가고 조각이 지워지며 다시 그려도 늘지 않는다", async () => {
    const page = await openPage({ url: "/en#cf-lr=en.ja", consent: "granted" });
    await page.redraw();
    expect(localeEvents(page), "나간 언어 이벤트").toEqual([
      { name: "locale_auto_route", params: { locale: "en", browser_lang: "ja" } },
    ]);
    expect(window.location.hash, "그린 뒤 조각").not.toContain("cf-lr");
    expect(window.location.pathname, "그린 뒤 경로").toBe("/en");
  });

  it("TC-local-expressions-009 규칙 표 열네 행의 신호마다 표와 같은 매개변수로 한 건씩 나간다", async () => {
    expect(RULE_ROWS, "규칙 표 행 수").toHaveLength(RULE_ROW_COUNT);
    for (const { id, locale, browserLang, enabledLocales } of RULE_ROWS) {
      const page = await openPage({
        url: `/${locale}#cf-lr=${locale}.${browserLang}`,
        consent: "granted",
        openLocales: enabledLocales.split(",") as ("ko" | "en" | "ja")[],
      });
      await page.redraw();
      expect(localeEvents(page), `${id} 에서 나간 언어 이벤트`).toEqual([
        { name: "locale_auto_route", params: { locale, browser_lang: browserLang } },
      ]);
      expect(window.location.hash, `${id} 그린 뒤 조각`).not.toContain("cf-lr");
      closePages();
    }
  });
});

describe("TC-local-expressions-010 바꿈 신호", () => {
  it("TC-local-expressions-010 meta switch.en.ko 가 locale_switch 한 건이 되고 meta 가 지워지며 다른 언어 이벤트는 없다", async () => {
    const page = await openPage({ url: "/ko/omikuji", consent: "granted", meta: "switch.en.ko" });
    await page.redraw();
    expect(localeEvents(page), "나간 언어 이벤트").toEqual([{ name: "locale_switch", params: { from: "en", to: "ko" } }]);
    expect(signalMetaCount(), "그린 뒤 신호 meta 수").toBe(0);
  });
});

describe("TC-local-expressions-011 무시 신호", () => {
  it("TC-local-expressions-011 meta ignored.en.ko 가 locale_pref_ignored 한 건이 되고 meta 가 지워지며 다른 언어 이벤트는 없다", async () => {
    const page = await openPage({ url: "/omikuji", consent: "granted", meta: "ignored.en.ko" });
    await page.redraw();
    expect(localeEvents(page), "나간 언어 이벤트").toEqual([{ name: "locale_pref_ignored", params: { pref: "en", served: "ko" } }]);
    expect(signalMetaCount(), "그린 뒤 신호 meta 수").toBe(0);
  });
});
