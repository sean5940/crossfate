/**
 * 결제창 요청 값에서 상품 id 와 대상 id 를 읽는 순서를 확인한다 (TASK-18 V2).
 * 읽는 칸은 customData 가 먼저이고 redirectUrl 경로가 그다음이다.
 */

import { describe, expect, it } from "vitest";

import { encodeCustomData } from "@/lib/payment/verify";
import type { PortOneCheckoutParams } from "@/server/payment/checkout-params";

import { readCheckoutTarget } from "../checkout-target";

function checkoutOf(overrides: Partial<PortOneCheckoutParams>): PortOneCheckoutParams {
  return {
    storeId: "store-test",
    channelKey: "channel-test",
    paymentId: "payment-test-1",
    orderName: "시험 상품",
    totalAmount: 1000,
    currency: "KRW",
    redirectUrl: "/api/payment/return/ko/luck-deep/result-1",
    customData: "",
    ...overrides,
  };
}

describe("결제창 요청 값에서 상품·대상 읽기", () => {
  it("customData 에 상품과 대상이 실려 있으면 그 값을 돌려준다", () => {
    const checkout = checkoutOf({ customData: encodeCustomData("luck-deep", "result-a"), redirectUrl: "" });

    expect(readCheckoutTarget(checkout)).toEqual({ productId: "luck-deep", targetId: "result-a" });
  });

  it("customData 가 비어 있으면 redirectUrl 경로에서 읽고 인코딩된 대상 id 는 푼다", () => {
    const checkout = checkoutOf({
      customData: "",
      redirectUrl: `/api/payment/return/ko/luck-deep/${encodeURIComponent("a/b")}`,
    });

    expect(readCheckoutTarget(checkout)).toEqual({ productId: "luck-deep", targetId: "a/b" });
  });

  it("redirectUrl 이 절대 주소여도 경로에서 상품과 대상을 읽는다", () => {
    const checkout = checkoutOf({
      customData: "",
      redirectUrl: "https://crossfate.app/api/payment/return/ko/luck-deep/result-abs",
    });

    expect(readCheckoutTarget(checkout)).toEqual({ productId: "luck-deep", targetId: "result-abs" });
  });

  it("customData 가 깨진 글자이고 redirectUrl 도 없으면 상품과 대상이 모두 null 이다", () => {
    const { redirectUrl: _omitted, ...withoutRedirect } = checkoutOf({ customData: "{깨진" });

    expect(readCheckoutTarget(withoutRedirect)).toEqual({ productId: null, targetId: null });
  });

  it("customData 와 redirectUrl 이 서로 다른 대상을 가리키면 customData 쪽을 돌려준다", () => {
    const checkout = checkoutOf({
      customData: encodeCustomData("luck-deep", "from-custom"),
      redirectUrl: "/api/payment/return/ko/luck-deep/from-redirect",
    });

    expect(readCheckoutTarget(checkout).targetId).toBe("from-custom");
  });
});
