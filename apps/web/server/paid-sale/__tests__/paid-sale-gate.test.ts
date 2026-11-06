import { describe, expect, it } from "vitest";
import {
  PAID_LOCALE_CLOSED,
  isPaidSaleOpen,
  paidCheckoutRejection,
  shouldOmitPaidOffer,
} from "../paid-sale-gate";
import { isPaidSaleOpenFor, paidEntryOpenForLocale, saleContextFor } from "@/server/global-launch/sale-offer";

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

describe("판매 스위치와의 경계(ADR-0012 2절)", () => {
  it("판매 스위치가 꺼진 정적 페이지 결제 진입은 ADR-0021 판정과 같고 켜면 en·ko 모두 연다", () => {
    for (const locale of ["ko", "en"] as const) {
      expect(paidEntryOpenForLocale(locale, false), `${locale} 끔`).toBe(isPaidSaleOpen(locale));
      expect(paidEntryOpenForLocale(locale, true), `${locale} 켬`).toBe(true);
    }
  });

  it("판매 스위치를 켠 영어 화면은 판매 제안이 sell 일 때만 판다", () => {
    const ctx = (country: string, salesOpen: boolean) =>
      saleContextFor({ country, locale: "en", salesOpen, overseasSales: true });
    expect(isPaidSaleOpenFor(ctx("US", true), "luck-deep")).toBe(true);
    expect(isPaidSaleOpenFor(ctx("KR", true), "match-deep")).toBe(true);
    expect(isPaidSaleOpenFor(ctx("DE", true), "luck-deep")).toBe(false);
    expect(isPaidSaleOpenFor(ctx("US", false), "luck-deep")).toBe(false);
    expect(isPaidSaleOpenFor(ctx("KR", false), "luck-deep")).toBe(false);
  });

  it("판매 스위치를 꺼도 한국어 화면은 EU·영국을 포함한 어느 나라에서도 판다", () => {
    for (const country of ["KR", "US", "DE", "GB"]) {
      const ctx = saleContextFor({ country, locale: "ko", salesOpen: false });
      expect(isPaidSaleOpenFor(ctx, "luck-deep"), country).toBe(true);
    }
  });

  it("결제 시작 거절은 스위치를 받지 않고 한국어만 지나간다", () => {
    expect(paidCheckoutRejection("ko")).toBeNull();
    expect(paidCheckoutRejection("en")).toEqual({ error: PAID_LOCALE_CLOSED });
    expect(paidCheckoutRejection("ja")).toEqual({ error: PAID_LOCALE_CLOSED });
    expect(paidCheckoutRejection(new File([], "ko"))).toEqual({ error: PAID_LOCALE_CLOSED });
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
