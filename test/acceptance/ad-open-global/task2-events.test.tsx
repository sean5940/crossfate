// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 광고 열기 분석 이벤트 인수 테스트(TC-ad-open-global-009).
 * 동의한 브라우저에서 네 이벤트가 정한 때와 매개변수로 한 번씩 나가는지, 기록으로 다시 연 화면과 동의하지 않은 브라우저에서는 나가지 않는지 본다.
 *
 * 머리 단언은 `ANALYTICS_EVENT_PARAMS` 의 네 이벤트 칸이다. 그 칸은 TASK-2 가 채워서 스텁 위에서는 거기서 먼저 실패한다.
 * 이벤트를 안 보내는 쪽(부정 단언)을 믿을 수 있게 머리에서 동의한 대역이 직접 부른 `reward_ad_start` 1건을 잡는지 먼저 본다.
 * `RewardCard`·`RewardUnlockScreen` 은 드라이버 인자가 없어 `rewarded-ad` 모듈의 `gptRewardedAdDriver` 만 대체한다(테스트 계획 1절 「드라이버 넣기」).
 * 동의 전·거부 문맥은 대역 없이 실제 동의 제공자(`renderWithConsent`)로 돌리고 GA4 요청은 (ㄱ)(ㄴ)(ㄷ) 합으로 센다.
 */

import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ReactElement } from "react";

import { AdOpenedDetail } from "@/components/ad-unlock/AdOpenedDetail";
import { AD_UNLOCK_MESSAGES_EN, AD_UNLOCK_MESSAGES_KO } from "@/components/ad-unlock/messages";
import type { RewardedAdDriver } from "@/components/ad-unlock/rewarded-ad";
import { RewardCard } from "@/components/ad-unlock/RewardCard";
import { RewardUnlockScreen } from "@/components/ad-unlock/RewardUnlockScreen";
import { trackEvent } from "@/lib/analytics/client";
import { ANALYTICS_EVENT_PARAMS } from "@/lib/analytics/events";
import type { GtagCall } from "@/lib/analytics/__tests__/gtag-probe";
import { createMemoryAdUnlockStore } from "@/server/ad-unlock/memory-store";
import { fakeRewardedAdDriver, resetAdConsentForTest, seedAdConsentForTest } from "@/test-support/ad-unlock";

import { clearAllCookies, freshDocument, ga4Total, installRequestCounters, resetAnalyticsDoubles, viewEventCount } from "../../../integration_test/acceptance/epic-20261102/support/ga4-count";
import { epicKey } from "../../../integration_test/acceptance/epic-20261102/support/keys";
import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import { adKey, PII, REWARD_EVENT_PARAMS, REWARD_EVENTS, T0, TEST_UNIT_PATH } from "./support/constants";
import { installIntersectionObserver, pushSpy, reveal } from "./support/doubles";
import { fakeAdServer, type FakeAdServer } from "./support/fake-server";
import { advance, allByKey, flush, found, installGa4, one, press, React, renderWithConsent, resetAdWorld, useAdClock, userParams, type Ga4Double } from "./support/helpers";
import { seedSubject } from "./support/subjects";

const adDriver = vi.hoisted(() => ({ current: null as RewardedAdDriver | null }));

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/doubles")).navigationModule,
}));
vi.mock("@/components/ad-unlock/rewarded-ad", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  // ADR-0061 2.1: 드라이버는 prepare 로 광고를 준비하고 준비된 광고의 show 로 띄운다.
  gptRewardedAdDriver: {
    prepare: (input: { unitPath: string; customData: string }) => {
      if (adDriver.current === null) throw new Error("task2-events: 이 시험의 광고 드라이버 대역을 놓지 않았다");
      return adDriver.current.prepare(input);
    },
  },
}));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

beforeEach(() => {
  installResizeObserverStub();
});

/**
 * 광고 준비를 기대하는 단계의 광고 동의를 `'granted'` 로 심는다(ad-open-global-i2-redo 테스트 계획 5절).
 * ADR-0062 2.2 뒤에는 쿠키가 없는(null) 브라우저가 no_consent 로 멈춘다. 단언은 바꾸지 않는다.
 */
function grantAdConsent(): void {
  resetAdConsentForTest();
  seedAdConsentForTest("granted");
}

