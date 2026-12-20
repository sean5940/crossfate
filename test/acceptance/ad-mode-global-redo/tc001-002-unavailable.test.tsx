// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 광고를 못 띄울 때의 대체 안내 인수 테스트(TC-ad-mode-global-redo-001·002).
 * 001 은 빈 재고(no_fill)일 때 마운트 뒤 준비가 끝나면 버튼 대신 빈 재고 안내와 다시 시도가 보이는지 본다.
 * 002 는 스크립트 불가·네트워크 끊김(unsupported)일 때 빈 재고와 다른 안내가 보이는지 본다.
 *
 * 머리 단언은 TC 마다 그 TC 가 쓰는 메시지 칸·Key 함수·까닭 속성 상수다(TASK-0a 가 채운 값).
 * 마운트 뒤 준비와 대체 안내는 TASK-1 몫이라 지금 패널 위에서는 상태 요소를 기다린 뒤의 assertion 으로 red 다.
 */

import { act } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AD_UNLOCK_MESSAGES_EN, AD_UNLOCK_MESSAGES_KO, unavailableText } from "@/components/ad-unlock/messages";
import { AD_UNAVAILABLE_REASON_ATTR, uxKeyAd, uxKeyRedo } from "@/components/ad-unlock/ux-key";
import { RESULT_LAYOUT_MESSAGES_KO } from "@/components/result-layout/messages";
import { assembleResultBody } from "@/server/result-view/assemble";
import type { ResultReading } from "@/server/result-view/result-reading-source";
import { fakeRewardedAdDriver } from "@/test-support/ad-unlock";

import { GPT_SRC } from "../ad-open-global/support/constants";
import { flush, one, press, textOf } from "../ad-open-global/support/helpers";
import { NOFILL_EN, NOFILL_KO, REASON_ATTR, RETRY_EN, RETRY_KO, TEXT, UNSUP_EN, UNSUP_KO, aKey, rKey, type Screen } from "./support/constants";
import { count, expectButton, gptScripts, panel, resetRedoWorld, unitPathOf, waitForKey, waitUntil, type Locale, type PanelView } from "./support/panel";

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

const SCREENS: readonly Screen[] = ["01", "02"];
const LOCALES: readonly Locale[] = ["ko", "en"];

/** 이 파일이 찾는 Key 가 Key 함수와 같은 글을 내는지 본다. */
function expectKeys(label: string): void {
  for (const screen of SCREENS) {
    for (const element of ["unavailable_message", "retry_button", "watch_button"] as const) {
      expect(uxKeyAd(screen, element), `${label} 머리: uxKeyAd(${screen}, ${element})`).toBe(aKey(screen, element));
    }
    for (const element of ["end_notice", "consent_change", "rewatch_button"] as const) {
      expect(uxKeyRedo(screen, element), `${label} 머리: uxKeyRedo(${screen}, ${element})`).toBe(rKey(screen, element));
    }
  }
  expect(uxKeyAd("02", "detail_body"), `${label} 머리: uxKeyAd(02, detail_body)`).toBe(aKey("02", "detail_body"));
  expect(AD_UNAVAILABLE_REASON_ATTR, `${label} 머리: 까닭 속성 이름`).toBe(REASON_ATTR);
}

function readingOf(resultId: string): ResultReading {
  const sentence = (text: string, slot: number) => ({ text, source: { system: "axis", verdict: "A1_positive", slot } });
  return {
    resultId,
    locale: "ko",
    typeBlock: { name: "유형", imageSrc: "/types/a.jpg", imageAlt: "유형" },
    yearFortune: [sentence("올해는 길어요.", 0)],
    personality: { features: [sentence("특징0", 0), sentence("특징1", 1)], others: [sentence("기타0", 2)] },
    birthTimeKnown: true,
    sections: [
      { id: "life_flow", title: "삶", kind: "sentences", sentences: [sentence("삶0", 3)] },
      { id: "lucky_items", title: "행운", kind: "custom" },
    ],
    timing: { band: "mid", text: "시기 문장", source: { system: "axis_e2", verdict: "mid", slot: 0 } },
    typeKey: "발산-순환-속전-확장-만기",
  } as unknown as ResultReading;
}

