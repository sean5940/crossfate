// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 광고 모드 제안 인수 테스트(TC-ad-open-global-002).
 * 광고 모드의 구매·기록 없는 결과·궁합·결제 화면 주소에 광고 열기 제안과 보상 고지만 있고 결제 요소가 없는지,
 * 누르기 전에는 광고 스크립트·요청이 0건이고 누른 뒤 1건인지 본다.
 *
 * 머리 단언은 `adModeEnv('ad')`·`AD_UNIT_PATH_PATTERN` 과 ko 고정 문구다(TASK-0a 가 채운 값). 컴포넌트·이벤트 값은 견주지 않는다.
 * 화면 렌더는 `adUnlockScreenElement` 가 낸 요소를 HTML 로 만든 뒤 새 문서로 읽는다. 결과·궁합은 `seedSubject` 가 `@/lib/db` 대역에 넣는다.
 * 이 파일은 `rewarded-ad` 모듈을 대체하지 않는다. (2) 는 실제 GPT 드라이버가 스크립트 요소를 다는 데까지 보고 `error` 이벤트로 끝낸다.
 */

import { act, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AD_UNLOCK_MESSAGES_KO } from "@/components/ad-unlock/messages";
import { RewardUnlockPanel } from "@/components/ad-unlock/RewardUnlockPanel";
import { RewardUnlockScreen } from "@/components/ad-unlock/RewardUnlockScreen";
import { createMemoryAdUnlockStore } from "@/server/ad-unlock/memory-store";
import { AD_REWARDED_UNIT_PATH_ENV, AD_UNIT_PATH_PATTERN, MONETIZATION_MODE_ENV } from "@/server/ad-unlock/mode";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct } from "@/server/purchases/purchase-store";
import { adModeEnv, adUnlockScreenElement, fakeRewardedAdDriver, resetAdConsentForTest, seedAdConsentForTest } from "@/test-support/ad-unlock";

import { AD_REQUESTS_PATH, adKey, GPT_SRC, GUIDE_CARD_KEYS, HEX32, NOTICE_KO, PAY_BUTTON_KEY, PAY_TERMS, PRICE_RE_GLOBAL, T0, WATCH_KO } from "./support/constants";
import { fakeAdServer } from "./support/fake-server";
import { allByKey, bodyText, flush, one, parseHtml, press, React, renderToHtmlStream, resetAdWorld, settle, textOf } from "./support/helpers";
import { seedSubject } from "./support/subjects";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/doubles")).navigationModule,
}));
vi.mock("@/node_modules/next/font/google/index.js", async () => (await import("../omikuji-draw/support/render")).nextFontGoogleModule);
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}), unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/global-launch/support/render")).nextServerConnection,
}));
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/subjects")).libDbAdModule,
}));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

afterEach(() => {
  resetAdConsentForTest();
  seedAdConsentForTest(null);
  resetAdWorld();
});

/** ADR-0062 2.2 뒤 광고 동의 null 은 no_consent 다. 마운트 뒤 광고 준비를 기대하는 (2)·(3) 은 'granted' 를 심는다(ad-open-global-i2-redo 테스트 계획 5절). */
function grantAdConsent(): void {
  resetAdConsentForTest();
  seedAdConsentForTest("granted");
}

/** 조건이 참이 될 때까지 비동기 갱신을 몇 바퀴 돌린다. 고정 시간으로 기다리지 않고 끝내 거짓이어도 던지지 않는다. */
async function waitUntil(condition: () => boolean, rounds = 40): Promise<void> {
  for (let i = 0; i < rounds; i += 1) {
    if (condition()) return;
    await flush(2);
  }
}

/** 다음 에픽(ad-mode-global-redo)의 준비 중 안내 Key 다. 새 모듈을 import 하지 않고 Key 문자열로 본다. */
const PREPARING_KEY = (screen: "01" | "02"): string => `ux.ad_mode_global_redo.${screen}.preparing_message`;

const TC = "TC-ad-open-global-002 광고 모드의 구매·기록 없는 결과에는 광고 열기 제안과 보상 고지만 있고 결제 요소가 없으며 누르기 전 광고 요청 0건, 누른 뒤 1건이다";

