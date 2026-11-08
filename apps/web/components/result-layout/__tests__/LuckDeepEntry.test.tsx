// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { products } from "@crossfate/narrate";

import { offerCheckoutHref } from "@/components/global-launch/offer-href";
import { LuckDeepEntry } from "@/components/result-layout/LuckDeepEntry";
import { luckDeepCheckoutHref, luckDeepCheckoutTarget } from "@/components/result-layout/luck-deep-checkout-target";
import { getTimingMessages, luckDeepEntryLabel } from "@/components/result-layout/timing-messages";

const ENTRY_KEY = "ux.e2_e3_54_23.01.luck_deep_entry";

function renderEntry(props: React.ComponentProps<typeof LuckDeepEntry>): HTMLAnchorElement | null {
  const html = renderToStaticMarkup(<LuckDeepEntry {...props} />);
  return new DOMParser().parseFromString(html, "text/html").querySelector(`[data-ux-key="${ENTRY_KEY}"]`);
}

describe("luck-deep 진입 문구", () => {
  it("한국어 틀은 기존 상품표 가격 표기로 채우고 영어 틀은 가격 자리 없이 그대로다", () => {
    expect(luckDeepEntryLabel("ko", products("ko")["luck-deep"].priceLabel)).toBe("10년 단위 인생 흐름 상세 보기 (1,000원)");
    expect(luckDeepEntryLabel("en", products("en")["luck-deep"].priceLabel)).toBe("See your life flow in 10-year steps");
  });

  it("가격 표기가 없으면 빈 괄호를 남기지 않는다", () => {
    expect(luckDeepEntryLabel("ko", null)).toBe("10년 단위 인생 흐름 상세 보기");
  });

  it("사전에 없는 로캘은 한국어 틀을 쓰고 어느 틀에도 화살표·가운데점이 없다", () => {
    expect(getTimingMessages("ja")).toEqual(getTimingMessages("ko"));
    for (const locale of ["ko", "en"] as const) expect(getTimingMessages(locale).entryLabel).not.toMatch(/[→·]/);
  });
});

describe("luck-deep 결제 목적지", () => {
  it("유료 안내 자리 구매 버튼이 쓰던 offerCheckoutHref 와 같은 주소를 페이지 상태마다 낸다", () => {
    const states = [
      { paywallRendered: true },
      { paywallRendered: false, genderPickRendered: true },
      { paywallRendered: false, genderPickRendered: false },
    ];
    for (const locale of ["ko", "en"] as const) {
      for (const state of states) {
        expect(luckDeepCheckoutTarget(locale, "r1", state)).toEqual({
          kind: "link",
          href: offerCheckoutHref({ locale, product: "luck-deep", subjectId: "r1", ...state }),
        });
      }
    }
  });

  it("페이지 상태를 빼면 결제 구획이 그려진 것으로 보고 #paywall 로 간다", () => {
    expect(luckDeepCheckoutHref(luckDeepCheckoutTarget("ko", "r1"))).toBe("#paywall");
  });
});

describe("luck-deep 진입 요소", () => {
  it("목적지 함수가 낸 주소로 가는 글자 링크 하나이고 문구를 그대로 싣는다", () => {
    const entry = renderEntry({ locale: "ko", resultId: "r1", label: "진입 문구", render: { paywallRendered: false, genderPickRendered: true } });
    expect(entry?.tagName).toBe("A");
    expect(entry?.getAttribute("href")).toBe(luckDeepCheckoutHref(luckDeepCheckoutTarget("ko", "r1", { paywallRendered: false, genderPickRendered: true })));
    expect(entry?.textContent).toBe("진입 문구");
  });

  it("DESIGN.md entry-link 꼴로 14px 굵은 gold 밑줄 글자이고 누르는 자리 높이가 44px 이며 채움·테두리가 없다", () => {
    const classes = renderEntry({ locale: "ko", resultId: "r1", label: "진입" })?.className.split(/\s+/) ?? [];
    expect(classes).toEqual(expect.arrayContaining(["text-sm", "font-bold", "text-[var(--color-gold)]", "underline", "underline-offset-4", "min-h-11"]));
    expect(classes).not.toContain("text-base");
    expect(classes.filter((c) => /^(bg-|border)/.test(c))).toEqual([]);
  });
});
