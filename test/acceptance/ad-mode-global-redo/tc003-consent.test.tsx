// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 광고 동의 거절 인수 테스트(TC-ad-mode-global-redo-003).
 * 광고 동의를 거절한 브라우저에는 광고 요청 없이 동의 바꾸기 안내가 보이는지 본다.
 * 동의를 광고로 바꾸면 페이지를 새로 열지 않고 광고 보고 열기가 보이는지도 본다.
 *
 * 머리 단언은 이 TC 가 쓰는 메시지 칸·Key 함수·까닭 속성·쿠키 이름이다(TASK-0a 가 채운 값).
 * 동의 배너가 열렸는지는 window 의 `analytics-consent-open` 이벤트를 세는 듣개로 본다(ADR-0061 2.3, ADR-0024).
 */

import { act } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AD_UNLOCK_MESSAGES_EN, AD_UNLOCK_MESSAGES_KO } from "@/components/ad-unlock/messages";
import { AD_UNAVAILABLE_REASON_ATTR, uxKeyAd, uxKeyRedo } from "@/components/ad-unlock/ux-key";
import { AD_CONSENT_COOKIE } from "@/lib/analytics/ad-consent";
import { setAdConsent } from "@/lib/analytics/ad-consent-client";
import { fakeRewardedAdDriver } from "@/test-support/ad-unlock";

import { GPT_SRC } from "../ad-open-global/support/constants";
import { pushSpy, refreshSpy } from "../ad-open-global/support/doubles";
import { one, press, textOf } from "../ad-open-global/support/helpers";
import { AD_CONSENT_NAME, CHANGE_EN, CHANGE_KO, CONSENT_OPEN_EVENT, NOCONSENT_EN, NOCONSENT_KO, REASON_ATTR, TEXT, WATCH_EN, WATCH_KO, aKey, rKey } from "./support/constants";
import { count, expectButton, gptScripts, panel, resetRedoWorld, waitForKey, type Locale } from "./support/panel";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../ad-open-global/support/doubles")).navigationModule,
}));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

const listeners: Array<() => void> = [];

afterEach(() => {
  for (const off of listeners.splice(0)) off();
  resetRedoWorld();
});

/** window 의 동의 배너 열기 이벤트 수를 센다. */
function countConsentOpens(): { count(): number } {
  let seen = 0;
  const listener = (): void => {
    seen += 1;
  };
  window.addEventListener(CONSENT_OPEN_EVENT, listener);
  listeners.push(() => window.removeEventListener(CONSENT_OPEN_EVENT, listener));
  return { count: () => seen };
}

/** 동의 거절 안내 단계의 공통 관측이다. */
function expectNoConsent(container: HTMLElement, locale: Locale, label: string): void {
  const text = TEXT[locale];
  const notice = one(container, aKey("02", "unavailable_message"), `${label} 02.unavailable_message`);
  expect(textOf(notice), `${label} 동의 거절 안내 글`).toBe(text.noconsent);
  expect(notice.getAttribute(REASON_ATTR), `${label} 까닭 표지`).toBe("no_consent");
  const change = one(container, rKey("02", "consent_change"), `${label} 02.consent_change`);
  expectButton(change, `${label} 02.consent_change`);
  expect(textOf(change), `${label} 동의 바꾸기 글`).toBe(text.change);
  expect(count(container, aKey("02", "retry_button")), `${label} 02.retry_button 수`).toBe(0);
  expect(count(container, aKey("02", "watch_button")), `${label} 02.watch_button 수`).toBe(0);
  expect(count(container, aKey("02", "detail_body")), `${label} 02.detail_body 수`).toBe(0);
}

