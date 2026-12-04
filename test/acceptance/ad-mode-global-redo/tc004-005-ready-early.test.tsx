// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 준비된 광고와 중간 닫힘 인수 테스트(TC-ad-mode-global-redo-004·005).
 * 004 는 준비 중 표시 뒤 같은 카드 안에 끝까지 보기 고지가 광고 버튼보다 먼저 보이는지 본다.
 * 005 는 보상 전에 닫은 광고가 열리지 않고 중간 이탈 안내와 다시 보기가 보이는지, 확인 실패 안내와 섞이지 않는지 본다.
 *
 * 004 는 「같은 카드 안」 을 보려고 카드(`RewardCard`)·상세 묶음(`RewardUnlockScreen`)째 렌더한다.
 * 두 감싸개는 드라이버 인자가 없어서 이 파일은 `rewarded-ad` 모듈의 `gptRewardedAdDriver` 를 대역으로 바꾼다(앞 에픽 TC-009 와 같은 방식).
 * 대역은 시험이 놓은 드라이버가 있으면 그것에, 없으면 원래 드라이버에 넘긴다. 005 는 패널에 드라이버를 직접 넘긴다.
 */

import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AD_UNLOCK_MESSAGES_KO, getAdUnlockMessages } from "@/components/ad-unlock/messages";
import type { RewardedAdDriver } from "@/components/ad-unlock/rewarded-ad";
import { RewardCard } from "@/components/ad-unlock/RewardCard";
import { RewardUnlockScreen } from "@/components/ad-unlock/RewardUnlockScreen";
import { AD_GRANT_CONFIRM_TIMEOUT_MS, FRESH_GRANT_KEY } from "@/components/ad-unlock/unlock-client";
import { uxKeyAd, uxKeyRedo } from "@/components/ad-unlock/ux-key";
import { createMemoryAdUnlockStore } from "@/server/ad-unlock/memory-store";
import { fakeRewardedAdDriver, seedAdConsentForTest } from "@/test-support/ad-unlock";

import { pushSpy, refreshSpy } from "../ad-open-global/support/doubles";
import { fakeAdServer } from "../ad-open-global/support/fake-server";
import { advance, one, press, React, textOf, useAdClock } from "../ad-open-global/support/helpers";
import { seedSubject } from "../ad-open-global/support/subjects";
import {
  EARLY_KO,
  END_EN,
  END_KO,
  FAIL_CONFIRM_KO,
  PREPARING_EN,
  PREPARING_KO,
  REWATCH_KO,
  TEXT,
  WATCH_EN,
  WATCH_KO,
  aKey,
  rKey,
  type Screen,
} from "./support/constants";
import { count, detailHrefOf, expectButton, panel, resetRedoWorld, unitPathOf, waitForKey, waitUntil, type Locale } from "./support/panel";

const adDriver = vi.hoisted(() => ({ current: null as RewardedAdDriver | null }));

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../ad-open-global/support/doubles")).navigationModule,
}));
vi.mock("@/components/ad-unlock/rewarded-ad", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/components/ad-unlock/rewarded-ad")>();
  return {
    ...original,
    gptRewardedAdDriver: {
      prepare: (input: { unitPath: string; customData: string }) => (adDriver.current ?? original.gptRewardedAdDriver).prepare(input),
    },
  };
});

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

afterEach(() => {
  adDriver.current = null;
  resetRedoWorld();
});

/** `prepare` 가 시험이 풀 때까지 끝나지 않는 `fakeRewardedAdDriver('closed_after_grant')` 감싸개다. */
function blockedDriver(): { driver: RewardedAdDriver; inner: ReturnType<typeof fakeRewardedAdDriver>; release(): void } {
  const inner = fakeRewardedAdDriver("closed_after_grant");
  let open: () => void = () => undefined;
  const gate = new Promise<void>((resolve) => {
    open = resolve;
  });
  const driver: RewardedAdDriver = {
    prepare: async (input) => {
      const prepared = inner.prepare(input);
      await gate;
      return prepared;
    },
  };
  return { driver, inner, release: () => open() };
}

/**
 * 카드(01)나 상세 묶음(02)째 렌더한다. 광고 요청 API 는 메모리 저장소 위 가짜 서버가 받는다.
 * 요청 발급이 성공해야 드라이버 준비로 넘어가므로(TC-002 (다)) 가짜 서버를 빼면 준비 완료 단언이 어떤 구현에서도 실패한다.
 */
function renderSurface(screen: Screen, locale: Locale): HTMLElement {
  if (locale === "en") vi.stubEnv("ENABLED_LOCALES", "ko,en");
  // ADR-0062 2.2 뒤 광고 동의 null 은 no_consent 다. 광고 준비를 기대하므로 'granted' 를 심는다(ad-open-global-i2-redo 테스트 계획 5절).
  seedAdConsentForTest("granted");
  fakeAdServer({ store: createMemoryAdUnlockStore() });
  const subjectId = seedSubject({ product: "luck-deep", locale });
  const messages = getAdUnlockMessages(locale);
  const element =
    screen === "01"
      ? React.createElement(RewardCard, {
          slot: { kind: "ad_offer", unitPath: unitPathOf() },
          product: "luck-deep",
          subjectId,
          locale,
          productName: "상세 풀이",
          intro: "올해 달마다 볼 것을 더 길게 풀어 드려요.",
          includes: ["올해 달마다 볼 것"],
          messages,
          detailHref: detailHrefOf(locale, "luck-deep", subjectId),
        })
      : React.createElement(RewardUnlockScreen, {
          product: "luck-deep",
          subjectId,
          locale,
          unitPath: unitPathOf(),
          productName: "상세 풀이",
          intro: null,
          preview: null,
          messages,
        });
  return render(element).container;
}

