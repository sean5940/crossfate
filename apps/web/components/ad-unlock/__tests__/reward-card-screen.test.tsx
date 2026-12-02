// @vitest-environment jsdom

import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AD_UNLOCK_MESSAGES_KO } from "../messages";
import { RewardCard, type RewardCardProps } from "../RewardCard";
import { RewardUnlockScreen, type RewardUnlockScreenProps } from "../RewardUnlockScreen";
import { uxKeyAd, uxKeyRedo, type AdUnlockElement, type AdUnlockScreen } from "../ux-key";

// 카드와 화면 안의 버튼 묶음이 useRouter 를 부른다. 앱 라우터 밖에서도 그려지게 바꿔 둔다.
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));

afterEach(() => {
  cleanup();
});

const PRICE_RE = /\d[\d,]*\s*원|₩|\$\s?\d/;
const PAY_BUTTON_KEY = "ux.open_to_unlock.04.pay_button";

function cardProps(slot: RewardCardProps["slot"]): RewardCardProps {
  return {
    slot,
    product: "luck-deep",
    subjectId: "subject-1",
    locale: "ko",
    productName: "상세 풀이",
    intro: "올해를 달마다 나눠 풀어 드려요.",
    includes: ["달마다 볼 것"],
    messages: AD_UNLOCK_MESSAGES_KO,
    detailHref: "/result/subject-1/checkout",
  };
}

function screenProps(preview: RewardUnlockScreenProps["preview"]): RewardUnlockScreenProps {
  return {
    product: "match-deep",
    subjectId: "match-1",
    locale: "ko",
    unitPath: "/1234567/test_rewarded",
    productName: "궁합 상세 풀이",
    intro: null,
    preview,
    messages: AD_UNLOCK_MESSAGES_KO,
  };
}

function count(root: ParentNode, screen: AdUnlockScreen, element: AdUnlockElement): number {
  return root.querySelectorAll(`[data-ux-key="${uxKeyAd(screen, element)}"]`).length;
}

describe("결과 화면 광고 열기 카드", () => {
  it("아직 광고로 열지 않았으면 카드 첫 렌더에 광고 준비 안내가 있고 상세 풀이 보기는 없다", () => {
    const { container } = render(createElement(RewardCard, cardProps({ kind: "ad_offer", unitPath: "/1234567/test_rewarded" })));

    // 첫 phase 는 preparing 이다(ADR-0061 2.2). 버튼은 준비가 끝난 뒤에 나온다.
    expect(container.querySelectorAll(`[data-ux-key="${uxKeyRedo("01", "preparing_message")}"]`)).toHaveLength(1);
    expect(count(container, "01", "watch_button")).toBe(0);
    expect(count(container, "01", "view_detail")).toBe(0);
    expect(count(container, "01", "unlocked_note")).toBe(0);
  });

  it("이미 광고로 열었으면 만료 날짜 안내와 상세 풀이로 가는 링크만 있고 보상 고지와 광고 버튼은 없다", () => {
    const { container } = render(createElement(RewardCard, cardProps({ kind: "ad_unlocked", expiresAt: new Date("2026-12-31T03:00:00.000Z") })));

    const note = container.querySelector(`[data-ux-key="${uxKeyAd("01", "unlocked_note")}"]`);
    expect(note?.textContent).toContain("2026년 12월 31일");
    const link = container.querySelector(`[data-ux-key="${uxKeyAd("01", "view_detail")}"]`);
    expect(link?.getAttribute("href")).toBe("/result/subject-1/checkout");
    expect(count(container, "01", "watch_button")).toBe(0);
    expect(count(container, "01", "reward_notice")).toBe(0);
  });
});

describe("상세 풀이 열기 화면", () => {
  it("광고 열기 묶음 안에 광고 준비 안내가 있고 화면 어디에도 가격과 결제 버튼이 없다", () => {
    const { container } = render(createElement(RewardUnlockScreen, screenProps(null)));

    const block = container.querySelector(`[data-ux-key="${uxKeyAd("02", "reward_block")}"]`);
    expect(block?.querySelectorAll(`[data-ux-key="${uxKeyRedo("02", "preparing_message")}"]`)).toHaveLength(1);
    expect(container.textContent).not.toMatch(PRICE_RE);
    expect(container.querySelectorAll(`[data-ux-key="${PAY_BUTTON_KEY}"]`)).toHaveLength(0);
  });

  it.each([
    ["미리보기가 있으면", 1, { title: "미리보기", desc: "앞부분만 보여 드려요.", excerpt: createElement("p", null, "발췌") }],
    ["미리보기가 없으면", 0, null],
  ] as const)("%s 미리보기 카드가 %i개 그려진다", (_label, expected, preview) => {
    const { container } = render(createElement(RewardUnlockScreen, screenProps(preview)));

    expect(container.querySelectorAll('[data-ux-key="ux.epic_20261104.04.preview_card"]')).toHaveLength(expected);
  });
});
