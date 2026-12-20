import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getPaymentWindowOpener } from "@/components/global-launch/payment-window";
import type { PortOneCheckoutParams } from "@/server/payment/checkout-params";

const requestPayment = vi.fn();
// 결제창 스크립트 불러오기(ADR-0069 2.8 뒤 npm 패키지 대신 쓰는 것)를 대신해 `requestPayment` 인자를 받는다.
vi.mock("@/components/payment/portone-loader", () => ({
  loadPortOne: async () => ({ requestPayment: (request: unknown) => requestPayment(request) }),
}));

const DOMESTIC: PortOneCheckoutParams = {
  storeId: "store-1",
  channelKey: "channel-kr",
  paymentId: "pay-1",
  orderName: "올해 풀이",
  totalAmount: 4900,
  currency: "KRW",
  redirectUrl: "/api/payment/return/ko/luck-deep/abc",
  payMethod: "CARD",
  customData: JSON.stringify({ productId: "luck-deep", targetId: "abc" }),
  customer: { fullName: "홍길동", phoneNumber: "01012345678", email: "a@b.kr" },
};

const GLOBAL: PortOneCheckoutParams = {
  storeId: "store-1",
  channelKey: "channel-global",
  paymentId: "pay-2",
  orderName: "Deep reading",
  totalAmount: 1.99,
  currency: "USD",
  locale: "EN_US",
  redirectUrl: "/api/payment/return/en/luck-deep/abc",
  customData: "",
};

describe("포트원 결제창 어댑터", () => {
  beforeEach(() => {
    requestPayment.mockReset();
    vi.stubGlobal("location", { origin: "https://crossfate.test" });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("결제창이 오류 없이 닫히면 결제 아이디를 담아 결제 완료로 돌려준다", async () => {
    requestPayment.mockResolvedValue({ transactionType: "PAYMENT", txId: "tx", paymentId: "pay-1" });

    await expect(getPaymentWindowOpener().open(DOMESTIC)).resolves.toEqual({ kind: "paid", paymentId: "pay-1" });
  });

  // 취소 코드와 그 밖의 코드는 화면 안내가 같아 로그에서만 갈린다.
  it("손님이 결제창을 닫으면 취소로 돌려준다", async () => {
    requestPayment.mockResolvedValue({ transactionType: "PAYMENT", txId: "tx", paymentId: "pay-1", code: "PAY_PROCESS_CANCELED" });

    await expect(getPaymentWindowOpener().open(DOMESTIC)).resolves.toEqual({ kind: "cancelled" });
  });

  it("취소가 아닌 오류 코드가 오면 그 코드를 담아 실패로 돌려준다", async () => {
    requestPayment.mockResolvedValue({ transactionType: "PAYMENT", txId: "tx", paymentId: "pay-1", code: "FAILURE_TYPE_PG" });

    await expect(getPaymentWindowOpener().open(DOMESTIC)).resolves.toEqual({ kind: "failed", code: "FAILURE_TYPE_PG" });
  });

  it("응답이 없으면 모바일 결제창으로 넘어간 것이라 결과를 내지 않는다", async () => {
    requestPayment.mockResolvedValue(undefined);
    const settled = vi.fn();

    void getPaymentWindowOpener().open(DOMESTIC).then(settled);
    // SDK 를 동적 import 로 불러와 부하가 걸리면 호출이 늦다. 고정 대기 대신 호출을 기다리고
    // 그 뒤 몇 틱을 더 흘려 응답 처리가 끝났는데도 결과를 내지 않는지 본다.
    await vi.waitFor(() => expect(requestPayment).toHaveBeenCalledTimes(1));
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(requestPayment).toHaveBeenCalledTimes(1);
    expect(settled).not.toHaveBeenCalled();
  });

  it("국내 요청은 기존 결제 폼과 같은 칸을 담고 복귀 주소 앞에 접속 주소를 붙인다", async () => {
    requestPayment.mockResolvedValue(undefined);

    void getPaymentWindowOpener().open(DOMESTIC);
    await vi.waitFor(() => expect(requestPayment).toHaveBeenCalledTimes(1));

    expect(requestPayment).toHaveBeenCalledWith(
      expect.objectContaining({
        currency: "KRW",
        payMethod: "CARD",
        customData: { productId: "luck-deep", targetId: "abc" },
        customer: DOMESTIC.customer,
        redirectUrl: "https://crossfate.test/api/payment/return/ko/luck-deep/abc",
      }),
    );
  });

  it("해외 요청은 구매자 정보와 결제 부가 데이터 없이 언어와 달러를 담는다", async () => {
    requestPayment.mockResolvedValue(undefined);

    void getPaymentWindowOpener().open(GLOBAL);
    await vi.waitFor(() => expect(requestPayment).toHaveBeenCalledTimes(1));

    const request = requestPayment.mock.calls[0]?.[0];
    expect(request).toMatchObject({ currency: "USD", locale: "EN_US", totalAmount: 1.99 });
    expect(request.customData).toBeUndefined();
    expect(request.customer).toBeUndefined();
  });
});