/** 머리: 광고 모드 환경 값과 보상 고지·광고 버튼 고정 문구. 광고 단위 경로를 낸다. */
function expectHead(): string {
  const env = adModeEnv("ad");
  expect(env[MONETIZATION_MODE_ENV], "머리: adModeEnv('ad') 의 모드 값").toBe("ad");
  const unitPath = env[AD_REWARDED_UNIT_PATH_ENV] ?? "";
  expect(AD_UNIT_PATH_PATTERN.test(unitPath), `머리: adModeEnv('ad') 의 광고 단위 경로 ${unitPath} 가 단위 경로 꼴인지`).toBe(true);
  expect(AD_UNLOCK_MESSAGES_KO.rewardNotice, "머리: 보상 고지 문구").toBe(NOTICE_KO);
  expect(AD_UNLOCK_MESSAGES_KO.watchButton, "머리: 광고 버튼 문구").toBe(WATCH_KO);
  return unitPath;
}

interface ScreenCase {
  label: string;
  screen: "result" | "match" | "detail";
  product: PremiumProduct;
  subjectId: string;
}

/** 화면 하나를 그 모드로 렌더해 새 문서로 읽는다. 렌더가 던지면 assertion 으로 멈춘다. */
async function renderScreen(item: ScreenCase, mode: "pay" | "ad"): Promise<{ html: string; doc: Document }> {
  const rendered = await settle(async () =>
    renderToHtmlStream(
      await adUnlockScreenElement({
        screen: item.screen,
        product: item.product,
        subjectId: item.subjectId,
        locale: "ko",
        country: "KR",
        mode,
        now: new Date(T0),
        stores: { adUnlock: createMemoryAdUnlockStore(), purchases: createMemoryPurchaseStore([]) },
      }),
    ),
  );
  expect(rendered.ok, `TC-002 (1) ${item.label} ${mode} 렌더가 던지지 않는지 ${rendered.ok ? "" : String(rendered.error)}`).toBe(true);
  const html = rendered.ok ? rendered.value : "";
  return { html, doc: parseHtml(html) };
}

function priceMatches(text: string): number {
  return text.match(PRICE_RE_GLOBAL)?.length ?? 0;
}

/** 결제 낱말 수다. 영어 낱말만 대소문자를 가리지 않는다. */
function payTermsIn(text: string): string[] {
  return PAY_TERMS.filter((term) => (/[가-힣]/.test(term) ? text.includes(term) : text.toLowerCase().includes(term.toLowerCase())));
}