afterEach(() => {
  vi.unstubAllEnvs();
  adDriver.current = null;
  resetAdConsentForTest();
  resetAdWorld();
  resetAnalyticsDoubles();
  resetResizeObserverStub();
  freshDocument();
  clearAllCookies();
});

const TC = "TC-ad-open-global-009 동의한 브라우저에서 네 이벤트가 정한 때와 매개변수로 한 번씩 나가고 기록으로 다시 연 화면과 동의하지 않은 브라우저에서는 나가지 않는다";

type ParamTable = Readonly<Record<string, readonly string[] | undefined>>;
// 네 이벤트 칸은 TASK-2 가 더한다. 아직 없으면 undefined 로 읽혀 단언이 실패하게 느슨한 꼴로 읽는다.
const PARAMS = ANALYTICS_EVENT_PARAMS as unknown as ParamTable;
// 인수 경로는 tsconfig 밖이라 아직 없는 이벤트 이름도 이 꼴로 부른다.
const send = trackEvent as unknown as (name: string, params: Record<string, unknown>) => void;

const EXPIRES_AT = new Date("2026-12-31T03:00:00.000Z");

/** 머리: 네 이벤트 매개변수 이름과, 동의한 대역이 직접 부른 이벤트를 잡는지. `part` 는 실패 메시지를 TC 부분마다 다르게 한다. */
function expectHead(part: string): void {
  for (const name of REWARD_EVENTS) {
    expect(PARAMS[name], `TC-009 ${part} 머리: ANALYTICS_EVENT_PARAMS.${name}`).toEqual(REWARD_EVENT_PARAMS[name]);
  }
  const head = installGa4();
  send("reward_ad_start", { product: "luck-deep", surface: "detail", locale: "ko" });
  expect(head.eventsNamed("reward_ad_start"), `TC-009 ${part} 머리: 대역이 직접 부른 reward_ad_start 수`).toHaveLength(1);
  head.restore();
}

/** `root` 자신이나 그 안에서 관찰 중인 요소마다 `reveal` 을 보낸다. 감싼 요소가 어느 것이든 관찰자 대역이 받게 하려는 것이다. */
function revealWithin(observed: readonly Element[], root: Element, ratio: number): void {
  const targets = observed.filter((el) => el === root || root.contains(el));
  for (const el of new Set(targets)) reveal(el, ratio);
}

/** 이벤트 매개변수 키가 정한 목록과 같고 값에 개인정보·아이디·토큰이 나오지 않는지 본다. */
function expectCleanParams(ga4: Ga4Double, leaks: readonly string[], part: string): void {
  for (const name of REWARD_EVENTS) {
    for (const call of ga4.eventsNamed(name)) {
      const params = userParams(call);
      expect(Object.keys(params).sort(), `TC-009 ${part} ${name} 매개변수 이름`).toEqual([...REWARD_EVENT_PARAMS[name]].sort());
      const text = JSON.stringify(params);
      expect(leaks.filter((leak) => leak !== "" && text.includes(leak)), `TC-009 ${part} ${name} 값에 나온 개인정보·아이디`).toEqual([]);
    }
  }
}

function named(ga4: Ga4Double, name: string): GtagCall[] {
  return ga4.eventsNamed(name);
}

function cardElement(slot: { kind: "ad_offer"; unitPath: string } | { kind: "ad_unlocked"; expiresAt: Date }, subjectId: string): ReactElement {
  return React.createElement(RewardCard, {
    slot,
    product: "luck-deep",
    subjectId,
    locale: "ko",
    productName: "상세 풀이",
    intro: "올해 흐름을 더 길게 풀어 드려요.",
    includes: ["올해 달마다 볼 것"],
    messages: AD_UNLOCK_MESSAGES_KO,
    detailHref: `/result/${subjectId}/checkout`,
  });
}

/**
 * 광고로 연 상세다. ADR-0037 6절의 `AdOpenedDetailProps`·`AdOpenedDetailView` 에는 결과 ID 칸이 없는데
 * 안에 둔 `AdGrantTracker` 는 `takeFreshGrant(product, subjectId)` 로 열림 표시를 꺼낸다. 그래서 `subjectId` 를 함께 넘긴다.
 * 구현이 그 값을 다른 길로 받으면 이 칸은 쓰이지 않을 뿐이다.
 */
