/**
 * 결과 화면 시험 진입점이 지금의 결과 페이지를 그대로 그리는지 확인한다.
 *
 * 페이지 전체를 감싸는 진입점이라 서버 쪽 의존(요청 헤더·저장소·소유 쿠키·구매·열기 상태·서버 액션)을
 * 모두 고정값으로 바꾼다. 대체가 많은 것은 이 때문이다. 판정은 두 HTML 이 같은지 하나뿐이다.
 */

import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import ResultPage from "@/app/[locale]/result/[id]/page";
import { resultPageElement } from "@/components/result-layout/result-page-element";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import { REFERENCE_TIME_2026_09_06 } from "@/test-support/timing-sample";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
  useRouter: () => ({ push: () => {}, replace: () => {}, refresh: () => {} }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/ko/result/result-fixture-1",
}));
vi.mock("@/app/actions", () => ({
  unlockReport: async () => ({}),
  pickGender: async () => ({}),
  deleteMyReading: async () => ({}),
  confirmPayment: async () => ({}),
}));
vi.mock("@/lib/store", () => ({
  getReading: async (id: string) =>
    id === "result-fixture-1"
      ? { id, nickname: "시험", input: { date: "1990-05-17", time: "09:30" }, createdAt: "2026-09-06T00:00:00.000Z" }
      : null,
}));
vi.mock("@/lib/ownership", () => ({
  isOwner: async () => false,
  isOwnerInCookieHeader: async () => false,
  ownerCookieHeader: async () => "",
}));
vi.mock("@/lib/purchase", () => ({
  findUnlockedPurchase: async () => null,
  paymentAdapter: () => ({ live: false, notice: null }),
}));
vi.mock("@/server/open-step/report-view", () => ({ getReportView: async () => ({ kind: "unchanged" }) }));

// 결과 페이지가 올해 운세 요약에 현재 시각(getNow)을 읽는다. 날짜만 고정해 두 번 그려도 같은 값이 나오게 한다.
beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(REFERENCE_TIME_2026_09_06);
});
afterAll(() => {
  vi.useRealTimers();
});

describe("결과 화면 진입점", () => {
  it("진입점은 결과 페이지를 같은 인자로 직접 그린 화면과 글자 그대로 같다", async () => {
    const direct = renderToStaticMarkup(
      withI18nProvider("ko", await ResultPage({ params: Promise.resolve({ locale: "ko", id: "result-fixture-1" }) })),
    );

    expect(renderToStaticMarkup(await resultPageElement("ko", "result-fixture-1"))).toBe(direct);
  });

  // 빈 요소를 내는 진입점이 빈 화면끼리의 비교로 통과하지 못하게, 페이지가 그려졌고 새 본문이 들어 있음을 본다.
  it("진입점은 결과 페이지를 그리고 새 결과 본문 구획을 그린다", async () => {
    const html = renderToStaticMarkup(await resultPageElement("ko", "result-fixture-1"));

    expect(html).toContain('data-ux-key="ux.epic_20261104.03.result_title"');
    expect(html).toContain("ux.result_expectation_gap.01.result_body");
  });
});
