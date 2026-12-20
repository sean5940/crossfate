// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 광고 대체 안내와 중간 닫힘의 분석 이벤트 인수 테스트(TC-ad-mode-global-redo-006·007).
 * 006 은 대체 안내를 보인 페이지 보기마다 `reward_ad_unavailable` 을 까닭과 함께 한 번만 보내고 `reward_offer_view` 는 보내지 않는지 본다.
 * 007 은 중간에 닫은 광고가 `reward_ad_start` 만 보내고 다시 보기로 끝까지 보고 확인되면 시작과 확정이 한 번씩 더 나가는지 본다.
 *
 * 머리 단언은 TC 마다 그 TC 가 쓰는 이벤트 매개변수 표다(TASK-0a 가 채운 값).
 * 페이지 보기 하나는 새 문서에 패널 하나를 렌더한 것이라 페이지 보기마다 GA4 대역과 관찰자 대역을 새로 놓는다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AdOpenedDetail } from "@/components/ad-unlock/AdOpenedDetail";
import { AD_UNLOCK_MESSAGES_EN } from "@/components/ad-unlock/messages";
import { FRESH_GRANT_KEY } from "@/components/ad-unlock/unlock-client";
import { uxKeyAd, uxKeyRedo } from "@/components/ad-unlock/ux-key";
import { trackEvent } from "@/lib/analytics/client";
import { ANALYTICS_EVENT_PARAM_VALUES, ANALYTICS_EVENT_PARAMS } from "@/lib/analytics/events";
import type { PremiumProduct } from "@/server/purchases/purchase-store";
import { fakeRewardedAdDriver } from "@/test-support/ad-unlock";

import { PII } from "../ad-open-global/support/constants";
import { installIntersectionObserver, refreshSpy, reveal } from "../ad-open-global/support/doubles";
import { advance, installGa4, one, press, React, useAdClock, userParams, type Ga4Double } from "../ad-open-global/support/helpers";
import { UNAVAILABLE_PARAMS, UNAVAILABLE_REASONS, aKey, rKey, type Screen } from "./support/constants";
import { count, panel, resetRedoWorld, waitForKey, waitUntil, type Locale, type PanelOptions, type PanelView } from "./support/panel";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../ad-open-global/support/doubles")).navigationModule,
}));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

afterEach(() => {
  resetRedoWorld();
});

type ParamTable = Readonly<Record<string, readonly string[] | undefined>>;
type ValueTable = Readonly<Record<string, Readonly<Record<string, readonly string[]>> | undefined>>;
const PARAMS = ANALYTICS_EVENT_PARAMS as unknown as ParamTable;
const VALUES = ANALYTICS_EVENT_PARAM_VALUES as unknown as ValueTable;
// 인수 경로는 tsconfig 밖이라 이벤트 이름을 느슨한 꼴로 부른다.
const send = trackEvent as unknown as (name: string, params: Record<string, unknown>) => void;

/** 패널 안 모든 요소에 비율 `ratio` 로 화면에 들어옴을 보낸다. */
function revealAll(container: HTMLElement, ratio: number): void {
  for (const el of [container, ...container.querySelectorAll("*")]) reveal(el, ratio);
}

/** `inner` 를 담은 패널 안 요소(자신 포함 조상)마다 비율 `ratio` 를 보낸다. 광고 버튼의 부모 묶음이 어느 층이든 관찰자 대역이 받게 하려는 것이다. */
function revealAround(container: HTMLElement, inner: Element, ratio: number): void {
  for (let el: Element | null = inner.parentElement; el !== null && container.contains(el); el = el.parentElement) reveal(el, ratio);
}

/** 이벤트 사용자 정의 매개변수 값에 새는 글이 없는지 본다. */
function expectNoLeaks(ga4: Ga4Double, leaks: readonly string[], label: string): void {
  for (const call of ga4.events()) {
    const text = JSON.stringify(userParams(call));
    expect(leaks.filter((leak) => leak !== "" && text.includes(leak)), `${label} ${call.name} 값에 나온 개인정보·아이디`).toEqual([]);
  }
}

interface PageView {
  view: PanelView;
  ga4: Ga4Double;
  driver: ReturnType<typeof fakeRewardedAdDriver>;
}

