import { describe, expect, it } from "vitest";
import {
  PAID_LOCALE_CLOSED,
  isPaidSaleOpen,
  paidCheckoutRejection,
  shouldOmitPaidOffer,
} from "../paid-sale-gate";

describe("유료 판매 판정", () => {
  it("언어가 한국어일 때만 유료 판매가 열려 있다", () => {
    expect(isPaidSaleOpen("ko")).toBe(true);
    expect(isPaidSaleOpen("en")).toBe(false);
    expect(isPaidSaleOpen("ja")).toBe(false);
    expect(isPaidSaleOpen("")).toBe(false);
  });

  it("영어 화면에서 구매하지 않았으면 유료 안내를 뺀다", () => {
    expect(shouldOmitPaidOffer("en", false)).toBe(true);
  });

  it("영어 화면이어도 이미 산 사람에게는 유료 안내를 빼지 않는다", () => {
    expect(shouldOmitPaidOffer("en", true)).toBe(false);
  });

  it("한국어 화면에서는 구매 여부와 상관없이 유료 안내를 빼지 않는다", () => {
    expect(shouldOmitPaidOffer("ko", false)).toBe(false);
    expect(shouldOmitPaidOffer("ko", true)).toBe(false);
  });
});

describe("결제 시작 거절", () => {
  it("언어 칸이 한국어면 거절하지 않는다", () => {
    expect(paidCheckoutRejection("ko")).toBeNull();
  });

  it("언어 칸이 영어면 paid_locale_closed 로 거절한다", () => {
    expect(paidCheckoutRejection("en")).toEqual({ error: "paid_locale_closed" });
  });

  it("언어 칸이 빈 문자열·null·undefined 이면 거절한다", () => {
    expect(paidCheckoutRejection("")).toEqual({ error: PAID_LOCALE_CLOSED });
    expect(paidCheckoutRejection(null)).toEqual({ error: PAID_LOCALE_CLOSED });
    expect(paidCheckoutRejection(undefined)).toEqual({ error: PAID_LOCALE_CLOSED });
  });

  it("언어 칸이 파일이면 거절한다", () => {
    expect(paidCheckoutRejection(new File([], "x"))).toEqual({ error: PAID_LOCALE_CLOSED });
  });
});
