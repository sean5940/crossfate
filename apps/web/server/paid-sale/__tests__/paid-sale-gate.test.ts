import { describe, expect, it } from "vitest";
import {
  PAID_LOCALE_CLOSED,
  isPaidSaleOpen,
  paidCheckoutRejection,
  shouldOmitPaidOffer,
} from "../paid-sale-gate";

describe("유료 판매 판정", () => {
  it("스위치를 넘기지 않으면 언어가 한국어일 때만 유료 판매가 열려 있다", () => {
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

describe("해외 판매 스위치를 켠 유료 판매 판정", () => {
  it("스위치를 켜면 한국어와 영어만 열고 다른 언어는 닫혀 있다", () => {
    expect(isPaidSaleOpen("ko", true)).toBe(true);
    expect(isPaidSaleOpen("en", true)).toBe(true);
    expect(isPaidSaleOpen("ja", true)).toBe(false);
    expect(isPaidSaleOpen("", true)).toBe(false);
  });

  it("스위치를 끈 값은 인자를 뺀 것과 같다", () => {
    for (const locale of ["ko", "en", "ja", ""]) {
      expect(isPaidSaleOpen(locale, false)).toBe(isPaidSaleOpen(locale));
    }
  });

  it("스위치를 켠 영어 화면은 구매하지 않았어도 유료 안내를 그린다", () => {
    expect(shouldOmitPaidOffer("en", false, true)).toBe(false);
    expect(shouldOmitPaidOffer("en", false, false)).toBe(true);
    expect(shouldOmitPaidOffer("ja", false, true)).toBe(true);
  });

  it("스위치를 켠 영어 결제 시작은 거절하지 않고 끈 영어와 다른 언어는 거절한다", () => {
    expect(paidCheckoutRejection("en", true)).toBeNull();
    expect(paidCheckoutRejection("en", false)).toEqual({ error: PAID_LOCALE_CLOSED });
    expect(paidCheckoutRejection("ja", true)).toEqual({ error: PAID_LOCALE_CLOSED });
    expect(paidCheckoutRejection(null, true)).toEqual({ error: PAID_LOCALE_CLOSED });
    expect(paidCheckoutRejection(new File([], "en"), true)).toEqual({ error: PAID_LOCALE_CLOSED });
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