/** 새 페이지 보기 하나: GA4·관찰자 대역을 놓고 패널을 렌더한다. */
function openPage(screen: Screen, driver: ReturnType<typeof fakeRewardedAdDriver>, options: PanelOptions): PageView {
  const ga4 = installGa4();
  installIntersectionObserver();
  const view = panel(screen, { ...options, driver });
  return { view, ga4, driver };
}

describe("대체 안내의 분석 이벤트", () => {
  const TC = "TC-ad-mode-global-redo-006 대체 안내를 보인 페이지 보기마다 까닭과 함께 reward_ad_unavailable 을 한 번만 보내고 reward_offer_view 는 보내지 않는다";

  function expectUnavailableOnce(page: PageView, expected: { product: PremiumProduct; locale: Locale; reason: string }, label: string): void {
    const sent = page.ga4.eventsNamed("reward_ad_unavailable");
    expect(sent, `${label} reward_ad_unavailable 수`).toHaveLength(1);
    expect(userParams(sent[0]), `${label} reward_ad_unavailable 매개변수`).toEqual(expected);
    expect(Object.keys(userParams(sent[0])).sort(), `${label} reward_ad_unavailable 매개변수 이름`).toEqual([...UNAVAILABLE_PARAMS].sort());
    const leaks = [page.view.subjectId, ...PII, page.view.server.token() ?? "", ...page.driver.calls.map((call) => call.customData)];
    expectNoLeaks(page.ga4, leaks, label);
  }

  it(TC, async () => {
    expect(PARAMS.reward_ad_unavailable, "TC-006 머리: reward_ad_unavailable 매개변수").toEqual([...UNAVAILABLE_PARAMS]);
    expect(VALUES.reward_ad_unavailable?.reason, "TC-006 머리: reward_ad_unavailable 의 reason 허용 값").toEqual([...UNAVAILABLE_REASONS]);
    for (const screen of ["01", "02"] as const) {
      for (const element of ["unavailable_message", "retry_button", "watch_button"] as const) {
        expect(uxKeyAd(screen, element), `TC-006 머리: uxKeyAd(${screen}, ${element})`).toBe(aKey(screen, element));
      }
    }
    // 거짓 통과 막기: granted 대역이 직접 부른 이벤트를 잡는다.
    const head = installGa4();
    send("reward_ad_unavailable", { product: "luck-deep", locale: "ko", reason: "no_consent" });
    expect(head.eventsNamed("reward_ad_unavailable"), "TC-006 머리: 대역이 직접 부른 reward_ad_unavailable 수").toHaveLength(1);
    head.restore();

    for (const locale of ["ko", "en"] as const) {
      const cases = [
        { part: "(가)", reason: "no_fill", make: () => openPage("02", fakeRewardedAdDriver(["no_fill", "no_fill", "no_fill"]), { locale }) },
        { part: "(나)", reason: "unsupported", make: () => openPage("02", fakeRewardedAdDriver("unsupported"), { locale }) },
        { part: "(다)", reason: "no_consent", make: () => openPage("02", fakeRewardedAdDriver("closed_after_grant"), { locale, consent: "denied" }) },
      ] as const;
      for (const item of cases) {
        const label = `TC-006 ${item.part} ${locale}`;
        const page = item.make();
        const { container } = page.view;
        await waitForKey(container, aKey("02", "unavailable_message"), `${label} 대체 안내`);
        revealAll(container, 0.6);
        await waitUntil(() => page.ga4.eventsNamed("reward_ad_unavailable").length > 0);
        if (item.part === "(가)") {
          for (const n of [2, 3]) {
            await press(one(container, aKey("02", "retry_button"), `${label} 다시 시도 ${n - 1}번째 전 02.retry_button`));
            await waitUntil(() => page.driver.calls.length >= n && count(container, aKey("02", "unavailable_message")) === 1);
          }
          expect(page.driver.calls, `${label} 다시 시도 두 번 뒤 광고 요청 수`).toHaveLength(3);
        }
        expectUnavailableOnce(page, { product: "luck-deep", locale, reason: item.reason }, label);
        expect(page.ga4.eventsNamed("reward_offer_view"), `${label} reward_offer_view 수`).toHaveLength(0);
        expect(page.ga4.eventsNamed("reward_ad_start"), `${label} reward_ad_start 수`).toHaveLength(0);
        resetRedoWorld();
      }
    }

    // (라) 결과 화면 카드, match-deep, en.
    {
      const label = "TC-006 (라) 01 match-deep en";
      const page = openPage("01", fakeRewardedAdDriver("no_fill"), { product: "match-deep", locale: "en" });
      await waitForKey(page.view.container, aKey("01", "unavailable_message"), `${label} 대체 안내`);
      revealAll(page.view.container, 0.6);
      await waitUntil(() => page.ga4.eventsNamed("reward_ad_unavailable").length > 0);
      expectUnavailableOnce(page, { product: "match-deep", locale: "en", reason: "no_fill" }, label);
      expect(page.ga4.eventsNamed("reward_offer_view"), `${label} reward_offer_view 수`).toHaveLength(0);
      resetRedoWorld();
    }

    // (마) 양성 대조: 다시 시도 뒤 광고가 준비되면 보임 이벤트가 한 번 나간다.
    {
      const label = "TC-006 (마) 02 luck-deep en";
      const page = openPage("02", fakeRewardedAdDriver(["no_fill", "closed_after_grant"]), { locale: "en" });
      const { container } = page.view;
      const retry = await waitForKey(container, aKey("02", "retry_button"), `${label} 빈 재고 뒤 02.retry_button`);
      // (가)~(라)와 같은 순서로 대체 안내를 보인 뒤 이벤트를 기다린다. 발화 시점을 「보일 때」로 구현해도 이 대조가 함께 선다.
      revealAll(container, 0.6);
      await waitUntil(() => page.ga4.eventsNamed("reward_ad_unavailable").length > 0);
      await press(retry);
      const watch = await waitForKey(container, aKey("02", "watch_button"), `${label} 다시 시도 뒤 02.watch_button`);
      expectUnavailableOnce(page, { product: "luck-deep", locale: "en", reason: "no_fill" }, label);
      revealAround(container, watch, 0.4);
      await waitUntil(() => false, 3);
      expect(page.ga4.eventsNamed("reward_offer_view"), `${label} 0.4 뒤 reward_offer_view 수`).toHaveLength(0);
      revealAround(container, watch, 0.6);
      await waitUntil(() => page.ga4.eventsNamed("reward_offer_view").length > 0);
      expect(page.ga4.eventsNamed("reward_offer_view"), `${label} 첫 0.6 뒤 reward_offer_view 수`).toHaveLength(1);
      expect(userParams(page.ga4.eventsNamed("reward_offer_view")[0]), `${label} reward_offer_view 매개변수`).toEqual({ product: "luck-deep", surface: "detail", locale: "en" });
      revealAround(container, watch, 0.6);
      await waitUntil(() => false, 3);
      expect(page.ga4.eventsNamed("reward_offer_view"), `${label} 둘째 0.6 뒤 reward_offer_view 누적 수`).toHaveLength(1);
    }
  });
});

