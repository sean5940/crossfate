// @vitest-environment jsdom

/**
 * 이번 주·올해 상세 결제 화면을 jsdom 에서 그려 요소 순서와 체크 칸 동작을 본다 (TASK-7 V5).
 * 결제 화면은 라우터 훅과 서버 액션 모듈을 불러서 jsdom 에 그대로 올릴 수 없다.
 * 쿼리는 비워 ?pay=failed 가 없는 주소로 두고 서버 액션 모듈은 부르지 않는 빈 함수로 바꾼다.
 * 두 대체 모두 결제 화면을 그리기 위한 환경 대역이고 시험이 판정하는 협력자가 아니다.
 * 문구 기대값은 화면 명세 02·04 3절 표에서 옮겨 적었다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 을 직접 부른다.
 */

import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import { periodCheckoutScreenElement } from "@/components/fortune-calendar/__tests__/period-screens";
import type { PeriodProduct } from "@/server/purchases/purchase-store";

vi.setConfig({ testTimeout: 60_000 }); // 결제 화면을 처음 그릴 때 화면 모듈 전체를 불러온다
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}) }));

afterEach(cleanup);

// 기준 시각 2026-10-14 12:00:00 KST. 이 주의 월요일은 10월 12일이다.
const NOW = new Date("2026-10-14T12:00:00+09:00");

interface Case {
  product: PeriodProduct;
  subjectId: string;
  screen: "02" | "04";
  target: string;
  keys: readonly string[];
}

const WEEK_DEEP_KEYS = [
  "ux.fortune_calendar.02.product_name",
  "ux.fortune_calendar.02.target",
  "ux.fortune_calendar.02.price",
  "ux.fortune_calendar.02.product_description",
  "ux.fortune_calendar.02.delivery_method",
  "ux.fortune_calendar.02.withdrawal_notice",
  "ux.fortune_calendar.02.anyone_opens_notice",
  "ux.fortune_calendar.02.consent_label",
  "ux.fortune_calendar.02.consent_checkbox",
  "ux.fortune_calendar.02.pay_button",
];
const YEAR_DEEP_KEYS = [
  "ux.fortune_calendar.04.product_name",
  "ux.fortune_calendar.04.target",
  "ux.fortune_calendar.04.price",
  "ux.fortune_calendar.04.product_description",
  "ux.age_limit_off.03.minor_cancel_notice",
  "ux.fortune_calendar.04.delivery_method",
  "ux.fortune_calendar.04.withdrawal_notice",
  "ux.fortune_calendar.04.anyone_opens_notice",
  "ux.fortune_calendar.04.consent_label",
  "ux.fortune_calendar.04.consent_checkbox",
  "ux.fortune_calendar.04.pay_button",
];

const CASES: readonly Case[] = [
  { product: "week-deep", subjectId: "m-fc-x", screen: "02", target: "대상: 이 궁합 · 10월 12일(월)부터 시작하는 주", keys: WEEK_DEEP_KEYS },
  { product: "year-deep", subjectId: "r-x", screen: "04", target: "대상: 이 결과 · 2026년", keys: YEAR_DEEP_KEYS },
];
const PRICE = "1,000원 · 한 번만 결제";

async function renderCheckout({ product, subjectId }: Case) {
  return render(await periodCheckoutScreenElement({ product, subjectId, locale: "ko", now: NOW }));
}

function keyed<T extends HTMLElement>(root: ParentNode, screen: string, element: string): T {
  const found = root.querySelector<T>(`[data-ux-key="ux.fortune_calendar.${screen}.${element}"]`);
  if (found === null) throw new Error(`화면 ${screen} 요소 ${element} 가 그려지지 않았습니다`);
  return found;
}

describe("기간 상품 결제 화면", () => {
  it.each(CASES)("$product 결제 화면은 상품 이름부터 결제 버튼까지 문서 순서대로 그려진다", async (c) => {
    const { container } = await renderCheckout(c);

    const keys = Array.from(container.querySelectorAll("[data-ux-key]")).map((node) => node.getAttribute("data-ux-key"));

    expect(keys).toEqual(c.keys);
  });

  it.each(CASES)("$product 결제 화면의 금액 줄은 1,000원 한 번만 결제다", async (c) => {
    const { container } = await renderCheckout(c);

    expect(keyed(container, c.screen, "price").textContent?.trim()).toBe(PRICE);
  });

  it.each(CASES)("$product 결제 화면의 대상 줄은 기준 시각의 기간을 적는다", async (c) => {
    const { container } = await renderCheckout(c);

    expect(keyed(container, c.screen, "target").textContent?.trim()).toBe(c.target);
  });

  it.each(CASES)("$product 결제 화면에서 대상 줄 바로 다음 형제는 금액 줄이다", async (c) => {
    const { container } = await renderCheckout(c);

    expect(keyed(container, c.screen, "target").nextElementSibling).toBe(keyed(container, c.screen, "price"));
  });

  it.each(CASES)("$product 결제 화면에는 숨은 입력이 없다", async (c) => {
    const { container } = await renderCheckout(c);

    expect(container.querySelectorAll('input[type="hidden"]')).toHaveLength(0);
  });

  it.each(CASES)("$product 결제 화면에는 data-ux-key 밖의 data-* 속성이 없다", async (c) => {
    const { container } = await renderCheckout(c);

    const stray = Array.from(container.querySelectorAll("*")).flatMap((node) =>
      node.getAttributeNames().filter((name) => name.startsWith("data-") && name !== "data-ux-key"),
    );

    expect(stray).toEqual([]);
  });

  it("체크 칸을 누르기 전에는 결제 버튼이 꺼져 있다", async () => {
    const { container } = await renderCheckout(CASES[0]!);

    expect(keyed<HTMLButtonElement>(container, "02", "pay_button").disabled).toBe(true);
  });

  it("체크 칸을 누르면 결제 버튼이 켜진다", async () => {
    const { container } = await renderCheckout(CASES[0]!);

    fireEvent.click(keyed<HTMLInputElement>(container, "02", "consent_checkbox"));

    expect(keyed<HTMLButtonElement>(container, "02", "pay_button").disabled).toBe(false);
  });
});