describe("빈 재고 안내", () => {
  const TC = "TC-ad-mode-global-redo-001 광고 요청이 비면 결과 카드와 상세 풀이 열기 화면에 버튼 대신 빈 재고 안내와 다시 시도가 보이고 다시 시도는 광고 요청을 1건 더 보내며 기본 풀이 구획 수는 그대로다";

  it(TC, async () => {
    expect(AD_UNLOCK_MESSAGES_KO.unavailable, "TC-001 머리: NOFILL_KO").toBe(NOFILL_KO);
    expect(AD_UNLOCK_MESSAGES_EN.unavailable, "TC-001 머리: NOFILL_EN").toBe(NOFILL_EN);
    expect(AD_UNLOCK_MESSAGES_KO.retry, "TC-001 머리: RETRY_KO").toBe(RETRY_KO);
    expect(AD_UNLOCK_MESSAGES_EN.retry, "TC-001 머리: RETRY_EN").toBe(RETRY_EN);
    expect(unavailableText(AD_UNLOCK_MESSAGES_KO, "no_fill"), "TC-001 머리: unavailableText(ko, no_fill)").toBe(NOFILL_KO);
    expect(unavailableText(AD_UNLOCK_MESSAGES_EN, "no_fill"), "TC-001 머리: unavailableText(en, no_fill)").toBe(NOFILL_EN);
    expectKeys("TC-001");

    // (1) 결제 모드와 광고 열기 제안으로 조립한 덩어리 목록.
    const base = {
      reading: readingOf("Rredo001"),
      isCreator: false,
      saved: {},
      messages: RESULT_LAYOUT_MESSAGES_KO,
      paidSlotShown: true,
      luckDeepEntryShown: false,
      luckDeepEntryHref: null,
      luckDeepEntryLabel: null,
      purchased: false,
      saleOpen: true,
      salesOffSlot: "notice" as const,
      nickname: null,
      titleFallback: "운세",
      typeSlug: "sample-type",
      groupMessages: { self: "나는 어떤 사람", timing: "시기", more: "더 보기" },
    };
    const assemble = assembleResultBody as unknown as (input: Record<string, unknown>) => ReturnType<typeof assembleResultBody>;
    const plain = assemble(base);
    const offered = assemble({ ...base, monetization: { kind: "ad_offer", unitPath: unitPathOf() } });
    const { paidSlotContent: plainSlot, stickyBuyBarShown: plainBar, ...plainRest } = plain;
    const { paidSlotContent: offeredSlot, stickyBuyBarShown: offeredBar, ...offeredRest } = offered;
    void plainSlot;
    void offeredSlot;
    void plainBar;
    void offeredBar;
    expect(offeredRest, "TC-001 (1) 유료 안내 자리를 뺀 나머지 덩어리").toEqual(plainRest);

    // (2) 네 짝마다 누르지 않은 채 준비가 끝나기를 기다린다.
    for (const screen of SCREENS) {
      for (const locale of LOCALES) {
        const label = `TC-001 (2) ${screen} ${locale}`;
        const text = TEXT[locale];
        const driver = fakeRewardedAdDriver(["no_fill", "no_fill"]);
        const { container } = panel(screen, { locale, driver });

        const notice = await waitForKey(container, aKey(screen, "unavailable_message"), `${label} 누르기 전 unavailable_message`);
        expect(textOf(notice), `${label} 빈 재고 안내 글`).toBe(text.nofill);
        expect(notice.getAttribute(REASON_ATTR), `${label} 까닭 표지`).toBe("no_fill");
        expect(notice.getAttribute("role"), `${label} 안내 role`).toBe("status");
        const retry = one(container, aKey(screen, "retry_button"), `${label} 누르기 전 retry_button`);
        expectButton(retry, `${label} retry_button`);
        expect(textOf(retry), `${label} 다시 시도 글`).toBe(text.retry);
        expect(count(container, aKey(screen, "watch_button")), `${label} watch_button 수`).toBe(0);
        expect(count(container, rKey(screen, "end_notice")), `${label} end_notice 수`).toBe(0);
        expect(count(container, rKey(screen, "consent_change")), `${label} consent_change 수`).toBe(0);
        expect(count(container, rKey(screen, "rewatch_button")), `${label} rewatch_button 수`).toBe(0);
        expect(count(container, aKey("02", "detail_body")), `${label} 패널 안 02.detail_body 수`).toBe(0);
        expect(driver.calls, `${label} 누르기 전 광고 요청 수`).toHaveLength(1);

        await press(retry);
        await waitUntil(() => driver.calls.length >= 2 && count(container, aKey(screen, "unavailable_message")) === 1 && count(container, rKey(screen, "preparing_message")) === 0);
        expect(driver.calls, `${label} 다시 시도 뒤 광고 요청 수`).toHaveLength(2);
        expect(driver.calls[0]?.customData, `${label} 두 요청의 customData 가 다르다`).not.toBe(driver.calls[1]?.customData);
        const again = one(container, aKey(screen, "unavailable_message"), `${label} 다시 시도 뒤 unavailable_message`);
        expect(textOf(again), `${label} 다시 시도 뒤 안내 글`).toBe(text.nofill);
        expect(count(container, aKey(screen, "retry_button")), `${label} 다시 시도 뒤 retry_button 수`).toBe(1);
        expect(driver.shows, `${label} 광고 띄움 수`).toBe(0);
        resetRedoWorld();
      }
    }
  });
});

