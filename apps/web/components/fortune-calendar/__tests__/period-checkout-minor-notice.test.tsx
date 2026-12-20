// @vitest-environment jsdom

/**
 * 기간 상품 결제 화면의 미성년자 결제 취소 안내가 상품마다 몇 번 어디에 나오는지 본다 (age-limit-off TASK-2 V3).
 * year-deep 은 담긴 것 설명 뒤에 Key 를 단 안내 하나만 그리고 폼 맨 위 안내 줄은 그리지 않는다.
 * week-deep 은 이 에픽 전처럼 폼 맨 위 안내 줄 하나만 그린다.
 * 라우터 훅과 서버 액션 모듈의 대체는 period-checkout-screen.test.tsx 와 같은 환경 대역이다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 을 직접 부른다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import { MINOR_CANCEL_NOTICE_KO, periodCheckoutMinorNotice } from "@/components/checkout/minor-notice";
import { periodCheckoutScreenElement } from "@/components/fortune-calendar/__tests__/period-screens";
import type { PeriodProduct } from "@/server/purchases/purchase-store";

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 }); // 결제 화면을 처음 그릴 때 화면 모듈 전체를 불러온다
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}) }));

afterEach(cleanup);

const NOW = new Date("2026-10-14T12:00:00+09:00");
const NOTICE_KEY = '[data-ux-key="ux.age_limit_off.03.minor_cancel_notice"]';

async function renderCheckout(product: PeriodProduct, subjectId: string) {
  return render(await periodCheckoutScreenElement({ product, subjectId, locale: "ko", now: NOW }));
}

function countInText(root: HTMLElement, sentence: string): number {
  return (root.textContent ?? "").split(sentence).length - 1;
}

describe("기간 상품 결제 화면의 미성년자 결제 취소 안내", () => {
  it("year-deep 결제 화면을 그리면 안내 문장이 Key 를 단 요소 하나로 본문에 한 번만 나온다", async () => {
    const { container } = await renderCheckout("year-deep", "r-x");

    const notices = container.querySelectorAll(NOTICE_KEY);
    expect(notices).toHaveLength(1);
    expect(notices[0]?.textContent).toBe(MINOR_CANCEL_NOTICE_KO);
    expect(countInText(container, MINOR_CANCEL_NOTICE_KO)).toBe(1);
  });

  it("year-deep 결제 화면을 그리면 안내가 담긴 것 설명 바로 뒤와 제공 방법 제목 바로 앞에 놓인다", async () => {
    const { container } = await renderCheckout("year-deep", "r-x");

    const notice = container.querySelector(NOTICE_KEY);
    expect(notice?.previousElementSibling?.getAttribute("data-ux-key")).toBe("ux.fortune_calendar.04.product_description");
    expect(notice?.nextElementSibling?.tagName).toBe("H3");
    expect(notice?.nextElementSibling?.nextElementSibling?.getAttribute("data-ux-key")).toBe(
      "ux.fortune_calendar.04.delivery_method",
    );
  });

  it("week-deep 결제 화면을 그리면 안내 문장이 Key 없는 맨 위 줄로 본문에 한 번만 나온다", async () => {
    const { container } = await renderCheckout("week-deep", "m-fc-x");

    expect(container.querySelectorAll(NOTICE_KEY)).toHaveLength(0);
    expect(countInText(container, MINOR_CANCEL_NOTICE_KO)).toBe(1);
  });

  it("결제 화면 안내 글은 year-deep 만 받고 week-deep 과 group-deep 은 받지 않는다", () => {
    expect(periodCheckoutMinorNotice("year-deep")).toBe(MINOR_CANCEL_NOTICE_KO);
    expect(periodCheckoutMinorNotice("week-deep")).toBeNull();
    expect(periodCheckoutMinorNotice("group-deep")).toBeNull();
  });
});