function openedElement(subjectId: string): ReactElement {
  const props = {
    view: { product: "luck-deep", title: "상세 풀이", expiresAt: EXPIRES_AT, sections: [{ title: "올해의 큰 줄기", body: "본문 문장이에요." }], paidItems: null },
    locale: "ko",
    messages: AD_UNLOCK_MESSAGES_KO,
    subjectId,
  };
  return React.createElement(AdOpenedDetail, props as unknown as Parameters<typeof AdOpenedDetail>[0]);
}

function screenElement(subjectId: string): ReactElement {
  return React.createElement(RewardUnlockScreen, {
    product: "match-deep",
    subjectId,
    locale: "en",
    unitPath: TEST_UNIT_PATH,
    productName: "Compatibility in depth",
    intro: null,
    preview: null,
    messages: AD_UNLOCK_MESSAGES_EN,
  });
}

/** 조건이 참이 될 때까지 비동기 갱신을 몇 바퀴 돌린다. 끝내 거짓이어도 던지지 않고 뒤의 단언이 실패를 낸다. */
async function waitUntil(condition: () => boolean, rounds = 40): Promise<void> {
  for (let i = 0; i < rounds; i += 1) {
    if (condition()) return;
    await flush(2);
  }
}

/** 결과 화면 카드에서 광고를 끝까지 보고 서버가 확인할 때까지 간다. 확인한 요청 ID 를 낸다. */
async function watchToGrant(container: HTMLElement, server: FakeAdServer, driver: ReturnType<typeof fakeRewardedAdDriver>, part: string): Promise<string> {
  // ADR-0061 2.1: 마운트 뒤 준비가 끝나야 watch_button 이 그려진다.
  await waitUntil(() => allByKey(container, adKey("01", "watch_button")).length > 0);
  await press(one(container, adKey("01", "watch_button"), `TC-009 ${part} 누르기 전 01.watch_button`));
  const requestId = found(driver.calls[0]?.customData, `TC-009 ${part} 광고의 요청 ID`);
  expect(await server.confirm(requestId, 1), `TC-009 ${part} 서버 확인 결과`).toBe("granted");
  await advance(1_000);
  return requestId;
}