describe("광고를 불러올 수 없을 때의 안내", () => {
  const TC = "TC-ad-mode-global-redo-002 광고 스크립트를 불러올 수 없으면 빈 재고와 다른 불가 안내와 다시 시도가 보이고 상세 본문은 0줄이다";

  function expectUnsupported(view: PanelView, locale: Locale, label: string): void {
    const { container } = view;
    const text = TEXT[locale];
    const notice = one(container, aKey("02", "unavailable_message"), `${label} 02.unavailable_message`);
    expect(textOf(notice), `${label} 불가 안내 글`).toBe(text.unsup);
    expect(textOf(notice), `${label} 불가 안내 글이 빈 재고 글과 다르다`).not.toBe(text.nofill);
    expect(notice.getAttribute(REASON_ATTR), `${label} 까닭 표지`).toBe("unsupported");
    const retry = one(container, aKey("02", "retry_button"), `${label} 02.retry_button`);
    expect(textOf(retry), `${label} 다시 시도 글`).toBe(text.retry);
    expect(count(container, aKey("02", "watch_button")), `${label} 02.watch_button 수`).toBe(0);
    expect(count(container, rKey("02", "consent_change")), `${label} 02.consent_change 수`).toBe(0);
    expect(count(container, aKey("02", "detail_body")), `${label} 02.detail_body 수`).toBe(0);
  }

  it(TC, async () => {
    expect(AD_UNLOCK_MESSAGES_KO.unavailableUnsupported, "TC-002 머리: UNSUP_KO").toBe(UNSUP_KO);
    expect(AD_UNLOCK_MESSAGES_EN.unavailableUnsupported, "TC-002 머리: UNSUP_EN").toBe(UNSUP_EN);
    expect(UNSUP_KO, "TC-002 머리: UNSUP_KO 와 NOFILL_KO 가 다르다").not.toBe(NOFILL_KO);
    expect(UNSUP_EN, "TC-002 머리: UNSUP_EN 과 NOFILL_EN 이 다르다").not.toBe(NOFILL_EN);
    expect(unavailableText(AD_UNLOCK_MESSAGES_KO, "unsupported"), "TC-002 머리: unavailableText(ko, unsupported)").toBe(UNSUP_KO);
    expect(unavailableText(AD_UNLOCK_MESSAGES_EN, "unsupported"), "TC-002 머리: unavailableText(en, unsupported)").toBe(UNSUP_EN);
    expectKeys("TC-002");

    for (const locale of LOCALES) {
      // (가) 드라이버가 unsupported 를 낸다.
      {
        const label = `TC-002 (가) ${locale}`;
        const driver = fakeRewardedAdDriver(["unsupported", "unsupported"]);
        const view = panel("02", { locale, driver });
        await waitForKey(view.container, aKey("02", "unavailable_message"), `${label} 준비 뒤 02.unavailable_message`);
        expectUnsupported(view, locale, label);
        expect(driver.calls, `${label} 다시 시도 전 광고 요청 수`).toHaveLength(1);
        await press(one(view.container, aKey("02", "retry_button"), `${label} 02.retry_button`));
        await waitUntil(() => driver.calls.length >= 2 && count(view.container, aKey("02", "unavailable_message")) === 1);
        expect(driver.calls, `${label} 다시 시도 뒤 광고 요청 수`).toHaveLength(2);
        resetRedoWorld();
      }

      // (나) 기본 드라이버의 광고 스크립트가 오류로 끝난다.
      {
        const label = `TC-002 (나) ${locale}`;
        const view = panel("02", { locale });
        await waitUntil(() => gptScripts(GPT_SRC) > 0);
        expect(gptScripts(GPT_SRC), `${label} GPT script 요소 수`).toBe(1);
        act(() => {
          document.querySelector(`script[src="${GPT_SRC}"]`)?.dispatchEvent(new Event("error"));
        });
        await flush();
        await waitForKey(view.container, aKey("02", "unavailable_message"), `${label} 스크립트 오류 뒤 02.unavailable_message`);
        expectUnsupported(view, locale, label);
        resetRedoWorld();
      }

      // (다) 요청 API 가 네트워크 끊김으로 reject 한다.
      {
        const label = `TC-002 (다) ${locale}`;
        const driver = fakeRewardedAdDriver("closed_after_grant");
        const view = panel("02", { locale, driver, serverMode: "offline" });
        await waitForKey(view.container, aKey("02", "unavailable_message"), `${label} 요청 실패 뒤 02.unavailable_message`);
        expectUnsupported(view, locale, label);
        expect(driver.calls, `${label} 광고 요청 수`).toHaveLength(0);
        resetRedoWorld();
      }
    }
  });
});
