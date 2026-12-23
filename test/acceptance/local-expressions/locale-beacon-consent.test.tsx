// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 분석 동의 상태에 따라 언어 이벤트가 나가거나 버려지는지 보는 인수 테스트다. TC-local-expressions-014 를 본다.
 *
 * 0건 단언은 이벤트 길이 끊겨 있어도 통과한다. `env:` 시험 셋이 비콘 자리에 직접 보낸 이벤트로 그 길이 열려 있음을 본다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { closePages, localeEvents, openPage, signalMetaCount } from "./support/beacon-page";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  usePathname: () => window.location.pathname,
}));

vi.setConfig({ testTimeout: 60_000 });

afterEach(closePages);

const SWITCH_EN_KO = { name: "locale_switch", params: { from: "en", to: "ko" } };
const nothing = () => null;
/** 화면을 연 뒤에 불러야 그 화면과 같은 전송 모듈을 받는다. */
async function sendSwitch(): Promise<void> {
  const { trackEvent } = await import("@/lib/analytics/client");
  trackEvent("locale_switch", { from: "en", to: "ko" });
}

describe("env: 이벤트가 나가는 길", () => {
  it("env: 동의한 화면에서 보낸 이벤트는 바로 한 건으로 잡힌다", async () => {
    const page = await openPage({ url: "/ko", consent: "granted" }, nothing);
    await sendSwitch();
    expect(localeEvents(page)).toEqual([SWITCH_EN_KO]);
  });

  it("env: 거절한 화면의 이벤트는 버려지고 동의로 바꾼 뒤의 이벤트만 잡힌다", async () => {
    const page = await openPage({ url: "/ko", consent: "denied" }, nothing);
    await sendSwitch();
    page.probe.grantConsent();
    await page.redraw();
    expect(localeEvents(page)).toEqual([]);
    await sendSwitch();
    expect(localeEvents(page)).toEqual([SWITCH_EN_KO]);
  });

  it("env: 고르기 전 화면의 이벤트는 배너에서 허용을 누르면 한 건으로 잡힌다", async () => {
    const page = await openPage({ url: "/ko", consent: null, withBanner: true }, nothing);
    await sendSwitch();
    expect(page.gtagCalls()).toBe(0);
    await page.acceptOnBanner();
    expect(localeEvents(page)).toEqual([SWITCH_EN_KO]);
  });
});

describe("TC-local-expressions-014 동의 상태와 언어 이벤트", () => {
  for (const [label, url, meta] of [
    ["자동 판정 조각", "/en#cf-lr=en.ja", undefined],
    ["바꿈 meta", "/ko/santong", "switch.en.ko"],
  ] as const) {
    it(`TC-local-expressions-014 거절한 화면의 ${label} 신호는 지워지고 나중에 동의해도 보내지 않는다`, async () => {
      const page = await openPage({ url, consent: "denied", meta });
      expect(window.location.hash, "그린 뒤 조각").not.toContain("cf-lr");
      expect(signalMetaCount(), "그린 뒤 신호 meta 수").toBe(0);
      expect(page.gtagCalls(), "동의 전 gtag 부름").toBe(0);
      page.probe.grantConsent();
      await page.redraw();
      expect(page.gtagCalls(), "동의로 바꾼 뒤 gtag 부름").toBe(0);
    });
  }

  for (const [label, url, meta, event] of [
    ["무시 meta", "/santong", "ignored.en.ko", { name: "locale_pref_ignored", params: { pref: "en", served: "ko" } }],
    ["자동 판정 조각", "/en#cf-lr=en.ja", undefined, { name: "locale_auto_route", params: { locale: "en", browser_lang: "ja" } }],
  ] as const) {
    it(`TC-local-expressions-014 고르기 전 화면의 ${label} 신호는 배너에서 허용을 누를 때 한 건만 나간다`, async () => {
      const page = await openPage({ url, consent: null, meta, withBanner: true });
      expect(window.location.hash, "그린 뒤 조각").not.toContain("cf-lr");
      expect(signalMetaCount(), "그린 뒤 신호 meta 수").toBe(0);
      expect(page.gtagCalls(), "허용 전 gtag 부름").toBe(0);
      await page.acceptOnBanner();
      expect(localeEvents(page), "허용한 뒤의 언어 이벤트").toEqual([event]);
      await page.redraw();
      expect(localeEvents(page), "다시 그린 뒤의 언어 이벤트").toEqual([event]);
    });
  }

  it("TC-local-expressions-014 동의했어도 신호가 있는 화면만 이벤트를 내고 신호가 없는 화면은 0건이다", async () => {
    const signalled = await openPage({ url: "/ko", consent: "granted", meta: "switch.en.ko" });
    expect(localeEvents(signalled), "신호가 있는 화면").toEqual([SWITCH_EN_KO]);
    closePages();

    const plain = await openPage({ url: "/ko", consent: "granted" });
    await plain.redraw();
    expect(localeEvents(plain), "신호가 없는 화면").toEqual([]);
    expect(window.location.hash, "그린 뒤 조각").toBe("");
    expect(signalMetaCount(), "그린 뒤 신호 meta 수").toBe(0);
  });
});