describe("준비된 광고의 끝까지 보기 고지", () => {
  const TC = "TC-ad-mode-global-redo-004 광고가 준비되면 같은 카드 안에 끝까지 보기 고지가 광고 보고 열기 버튼보다 먼저 보인다";

  it(TC, async () => {
    expect(AD_UNLOCK_MESSAGES_KO.endNotice, "TC-004 머리: END_KO").toBe(END_KO);
    expect(getAdUnlockMessages("en").endNotice, "TC-004 머리: END_EN").toBe(END_EN);
    expect(AD_UNLOCK_MESSAGES_KO.watchButton, "TC-004 머리: WATCH_KO").toBe(WATCH_KO);
    expect(getAdUnlockMessages("en").watchButton, "TC-004 머리: WATCH_EN").toBe(WATCH_EN);
    expect(AD_UNLOCK_MESSAGES_KO.preparing, "TC-004 머리: PREPARING_KO").toBe(PREPARING_KO);
    expect(getAdUnlockMessages("en").preparing, "TC-004 머리: PREPARING_EN").toBe(PREPARING_EN);
    for (const screen of ["01", "02"] as const) {
      for (const element of ["watch_button", "reward_notice"] as const) {
        expect(uxKeyAd(screen, element), `TC-004 머리: uxKeyAd(${screen}, ${element})`).toBe(aKey(screen, element));
      }
      for (const element of ["end_notice", "preparing_message"] as const) {
        expect(uxKeyRedo(screen, element), `TC-004 머리: uxKeyRedo(${screen}, ${element})`).toBe(rKey(screen, element));
      }
    }
    expect(uxKeyAd("01", "reward_card"), "TC-004 머리: uxKeyAd(01, reward_card)").toBe(aKey("01", "reward_card"));
    expect(uxKeyAd("02", "reward_block"), "TC-004 머리: uxKeyAd(02, reward_block)").toBe(aKey("02", "reward_block"));

    for (const screen of ["01", "02"] as const) {
      for (const locale of ["ko", "en"] as const) {
        const label = `TC-004 ${screen} ${locale}`;
        const text = TEXT[locale];
        const blocked = blockedDriver();
        adDriver.current = blocked.driver;
        const container = renderSurface(screen, locale);

        const preparing = await waitForKey(container, rKey(screen, "preparing_message"), `${label} 준비 중 preparing_message`);
        expect(textOf(preparing), `${label} 준비 중 글`).toBe(text.preparing);
        expect(preparing.getAttribute("role"), `${label} 준비 중 role`).toBe("status");
        expect(preparing.closest('[aria-busy="true"]'), `${label} aria-busy 를 단 조상`).not.toBeNull();
        expect(count(container, aKey(screen, "watch_button")), `${label} 준비 중 watch_button 수`).toBe(0);
        expect(count(container, rKey(screen, "end_notice")), `${label} 준비 중 end_notice 수`).toBe(0);

        blocked.release();
        await waitUntil(() => count(container, rKey(screen, "preparing_message")) === 0 && count(container, aKey(screen, "watch_button")) > 0);
        const card = one(container, screen === "01" ? aKey("01", "reward_card") : aKey("02", "reward_block"), `${label} 카드`);
        const end = one(card, rKey(screen, "end_notice"), `${label} 준비 뒤 카드 안 end_notice`);
        expect(textOf(end), `${label} 끝까지 보기 고지 글`).toBe(text.end);
        const watch = one(card, aKey(screen, "watch_button"), `${label} 준비 뒤 카드 안 watch_button`);
        expect(textOf(watch), `${label} 광고 버튼 글`).toBe(text.watch);
        expect(Boolean(end.compareDocumentPosition(watch) & Node.DOCUMENT_POSITION_FOLLOWING), `${label} 고지가 버튼보다 문서 순서에서 앞이다`).toBe(true);
        expect(count(card, aKey(screen, "reward_notice")), `${label} 카드 안 reward_notice 수`).toBe(1);
        expect(count(container, rKey(screen, "preparing_message")), `${label} 준비 뒤 preparing_message 수`).toBe(0);
        resetRedoWorld();
        adDriver.current = null;
      }
    }
  });
});