describe("광고 모드의 광고 열기 제안", () => {
  it(`${TC} (1) 결과·궁합·두 결제 화면 주소에 광고 열기 제안과 보상 고지만 있고 결제 요소와 광고 스크립트가 없다`, async () => {
    expectHead();
    const R = seedSubject({ product: "luck-deep", locale: "ko" });
    const M = seedSubject({ product: "match-deep", locale: "ko" });
    const cases: ScreenCase[] = [
      { label: "결과 화면", screen: "result", product: "luck-deep", subjectId: R },
      { label: "궁합 화면", screen: "match", product: "match-deep", subjectId: M },
      { label: "luck-deep 결제 화면 주소", screen: "detail", product: "luck-deep", subjectId: R },
      { label: "match-deep 결제 화면 주소", screen: "detail", product: "match-deep", subjectId: M },
    ];

    // 거짓 통과 막기: 결제 모드로 그린 같은 화면에는 가격 꼴 글이 있다.
    for (const item of cases) {
      const { doc } = await renderScreen(item, "pay");
      expect(priceMatches(bodyText(doc)), `TC-002 (1) ${item.label} 결제 모드 본문 글의 가격 꼴 수`).toBeGreaterThanOrEqual(1);
    }

    for (const item of cases) {
      const { html, doc } = await renderScreen(item, "ad");
      const label = `TC-002 (1) ${item.label} 광고 모드`;
      if (item.screen === "detail") {
        const block = one(doc, adKey("02", "reward_block"), `${label} 02.reward_block`);
        expect(textOf(one(block, adKey("02", "reward_notice"), `${label} 02.reward_notice`)), `${label} 보상 고지 글`).toBe(NOTICE_KO);
        // ADR-0061 2.2: 서버가 그린 첫 화면은 준비 중(preparing)이라 광고 버튼 대신 준비 중 안내가 있다. WATCH_KO 문구는 머리 단언이 지킨다.
        expect(allByKey(block, PREPARING_KEY("02")), `${label} ${PREPARING_KEY("02")} 개수`).toHaveLength(1);
        expect(allByKey(doc, adKey("02", "watch_button")), `${label} 02.watch_button`).toHaveLength(0);
        expect(allByKey(doc, adKey("02", "detail_body")), `${label} 02.detail_body`).toHaveLength(0);
      } else {
        const card = one(doc, adKey("01", "reward_card"), `${label} 01.reward_card`);
        expect(textOf(one(card, adKey("01", "reward_notice"), `${label} 01.reward_notice`)), `${label} 보상 고지 글`).toBe(NOTICE_KO);
        // ADR-0061 2.2: 01.watch_button 은 준비가 끝난 뒤에만 있다. 서버 렌더에는 준비 중 안내 1개다.
        expect(allByKey(card, PREPARING_KEY("01")), `${label} ${PREPARING_KEY("01")} 개수`).toHaveLength(1);
        expect(allByKey(doc, adKey("01", "watch_button")), `${label} 01.watch_button`).toHaveLength(0);
      }
      for (const key of GUIDE_CARD_KEYS) expect(allByKey(doc, key), `${label} 결제 안내 카드 ${key}`).toHaveLength(0);
      expect(allByKey(doc, PAY_BUTTON_KEY), `${label} 결제 버튼 Key`).toHaveLength(0);
      expect(html.split(GPT_SRC).length - 1, `${label} 광고 스크립트 주소 수`).toBe(0);
      expect(priceMatches(bodyText(doc)), `${label} 본문 글의 가격 꼴 수`).toBe(0);
      expect(payTermsIn(bodyText(doc)), `${label} 본문 글의 결제 낱말`).toEqual([]);
    }
  });

  it(`${TC} (2) 광고 열기 묶음이 마운트되면 광고 스크립트 1개와 요청 1건으로 광고를 미리 준비한다`, async () => {
    const unitPath = expectHead();
    const R = seedSubject({ product: "luck-deep", locale: "ko" });
    const server = fakeAdServer({ store: createMemoryAdUnlockStore() });
    grantAdConsent();
    const { container } = render(
      React.createElement(RewardUnlockScreen, {
        product: "luck-deep",
        subjectId: R,
        locale: "ko",
        unitPath,
        productName: "상세 풀이",
        intro: "올해 흐름을 더 길게 풀어 드려요.",
        preview: null,
        messages: AD_UNLOCK_MESSAGES_KO,
      }),
    );
    const scripts = () => document.querySelectorAll(`script[src="${GPT_SRC}"]`).length;
    const posts = () => server.requests.filter((r) => r.method === "POST" && r.path === AD_REQUESTS_PATH).length;
    // ADR-0061 2.1: 누르기 전에 마운트 뒤 준비가 시작된다. 실제 GPT 드라이버는 jsdom 에서 스크립트를 받지 못해 준비가 끝나지 않는다.
    await waitUntil(() => scripts() > 0 && posts() > 0);

    expect(scripts(), "TC-002 (2) 마운트 뒤 광고 스크립트 수").toBe(1);
    expect(posts(), "TC-002 (2) 마운트 뒤 요청 발급 수").toBe(1);
    expect(allByKey(container, adKey("02", "watch_button")), "TC-002 (2) 준비가 끝나기 전 02.watch_button").toHaveLength(0);
    act(() => {
      document.querySelector(`script[src="${GPT_SRC}"]`)?.dispatchEvent(new Event("error"));
    });
    await flush();
  });

  it(`${TC} (3) 결과 화면 카드는 마운트 뒤 요청 ID 를 실은 광고 준비를 한 번 하고 광고 버튼을 눌러도 준비를 더 하지 않고 한 번 띄운다`, async () => {
    const unitPath = expectHead();
    const R = seedSubject({ product: "luck-deep", locale: "ko" });
    fakeAdServer({ store: createMemoryAdUnlockStore() });
    const driver = fakeRewardedAdDriver("closed_early");
    grantAdConsent();
    const { container } = render(
      React.createElement(RewardUnlockPanel, {
        screen: "01",
        product: "luck-deep",
        subjectId: R,
        locale: "ko",
        unitPath,
        messages: AD_UNLOCK_MESSAGES_KO,
        detailHref: `/result/${R}/checkout`,
        driver,
      }),
    );
    await waitUntil(() => driver.calls.length > 0 && allByKey(container, adKey("01", "watch_button")).length > 0);

    expect(driver.calls, "TC-002 (3) 준비가 끝난 뒤 광고 준비 수").toHaveLength(1);
    expect(driver.calls[0]?.customData ?? "", "TC-002 (3) 드라이버에 실은 요청 ID").toMatch(HEX32);
    expect(driver.shows, "TC-002 (3) 누르기 전 광고 띄움 수").toBe(0);
    await press(one(container, adKey("01", "watch_button"), "TC-002 (3) 준비 뒤 01.watch_button"));

    expect(driver.calls, "TC-002 (3) 누른 뒤 광고 준비 수").toHaveLength(1);
    expect(driver.shows, "TC-002 (3) 누른 뒤 광고 띄움 수").toBe(1);
  });
});