describe("중간 닫힘의 분석 이벤트", () => {
  const TC = "TC-ad-mode-global-redo-007 중간에 닫은 광고는 reward_ad_start 만 보내고 reward_ad_granted 는 보내지 않으며 다시 보기로 끝까지 보고 확인되면 둘 다 한 번씩 더 나간다";

  it(TC, async () => {
    expect(PARAMS.reward_ad_start, "TC-007 머리: reward_ad_start 매개변수").toEqual(["product", "surface", "locale"]);
    expect(PARAMS.reward_ad_granted, "TC-007 머리: reward_ad_granted 매개변수").toEqual(["product", "locale"]);
    for (const element of ["watch_button", "checking_message"] as const) {
      expect(uxKeyAd("02", element), `TC-007 머리: uxKeyAd(02, ${element})`).toBe(aKey("02", element));
    }
    for (const element of ["early_close_message", "rewatch_button"] as const) {
      expect(uxKeyRedo("02", element), `TC-007 머리: uxKeyRedo(02, ${element})`).toBe(rKey("02", element));
    }

    useAdClock();
    const driver = fakeRewardedAdDriver(["closed_early", "closed_after_grant"]);
    const page = openPage("02", driver, { product: "match-deep", locale: "en" });
    const { container, store, server, subjectId } = page.view;
    const startParams = { product: "match-deep", surface: "detail", locale: "en" };

    // (1) 중간에 닫는다.
    await press(await waitForKey(container, aKey("02", "watch_button"), "TC-007 (1) 준비 뒤 02.watch_button"));
    await waitForKey(container, rKey("02", "early_close_message"), "TC-007 (1) 닫은 뒤 02.early_close_message");
    expect(page.ga4.eventsNamed("reward_ad_start"), "TC-007 (1) reward_ad_start 수").toHaveLength(1);
    expect(userParams(page.ga4.eventsNamed("reward_ad_start")[0]), "TC-007 (1) reward_ad_start 매개변수").toEqual(startParams);
    expect(page.ga4.eventsNamed("reward_ad_granted"), "TC-007 (1) reward_ad_granted 수").toHaveLength(0);
    expect(window.sessionStorage.getItem(FRESH_GRANT_KEY), "TC-007 (1) 열림 표시").toBeNull();

    // (2) 다시 보기로 끝까지 보고 서버가 확인한다.
    await press(one(container, rKey("02", "rewatch_button"), "TC-007 (2) 02.rewatch_button"));
    await waitForKey(container, aKey("02", "checking_message"), "TC-007 (2) 확인 중 02.checking_message");
    const firstId = driver.calls[0]?.customData ?? "";
    const secondId = driver.calls[1]?.customData ?? "";
    expect(secondId, "TC-007 (2) 둘째 광고 요청 ID").not.toBe("");
    expect(await server.confirm(secondId, 1), "TC-007 (2) 서버 확인 결과").toBe("granted");
    await advance(1_000);
    await waitUntil(() => refreshSpy.mock.calls.length > 0);
    expect(refreshSpy, "TC-007 (2) 확인 뒤 refresh 호출").toHaveBeenCalledTimes(1);
    expect(page.ga4.eventsNamed("reward_ad_start"), "TC-007 (2) reward_ad_start 누적 수").toHaveLength(2);
    expect(userParams(page.ga4.eventsNamed("reward_ad_start")[1]), "TC-007 (2) 둘째 reward_ad_start 매개변수").toEqual(startParams);
    expect(page.ga4.eventsNamed("reward_ad_granted"), "TC-007 (2) reward_ad_granted 수").toHaveLength(0);
    expect(window.sessionStorage.getItem(FRESH_GRANT_KEY), "TC-007 (2) 열림 표시").not.toBeNull();

    // (3) 같은 문서에서 광고로 연 상세를 그린다.
    cleanup();
    const props = {
      view: { product: "match-deep", title: "Compatibility in depth", expiresAt: new Date("2026-12-31T03:00:00.000Z"), sections: [{ title: "Big picture", body: "Body sentence." }], paidItems: null },
      subjectId,
      locale: "en",
      messages: AD_UNLOCK_MESSAGES_EN,
    };
    render(React.createElement(AdOpenedDetail, props as unknown as Parameters<typeof AdOpenedDetail>[0]));
    await waitUntil(() => page.ga4.eventsNamed("reward_ad_granted").length > 0);
    expect(page.ga4.eventsNamed("reward_ad_granted"), "TC-007 (3) reward_ad_granted 수").toHaveLength(1);
    expect(userParams(page.ga4.eventsNamed("reward_ad_granted")[0]), "TC-007 (3) reward_ad_granted 매개변수").toEqual({ product: "match-deep", locale: "en" });

    const requests = await store.listRequestRows();
    const first = requests.find((row) => row.requestId === firstId);
    expect(first?.grantedAt ?? null, "TC-007 첫 광고 요청 ID 의 확인 시각").toBeNull();
    expect((await store.listUnlockRows()).length, "TC-007 열기 행 수").toBe(1);
    expect((await store.listRewardCounts()).reduce((sum, row) => sum + row.count, 0), "TC-007 저장소 건수 합").toBe(1);
  });
});
