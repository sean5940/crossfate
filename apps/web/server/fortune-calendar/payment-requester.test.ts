import { afterEach, describe, expect, it, vi } from "vitest";

import { readPaymentConfig } from "@/lib/payment/env";
import type { PaymentConfig } from "@/lib/payment/config";

import { getPaymentRequester } from "./payment-requester";

vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/payment/env", () => ({ readPaymentConfig: vi.fn() }));

const INPUT = { orderId: "aB3_-xYz", amount: 1000, orderName: "운세 달력 이번 주 상세", returnPath: "/ko/match/m1" };

function useConfig(config: PaymentConfig) {
  vi.mocked(readPaymentConfig).mockReturnValue(config);
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.mocked(readPaymentConfig).mockReset();
});

describe("단건 결제 요청기", () => {
  it("포트원 모드에서 요청하면 주문 id 가 결제 id 로, 금액이 결제 금액으로, 설정의 상점·채널이 담긴 결제창 값이 나온다", async () => {
    useConfig({
      mode: "portone",
      apiSecret: "s",
      webhookSecret: "w",
      storeId: "store-1",
      channelKey: "channel-1",
      channelType: "LIVE",
    });

    const checkout = await getPaymentRequester().requestSinglePayment(INPUT);

    expect(checkout).toEqual({
      storeId: "store-1",
      channelKey: "channel-1",
      paymentId: "aB3_-xYz",
      orderName: "운세 달력 이번 주 상세",
      totalAmount: 1000,
      customData: "",
      orderId: "aB3_-xYz",
    });
  });

  it("개발용 결제 모드에서 요청하면 개발용 모드라고 밝힌 오류가 난다", async () => {
    useConfig({ mode: "dev" });

    await expect(getPaymentRequester().requestSinglePayment(INPUT)).rejects.toThrow("개발용 결제 모드");
  });

  it("설정이 불완전한 모드에서 요청하면 빠진 설정 이름을 밝힌 오류가 난다", async () => {
    useConfig({ mode: "misconfigured", missing: ["PORTONE_STORE_ID", "PORTONE_CHANNEL_KEY"] });

    await expect(getPaymentRequester().requestSinglePayment(INPUT)).rejects.toThrow(
      "PORTONE_STORE_ID, PORTONE_CHANNEL_KEY",
    );
  });

  it("주문 id 에 한글이 들어 있으면 설정을 읽기 전에 오류가 난다", async () => {
    await expect(getPaymentRequester().requestSinglePayment({ ...INPUT, orderId: "주문-1" })).rejects.toThrow("ASCII");
    expect(readPaymentConfig).not.toHaveBeenCalled();
  });

  it("요청하면 전역 fetch 를 한 번도 부르지 않는다", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    useConfig({
      mode: "portone",
      apiSecret: "s",
      webhookSecret: "w",
      storeId: "store-1",
      channelKey: "channel-1",
      channelType: "TEST",
    });

    await getPaymentRequester().requestSinglePayment(INPUT);

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("요청기의 메서드는 단건 결제 요청 하나뿐이다", () => {
    expect(Object.keys(getPaymentRequester())).toEqual(["requestSinglePayment"]);
  });
});
