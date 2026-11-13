/**
 * 영어 결과 화면 궁합 안내 줄의 가격이 접속 나라의 궁합 판매 제안을 따르는지 본다.
 * 해외 손님에게 국내 원화 가격("₩1,000")이 보인 결함을 막는다. 판매 불가(EU·영국·해외 결제 꺼짐)는 가격 조각을 떼고 판매 스위치 끔은 이 수정 전 문장 그대로다.
 * 2026-11-01 해외 가격이 엑심베이 US$1.99 에서 KG이니시스 원화 2,900원으로 바뀌었다.
 */
import { describe, expect, it } from "vitest";

import enUi from "@/i18n/en/ui.json";
import koUi from "@/i18n/ko/ui.json";
import { products } from "@crossfate/narrate";

import { resolveSaleOffer, saleContextFor, withOfferPrice, withOfferProduct } from "@/server/global-launch/sale-offer";

function note(
  text: string,
  country: string | null,
  locale: "ko" | "en",
  salesOpen: boolean,
  overseasSales = true,
): string {
  const offer = resolveSaleOffer(saleContextFor({ country, locale, salesOpen, overseasSales }), "match-deep");
  return withOfferPrice(text, offer, locale);
}

describe("영어 결과 화면 궁합 안내 줄의 가격", () => {
  it("en 사전 문장에는 바꿔 끼울 국내 가격 ₩1,000 이 들어 있다", () => {
    expect(enUi.result.matchCtaNote).toContain("₩1,000");
  });

  // 2026-11-01 사용자 결정: 영어 화면은 달러 참고 금액을 앞에 두고 실제 청구 원화를 함께 적는다.
  it("스위치를 켠 US 접속이면 달러 참고와 청구 원화 ₩2,900 을 적고 국내 가격은 남지 않는다", () => {
    const text = note(enUi.result.matchCtaNote, "US", "en", true);
    expect(text).toBe(
      "Send a link and the other person just enters their birthday · Compatibility reading about US$2, charged as ₩2,900",
    );
    expect(text).not.toContain("₩1,000");
  });

  it("스위치를 켠 나라 모름 접속은 영어 판매 제안대로 달러 참고와 ₩2,900 을 적는다", () => {
    expect(note(enUi.result.matchCtaNote, null, "en", true)).toContain("about US$2, charged as ₩2,900");
  });

  // 판매 스위치를 끈 영어 화면(locale_closed)은 지금 운영 문장 그대로다(ADR-0012 2절).
  it.each([
    { label: "스위치를 켠 KR 접속", country: "KR", salesOpen: true, overseasSales: true },
    { label: "판매 스위치를 끈 US 접속", country: "US", salesOpen: false, overseasSales: true },
    { label: "판매 스위치를 끈 DE 접속", country: "DE", salesOpen: false, overseasSales: true },
  ])("$label 은 사전 문장 그대로다", ({ country, salesOpen, overseasSales }) => {
    expect(note(enUi.result.matchCtaNote, country, "en", salesOpen, overseasSales)).toBe(enUi.result.matchCtaNote);
  });

  // 살 수 없는 손님에게 가격을 보이면 살 수 있다고 읽힌다(2026-11-01 영어 문구 검수). 가격 조각만 뗀다.
  it.each([
    { label: "스위치를 켠 DE 접속(판매 불가)", country: "DE", overseasSales: true },
    { label: "스위치를 켠 GB 접속(판매 불가)", country: "GB", overseasSales: true },
    { label: "해외 결제를 끈 US 접속(판매 불가)", country: "US", overseasSales: false },
  ])("$label 은 가격 조각을 뗀다", ({ country, overseasSales }) => {
    const text = note(enUi.result.matchCtaNote, country, "en", true, overseasSales);
    expect(text).toBe("Send a link and the other person just enters their birthday");
    expect(text).not.toContain("₩");
  });

  // 해외 결제를 열기 전 한국어 화면의 해외 접속은 국내 1,000원으로 판다. 안내 줄도 사전 문장 그대로다
  it("한국어 결과에 해외 결제를 끈 US 접속이면 사전 문장 그대로다", () => {
    expect(note(koUi.result.matchCtaNote, "US", "ko", true, false)).toBe(koUi.result.matchCtaNote);
  });

  it("한국어 결과의 안내 줄은 KR·나라 모름 접속과 스위치 끔에서 사전 문장 그대로다", () => {
    expect(note(koUi.result.matchCtaNote, "KR", "ko", true)).toBe(koUi.result.matchCtaNote);
    expect(note(koUi.result.matchCtaNote, null, "ko", true)).toBe(koUi.result.matchCtaNote);
    expect(note(koUi.result.matchCtaNote, "US", "ko", false)).toBe(koUi.result.matchCtaNote);
  });

  // 한국어 결과라도 해외 접속이면 결제 구획이 2,900원으로 판다. 안내 줄도 같은 가격을 적는다.
  it("한국어 결과에 스위치를 켠 US 접속이면 결제 구획과 같은 2,900원을 적는다", () => {
    expect(koUi.result.matchCtaNote).toContain("궁합 풀이 1,000원");
    expect(note(koUi.result.matchCtaNote, "US", "ko", true)).toBe(
      koUi.result.matchCtaNote.replace("궁합 풀이 1,000원", "궁합 풀이 2,900원"),
    );
  });
});

// 성별 고르기 구획은 판매 제안 없이 상품 가격표를 그린다. 해외 접속이면 결제 구획과 같은 가격이어야 한다.
describe("성별 고르기 구획의 상품 가격", () => {
  function product(country: string | null, locale: "ko" | "en", salesOpen: boolean, overseasSales = true) {
    const offer = resolveSaleOffer(saleContextFor({ country, locale, salesOpen, overseasSales }), "luck-deep");
    return withOfferProduct(products(locale)["luck-deep"], offer, locale);
  }

  it("스위치를 켠 US 접속 en 은 달러 참고와 청구 원화 ₩2,900 이다", () => {
    const p = product("US", "en", true);
    expect(p.price).toBe(2900);
    expect(p.priceLabel).toBe("About US$2, charged as ₩2,900 (VAT included)");
  });

  it("스위치를 켠 US 접속 ko 는 달러 없이 2,900원이다", () => {
    expect(product("US", "ko", true).priceLabel).toBe("2,900원 (부가세 포함)");
  });

  it("KR 접속과 스위치 끔은 국내 가격표 그대로다", () => {
    expect(product("KR", "en", true)).toEqual(products("en")["luck-deep"]);
    expect(product("US", "en", false)).toEqual(products("en")["luck-deep"]);
  });
});
