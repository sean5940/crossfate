import { beforeEach, describe, expect, it, vi } from "vitest";

import type { PurchaseRecord } from "@/server/purchases/purchase-store";

// 결제 복귀 route 의 기간 상품 갈래 판정이라 추출할 수 없다. 대체한 모듈은 결제 어댑터·구매 확인·시계 셋이다.
const mocks = vi.hoisted(() => ({
  live: true,
  confirm: vi.fn(),
}));

vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/purchase", () => ({ paymentAdapter: () => ({ live: mocks.live }) }));
vi.mock("@/server/fortune-calendar/period-checkout", () => ({ confirmPeriodCheckout: mocks.confirm }));
vi.mock("@/server/time", () => ({ systemClock: { now: () => new Date("2026-10-14T12:00:00+09:00") } }));

import { GET } from "@/app/api/payment/return/[locale]/[productId]/[targetId]/route";
import { periodConfirmRedirect } from "@/server/fortune-calendar/products";

const THIS_WEEK = "2026-10-12";

function callReturn(productId: string, targetId: string, search: string): Promise<Response> {
  const request = new Request(`http://localhost/api/payment/return/ko/${productId}/${targetId}${search}`);
  return GET(request, { params: Promise.resolve({ locale: "ko", productId, targetId }) });
}

function purchaseOf(paymentKey: string | undefined, periodKey = THIS_WEEK): PurchaseRecord {
  return { id: "pay-1", product: "week-deep", subjectId: "m-1", periodKey, paymentKey } as PurchaseRecord;
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.live = true;
});

describe("결제 복귀 route 의 기간 상품 갈래", () => {
  it("group-deep 의 결제창이 오류 코드를 붙여 돌려보내면 구매 확인 없이 그룹 결제 화면의 실패 주소로 보낸다", async () => {
    const response = await callReturn("group-deep", "g-1", "?paymentId=pay-1&code=PAY_PROCESS_CANCELED");

    expect(response.status).toBe(303);
    expect(response.headers.get("Location")).toBe("/group/g-1/checkout?pay=failed");
    expect(mocks.confirm).not.toHaveBeenCalled();
  });

  it("group-deep 의 구매 확인이 실패하면 그룹 결제 화면의 실패 주소로 보낸다", async () => {
    mocks.confirm.mockResolvedValue({ status: "failed", reason: "bad_input" });

    const response = await callReturn("group-deep", "g-1", "?paymentId=pay-1");

    expect(response.headers.get("Location")).toBe("/group/g-1/checkout?pay=failed");
    expect(mocks.confirm).toHaveBeenCalledOnce();
  });

  it("결제창이 오류 코드를 붙여 돌려보내면 구매 확인 없이 궁합 결제 화면의 실패 주소로 보낸다", async () => {
    const response = await callReturn("week-deep", "m-1", "?paymentId=pay-1&code=PAY_PROCESS_CANCELED");

    expect(response.status).toBe(303);
    expect(response.headers.get("Location")).toBe("/match/m-1/checkout?pay=failed");
    expect(mocks.confirm).not.toHaveBeenCalled();
  });

  it("결제 번호 없이 돌아오면 구매 확인 없이 실패 주소로 보낸다", async () => {
    const response = await callReturn("week-deep", "m-1", "");

    expect(response.headers.get("Location")).toBe("/match/m-1/checkout?pay=failed");
    expect(mocks.confirm).not.toHaveBeenCalled();
  });

  it("개발용 어댑터로 열리면 구매 확인 없이 실패 주소로 보낸다", async () => {
    mocks.live = false;

    const response = await callReturn("week-deep", "m-1", "?paymentId=pay-1");

    expect(response.headers.get("Location")).toBe("/match/m-1/checkout?pay=failed");
    expect(mocks.confirm).not.toHaveBeenCalled();
  });

  it("year-deep 의 실패 주소는 결과 결제 화면이다", async () => {
    const response = await callReturn("year-deep", "r-1", "?paymentId=pay-1&code=X");

    expect(response.headers.get("Location")).toBe("/result/r-1/checkout?pay=failed");
  });

  it("구매가 확정되면 이번 주 결제 완료 표지를 붙인 궁합 주소로 본문 없이 보낸다", async () => {
    mocks.confirm.mockResolvedValue({ status: "confirmed", purchase: purchaseOf("pay-1") });

    const response = await callReturn("week-deep", "m-1", "?paymentId=pay-1");

    expect(response.status).toBe(303);
    expect(response.headers.get("Location")).toBe(`/ko/match/m-1?paid=week:${THIS_WEEK}`);
    expect(response.body).toBeNull();
  });

  it.each([THIS_WEEK, "2026-10-05"])("구매 행의 기간이 %s 이면 303 Location 이 같은 행의 periodConfirmRedirect 값과 같다", async (periodKey) => {
    const purchase = purchaseOf("pay-1", periodKey);
    mocks.confirm.mockResolvedValue({ status: "confirmed", purchase });

    const response = await callReturn("week-deep", "m-1", "?paymentId=pay-1");

    const expected = await periodConfirmRedirect({ purchase, locale: "ko", now: new Date("2026-10-14T12:00:00+09:00") });
    expect(response.headers.get("Location")).toBe(expected);
  });

  it("이미 확정된 구매의 저장된 결제 키가 요청의 결제 번호와 같으면 성공 주소로 보낸다", async () => {
    mocks.confirm.mockResolvedValue({ status: "failed", reason: "already_settled", purchase: purchaseOf("pay-1") });

    const response = await callReturn("week-deep", "m-1", "?paymentId=pay-1");

    expect(response.headers.get("Location")).toBe(`/ko/match/m-1?paid=week:${THIS_WEEK}`);
  });

  it("이미 확정된 구매의 저장된 결제 키가 요청의 결제 번호와 다르면 실패 주소로 보낸다", async () => {
    mocks.confirm.mockResolvedValue({ status: "failed", reason: "already_settled", purchase: purchaseOf("other-key") });

    const response = await callReturn("week-deep", "m-1", "?paymentId=pay-1");

    expect(response.headers.get("Location")).toBe("/match/m-1/checkout?pay=failed");
  });
});
