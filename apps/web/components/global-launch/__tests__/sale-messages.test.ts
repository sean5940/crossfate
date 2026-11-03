import { products } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { getSaleMessages, SALE_MESSAGES_EN, SALE_MESSAGES_KO } from "../sale-messages";

describe("판매 문구", () => {
  it("영어 판매 문구는 화면 명세 3절 값과 글자 그대로 같다", () => {
    expect(SALE_MESSAGES_EN).toEqual({
      productName: { "luck-deep": "Life Flow In Depth", "match-deep": "Compatibility In Depth" },
      buyButton: "Get the full reading",
      matchBuyButton: "Get the full compatibility reading",
      unavailableNotice:
        "Paid readings aren't available for purchase in your country. Your free reading is still fully available.",
    });
  });

  it("한국어 결제 불가 안내는 화면 명세 값과 같다", () => {
    expect(SALE_MESSAGES_KO.unavailableNotice).toBe(
      "지금 계신 나라에서는 유료 상품을 살 수 없어요. 무료 결과는 그대로 볼 수 있어요.",
    );
  });

  it("한국어 상품 이름은 상품 가격표의 한국어 이름과 같다", () => {
    const catalog = products("ko");
    expect(SALE_MESSAGES_KO.productName).toEqual({
      "luck-deep": catalog["luck-deep"].name,
      "match-deep": catalog["match-deep"].name,
    });
  });

  it("영어 화면은 영어 문구를 받고 한국어 화면은 한국어 문구를 받는다", () => {
    expect(getSaleMessages("en")).toBe(SALE_MESSAGES_EN);
    expect(getSaleMessages("ko")).toBe(SALE_MESSAGES_KO);
  });
});