describe("보상 전에 닫은 광고", () => {
  const TC = "TC-ad-mode-global-redo-005 보상 전에 광고를 닫으면 열리지 않고 중간 이탈 안내와 다시 보기가 보이며 열기 기록과 서버 보상 건수가 그대로이고 확인 실패 안내와 섞이지 않는다";

  function storageText(): string {
    const entries: Array<[string, string]> = [];
    for (let i = 0; i < window.sessionStorage.length; i += 1) {
      const key = window.sessionStorage.key(i);
      if (key !== null) entries.push([key, window.sessionStorage.getItem(key) ?? ""]);
    }
    return JSON.stringify(entries.sort());
  }

  it(TC, async () => {
    expect(AD_UNLOCK_MESSAGES_KO.earlyClose, "TC-005 머리: EARLY_KO").toBe(EARLY_KO);
    expect(AD_UNLOCK_MESSAGES_KO.rewatch, "TC-005 머리: REWATCH_KO").toBe(REWATCH_KO);
    expect(AD_UNLOCK_MESSAGES_KO.failNotConfirmed, "TC-005 머리: FAIL_CONFIRM_KO").toBe(FAIL_CONFIRM_KO);
    expect(AD_GRANT_CONFIRM_TIMEOUT_MS, "TC-005 머리: 확인 대기 한도").toBe(20_000);
    expect(EARLY_KO, "TC-005 머리: EARLY_KO 와 FAIL_CONFIRM_KO 는 다른 문구다").not.toBe(FAIL_CONFIRM_KO);
    for (const element of ["watch_button", "fail_message", "retry_button", "detail_body"] as const) {
      expect(uxKeyAd("02", element), `TC-005 머리: uxKeyAd(02, ${element})`).toBe(aKey("02", element));
    }
    for (const element of ["early_close_message", "rewatch_button"] as const) {
      expect(uxKeyRedo("02", element), `TC-005 머리: uxKeyRedo(02, ${element})`).toBe(rKey("02", element));
    }

    // (가) 보상 전 닫힘 두 번.
    {
      const label = "TC-005 (가)";
      const driver = fakeRewardedAdDriver(["closed_early", "closed_early"]);
      const view = panel("02", { locale: "ko", driver });
      const watch = await waitForKey(view.container, aKey("02", "watch_button"), `${label} 준비 뒤 02.watch_button`);
      const snapshot = async () =>
        JSON.stringify({ unlocks: await view.store.listUnlockRows(), counts: await view.store.listRewardCounts(), storage: storageText(), cookie: document.cookie });
      const before = await snapshot();
      expect(driver.calls, `${label} 누르기 전 광고 요청 수`).toHaveLength(1);

      await press(watch);
      const early = await waitForKey(view.container, rKey("02", "early_close_message"), `${label} 닫은 뒤 02.early_close_message`);
      expect(textOf(early), `${label} 중간 이탈 안내 글`).toBe(EARLY_KO);
      expect(early.getAttribute("role"), `${label} 중간 이탈 안내 role`).toBe("alert");
      const rewatch = one(view.container, rKey("02", "rewatch_button"), `${label} 닫은 뒤 02.rewatch_button`);
      expectButton(rewatch, `${label} 02.rewatch_button`);
      expect(textOf(rewatch), `${label} 다시 보기 글`).toBe(REWATCH_KO);
      for (const element of ["fail_message", "retry_button", "watch_button", "detail_body"] as const) {
        expect(count(view.container, aKey("02", element)), `${label} 닫은 뒤 02.${element} 수`).toBe(0);
      }
      expect(await snapshot(), `${label} 열기 행·건수 행·sessionStorage·쿠키가 누르기 전과 같다`).toBe(before);
      expect(window.sessionStorage.getItem(FRESH_GRANT_KEY), `${label} 열림 표시`).toBeNull();
      expect(refreshSpy, `${label} refresh 호출`).toHaveBeenCalledTimes(0);
      expect(pushSpy, `${label} push 호출`).toHaveBeenCalledTimes(0);

      await press(rewatch);
      await waitUntil(() => driver.shows >= 2 && count(view.container, rKey("02", "early_close_message")) === 1);
      expect(driver.calls, `${label} 다시 보기 뒤 광고 요청 수`).toHaveLength(2);
      expect(driver.shows, `${label} 광고 띄움 수`).toBe(2);
      expect(count(view.container, rKey("02", "early_close_message")), `${label} 다시 보기 뒤 중간 이탈 안내 수`).toBe(1);
      resetRedoWorld();
    }

    // (나) 끝까지 봤지만 서버 확인이 없다.
    {
      const label = "TC-005 (나)";
      useAdClock();
      const driver = fakeRewardedAdDriver("closed_after_grant");
      const view = panel("02", { locale: "ko", driver });
      const watch = await waitForKey(view.container, aKey("02", "watch_button"), `${label} 준비 뒤 02.watch_button`);
      await press(watch);
      await advance(21_000);
      const fail = one(view.container, aKey("02", "fail_message"), `${label} 21초 뒤 02.fail_message`);
      expect(textOf(fail), `${label} 확인 실패 글`).toBe(FAIL_CONFIRM_KO);
      expect(count(view.container, rKey("02", "early_close_message")), `${label} 02.early_close_message 수`).toBe(0);
      expect(count(view.container, rKey("02", "rewatch_button")), `${label} 02.rewatch_button 수`).toBe(0);
    }
  });
});