describe("광고 열기 분석 이벤트", () => {
  it(`${TC} (1)(2)(3) 동의한 결과 화면 카드는 보임·누름에 한 번씩, 광고로 연 상세는 처음 한 번만, 기록으로 연 카드는 보내지 않는다`, async () => {
    expectHead("(1)(2)(3)");
    const ga4 = installGa4();
    const observer = installIntersectionObserver();
    useAdClock(T0);
    const R = seedSubject({ product: "luck-deep", locale: "ko" });
    const server = fakeAdServer({ store: createMemoryAdUnlockStore() });
    const driver = fakeRewardedAdDriver("closed_after_grant");
    adDriver.current = driver;
    grantAdConsent();

    // (1) 광고 열기 제안 카드
    const view = render(cardElement({ kind: "ad_offer", unitPath: TEST_UNIT_PATH }, R));
    // ADR-0061 2.6: 보임 이벤트는 준비가 끝난 묶음을 본다. 준비가 끝난 뒤에 보인다.
    await waitUntil(() => allByKey(view.container, adKey("01", "watch_button")).length > 0);
    const card = one(view.container, adKey("01", "reward_card"), "TC-009 (1) 01.reward_card");
    revealWithin(observer.observed, card, 0.4);
    await flush();
    expect(named(ga4, "reward_offer_view"), "TC-009 (1) 비율 0.4 뒤 reward_offer_view 수").toHaveLength(0);
    revealWithin(observer.observed, card, 0.6);
    await flush();
    expect(named(ga4, "reward_offer_view"), "TC-009 (1) 첫 0.6 뒤 reward_offer_view 수").toHaveLength(1);
    expect(userParams(named(ga4, "reward_offer_view")[0]), "TC-009 (1) reward_offer_view 매개변수").toEqual({ product: "luck-deep", surface: "result_card", locale: "ko" });
    revealWithin(observer.observed, card, 0.6);
    await flush();
    expect(named(ga4, "reward_offer_view"), "TC-009 (1) 둘째 0.6 뒤 reward_offer_view 수").toHaveLength(1);

    const requestId = await watchToGrant(view.container, server, driver, "(1)");
    expect(named(ga4, "reward_ad_start"), "TC-009 (1) 누른 뒤 reward_ad_start 수").toHaveLength(1);
    expect(userParams(named(ga4, "reward_ad_start")[0]), "TC-009 (1) reward_ad_start 매개변수").toEqual({ product: "luck-deep", surface: "result_card", locale: "ko" });
    expect(pushSpy, "TC-009 (1) 확인 뒤 push 호출").toHaveBeenCalledTimes(1);
    expect(named(ga4, "reward_ad_granted"), "TC-009 (1) 카드 단계의 reward_ad_granted 수").toHaveLength(0);
    cleanup();

    // (2) 같은 문서에서 광고로 연 상세를 그리고 새로고침한다.
    render(openedElement(R));
    await flush();
    expect(named(ga4, "reward_ad_granted"), "TC-009 (2) 첫 렌더 뒤 reward_ad_granted 수").toHaveLength(1);
    expect(userParams(named(ga4, "reward_ad_granted")[0]), "TC-009 (2) reward_ad_granted 매개변수").toEqual({ product: "luck-deep", locale: "ko" });
    cleanup();
    render(openedElement(R));
    await flush();
    expect(named(ga4, "reward_ad_granted"), "TC-009 (2) 다시 렌더한 뒤 reward_ad_granted 수").toHaveLength(1);
    cleanup();

    // (3) 기록으로 연 카드
    const unlocked = render(cardElement({ kind: "ad_unlocked", expiresAt: EXPIRES_AT }, R));
    await flush();
    const unlockedCard = one(unlocked.container, adKey("01", "reward_card"), "TC-009 (3) 01.reward_card");
    revealWithin(observer.observed, unlockedCard, 0.6);
    reveal(unlockedCard, 0.6);
    await flush();
    expect(named(ga4, "reward_offer_view"), "TC-009 (3) 기록으로 연 카드를 보인 뒤 reward_offer_view 누적 수").toHaveLength(1);

    expectCleanParams(ga4, [R, ...PII, server.token() ?? "", requestId], "(1)(2)(3)");
  });

  it(`${TC} (4) 영어 상세 화면이 마운트 뒤 광고를 얻지 못하면 reward_ad_unavailable 만 한 번 보내고 다시 시도해도 더 보내지 않는다`, async () => {
    expectHead("(4)");
    // 영어 요청을 서버 처리기가 받으려면 en 이 켜진 언어여야 한다. CI job 환경에는 넣지 않고 이 시험 안에서만 켠다(테스트 계획 4절 「환경 값」).
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    const ga4 = installGa4();
    const observer = installIntersectionObserver();
    const M = seedSubject({ product: "match-deep", locale: "en" });
    const server = fakeAdServer({ store: createMemoryAdUnlockStore() });
    const driver = fakeRewardedAdDriver("no_fill");
    adDriver.current = driver;
    grantAdConsent();

    const view = render(screenElement(M));
    // ADR-0061 2.1·2.6: 누르지 않아도 마운트 뒤 준비 결과로 대체 안내가 보이고 보임 이벤트는 대체 안내에서 나가지 않는다.
    await waitUntil(() => allByKey(view.container, adKey("02", "unavailable_message")).length > 0);
    const block = one(view.container, adKey("02", "reward_block"), "TC-009 (4) 02.reward_block");
    revealWithin(observer.observed, block, 0.6);
    await waitUntil(() => named(ga4, "reward_ad_unavailable").length > 0);
    expect(named(ga4, "reward_offer_view"), "TC-009 (4) 대체 안내를 보인 뒤 reward_offer_view 수").toHaveLength(0);
    expect(named(ga4, "reward_ad_start"), "TC-009 (4) 대체 안내 뒤 reward_ad_start 수").toHaveLength(0);
    expect(named(ga4, "reward_ad_unavailable"), "TC-009 (4) 광고 없음 뒤 reward_ad_unavailable 수").toHaveLength(1);
    expect(userParams(named(ga4, "reward_ad_unavailable")[0]), "TC-009 (4) reward_ad_unavailable 매개변수").toEqual({ product: "match-deep", locale: "en", reason: "no_fill" });

    await press(one(view.container, adKey("02", "retry_button"), "TC-009 (4) 광고 없음 뒤 02.retry_button"));
    await waitUntil(() => driver.calls.length >= 2);
    expect(driver.calls, "TC-009 (4) 다시 시도 뒤 광고 준비 수").toHaveLength(2);
    expect(named(ga4, "reward_ad_start"), "TC-009 (4) 다시 시도 뒤 reward_ad_start 누적 수").toHaveLength(0);
    expect(named(ga4, "reward_ad_unavailable"), "TC-009 (4) 다시 시도 뒤 reward_ad_unavailable 누적 수").toHaveLength(1);

    const requestIds = driver.calls.map((call) => call.customData);
    expectCleanParams(ga4, [M, ...PII, server.token() ?? "", ...requestIds], "(4)");
  });

  for (const context of ["denied", "first-visit"] as const) {
    const label = context === "denied" ? "동의를 거부한 문맥" : "저장된 선택이 없는 첫 방문에서 배너로 거부한 문맥";

    it(`${TC} (5) ${label}에서는 카드·상세·영어 상세를 돌려도 GA4 요청이 0이고 광고를 보면 그대로 열린다`, async () => {
      expectHead(`(5) ${context}`);
      freshDocument();
      clearAllCookies();
      grantAdConsent();
      installRequestCounters();
      const observer = installIntersectionObserver();
      useAdClock(T0);
      const R = seedSubject({ product: "luck-deep", locale: "ko" });
      const M = seedSubject({ product: "match-deep", locale: "en" });
      const server = fakeAdServer({ store: createMemoryAdUnlockStore() });
      let rejectSeen = false;

      async function mount(element: ReactElement, locale: "ko" | "en"): Promise<HTMLElement> {
        const view = renderWithConsent(element, { locale, initialConsent: context === "denied" ? "denied" : null });
        await flush();
        if (context === "first-visit") {
          const reject = allByKey(document, epicKey("05.reject_button"));
          if (!rejectSeen) expect(reject, `TC-009 (5) ${context} 첫 렌더의 거부 단추 수`).toHaveLength(1);
          rejectSeen = true;
          if (reject[0] !== undefined) {
            act(() => {
              fireEvent.click(reject[0] as Element);
            });
            await flush();
          }
        }
        return view.container;
      }

      // (1) 카드
      const driver = fakeRewardedAdDriver("closed_after_grant");
      adDriver.current = driver;
      let container = await mount(cardElement({ kind: "ad_offer", unitPath: TEST_UNIT_PATH }, R), "ko");
      const card = one(container, adKey("01", "reward_card"), `TC-009 (5) ${context} (1) 01.reward_card`);
      revealWithin(observer.observed, card, 0.6);
      await flush();
      await watchToGrant(container, server, driver, `(5) ${context} (1)`);
      expect(pushSpy, `TC-009 (5) ${context} (1) 확인 뒤 push 호출`).toHaveBeenCalledTimes(1);
      cleanup();

      // (2) 광고로 연 상세
      await mount(openedElement(R), "ko");
      cleanup();

      // (4) 영어 상세 화면
      adDriver.current = fakeRewardedAdDriver("no_fill");
      container = await mount(screenElement(M), "en");
      const block = one(container, adKey("02", "reward_block"), `TC-009 (5) ${context} (4) 02.reward_block`);
      revealWithin(observer.observed, block, 0.6);
      // ADR-0061 2.1: 광고가 없으면 마운트 뒤 바로 대체 안내라 누를 watch_button 이 없다.
      await waitUntil(() => allByKey(container, adKey("02", "retry_button")).length > 0);
      await press(one(container, adKey("02", "retry_button"), `TC-009 (5) ${context} (4) 광고 없음 뒤 02.retry_button`));

      expect(ga4Total(), `TC-009 (5) ${context} GA4 요청 합`).toBe(0);
      for (const name of REWARD_EVENTS) {
        expect(viewEventCount(name), `TC-009 (5) ${context} dataLayer 의 ${name} 항목 수`).toBe(0);
      }
    });
  }
});