describe("광고 동의 거절", () => {
  const TC = "TC-ad-mode-global-redo-003 광고 동의를 거절한 브라우저에는 광고 요청 없이 동의 바꾸기 안내가 보이고 동의를 광고로 바꾸면 새로 열지 않고 광고 보고 열기가 보인다";

  it(TC, async () => {
    expect(AD_UNLOCK_MESSAGES_KO.unavailableNoConsent, "TC-003 머리: NOCONSENT_KO").toBe(NOCONSENT_KO);
    expect(AD_UNLOCK_MESSAGES_EN.unavailableNoConsent, "TC-003 머리: NOCONSENT_EN").toBe(NOCONSENT_EN);
    expect(AD_UNLOCK_MESSAGES_KO.changeConsent, "TC-003 머리: CHANGE_KO").toBe(CHANGE_KO);
    expect(AD_UNLOCK_MESSAGES_EN.changeConsent, "TC-003 머리: CHANGE_EN").toBe(CHANGE_EN);
    expect(AD_UNLOCK_MESSAGES_KO.watchButton, "TC-003 머리: WATCH_KO").toBe(WATCH_KO);
    expect(AD_UNLOCK_MESSAGES_EN.watchButton, "TC-003 머리: WATCH_EN").toBe(WATCH_EN);
    expect(AD_CONSENT_COOKIE, "TC-003 머리: 광고 동의 쿠키 이름").toBe(AD_CONSENT_NAME);
    expect(AD_UNAVAILABLE_REASON_ATTR, "TC-003 머리: 까닭 속성 이름").toBe(REASON_ATTR);
    for (const element of ["unavailable_message", "retry_button", "watch_button", "detail_body"] as const) {
      expect(uxKeyAd("02", element), `TC-003 머리: uxKeyAd(02, ${element})`).toBe(aKey("02", element));
    }
    expect(uxKeyRedo("02", "consent_change"), "TC-003 머리: uxKeyRedo(02, consent_change)").toBe(rKey("02", "consent_change"));

    for (const locale of ["ko", "en"] as const) {
      // (가) 기본 드라이버, 동의 거절.
      {
        const label = `TC-003 (가) ${locale}`;
        const view = panel("02", { locale, consent: "denied" });
        await waitForKey(view.container, aKey("02", "unavailable_message"), `${label} 안내`);
        expectNoConsent(view.container, locale, label);
        expect(gptScripts(GPT_SRC), `${label} GPT script 요소 수`).toBe(0);
        expect(view.server.posts(), `${label} 요청 API 수`).toBe(0);
        resetRedoWorld();
      }

      // (나) 가짜 드라이버, 동의 거절 뒤 동의 바꾸기와 광고 동의.
      {
        const label = `TC-003 (나) ${locale}`;
        const opens = countConsentOpens();
        const driver = fakeRewardedAdDriver("closed_after_grant");
        const view = panel("02", { locale, consent: "denied", driver });
        await waitForKey(view.container, aKey("02", "unavailable_message"), `${label} 안내`);
        const root = view.container.firstElementChild;
        expectNoConsent(view.container, locale, label);
        expect(driver.calls, `${label} 안내 단계 광고 요청 수`).toHaveLength(0);
        expect(view.server.posts(), `${label} 안내 단계 요청 API 수`).toBe(0);

        await press(one(view.container, rKey("02", "consent_change"), `${label} 02.consent_change`));
        expect(opens.count(), `${label} 동의 바꾸기 뒤 동의 배너 열기 이벤트 수`).toBe(1);

        act(() => {
          setAdConsent("granted");
        });
        const watch = await waitForKey(view.container, aKey("02", "watch_button"), `${label} 광고 동의 뒤 02.watch_button`);
        expect(textOf(watch), `${label} 광고 버튼 글`).toBe(TEXT[locale].watch);
        expect(count(view.container, aKey("02", "unavailable_message")), `${label} 광고 동의 뒤 02.unavailable_message 수`).toBe(0);
        expect(count(view.container, rKey("02", "consent_change")), `${label} 광고 동의 뒤 02.consent_change 수`).toBe(0);
        expect(driver.calls, `${label} 광고 동의 뒤 광고 요청 수`).toHaveLength(1);
        expect(view.server.posts(), `${label} 광고 동의 뒤 요청 API 수`).toBe(1);
        expect(pushSpy, `${label} push 호출`).toHaveBeenCalledTimes(0);
        expect(refreshSpy, `${label} refresh 호출`).toHaveBeenCalledTimes(0);
        expect(view.container.firstElementChild, `${label} 패널이 처음 렌더한 같은 DOM 노드다`).toBe(root);
        for (const off of listeners.splice(0)) off();
        resetRedoWorld();
      }
    }
  });
});
