/**
 * 영어 결과 화면 궁합 안내 줄의 가격이 접속 나라의 궁합 판매 제안을 따르는지 본다.
 * 해외 손님에게 국내 원화 가격("₩1,000")이 보인 결함을 막는다. 판매 불가(EU·영국·해외 결제 꺼짐)와 스위치 끔은 이 수정 전 문장 그대로다.
 * 2026-11-01 해외 가격이 엑심베이 US$1.99 에서 KG이니시스 원화 2,900원으로 바뀌었다.
 */
import { describe, expect, it } from "vitest";

import enUi from "@/i18n/en/ui.json";
import koUi from "@/i18n/ko/ui.json";
import { resolveSaleOffer, saleContextFor, withOfferPrice } from "@/server/global-launch/sale-offer";

function note(
  text: string,
  country: string | null,
  locale: "ko" | "en",
  globalLaunch: boolean,
  overseasSales = true,
): string {
  const offer = resolveSaleOffer(saleContextFor({ country, locale, globalLaunch, overseasSales }), "match-deep");
  return withOfferPrice(text, offer, locale);
}

describe("영어 결과 화면 궁합 안내 줄의 가격", () => {
  it("en 사전 문장에는 바꿔 끼울 국내 가격 ₩1,000 이 들어 있다", () => {
    expect(enUi.result.matchCtaNote).toContain("₩1,000");
  });

  it("스위치를 켠 US 접속이면 ₩2,900 을 적고 국내 가격은 남지 않는다", () => {
    const text = note(enUi.result.matchCtaNote, "US", "en", true);
    expect(text).toBe("Send a link and the other person just enters their birthday · Compatibility reading ₩2,900");
    expect(text).not.toContain("₩1,000");
  });

  it("스위치를 켠 나라 모름 접속은 영어 판매 제안대로 ₩2,900 을 적는다", () => {
    expect(note(enUi.result.matchCtaNote, null, "en", true)).toContain("₩2,900");
  });

  it.each([
    { label: "스위치를 켠 KR 접속", country: "KR", globalLaunch: true, overseasSales: true },
    { label: "스위치를 켠 DE 접속(판매 불가)", country: "DE", globalLaunch: true, overseasSales: true },
    { label: "스위치를 켠 GB 접속(판매 불가)", country: "GB", globalLaunch: true, overseasSales: true },
    { label: "스위치를 끈 US 접속", country: "US", globalLaunch: false, overseasSales: true },
    { label: "해외 결제를 끈 US 접속(판매 불가)", country: "US", globalLaunch: true, overseasSales: false },
  ])("$label 은 사전 문장 그대로다", ({ country, globalLaunch, overseasSales }) => {
    expect(note(enUi.result.matchCtaNote, country, "en", globalLaunch, overseasSales)).toBe(enUi.result.matchCtaNote);
  });

  it("한국어 결과의 안내 줄은 KR·나라 모름 접속과 스위치 끔에서 사전 문장 그대로다", () => {
    expect(note(koUi.result.matchCtaNote, "KR", "ko", true)).toBe(koUi.result.matchCtaNote);
    expect(note(koUi.result.matchCtaNote, null, "ko", true)).toBe(koUi.result.matchCtaNote);
    expect(note(koUi.result.matchCtaNote, "US", "ko", false)).toBe(koUi.result.matchCtaNote);
  });

  // 한국어 결과라도 해외 접속이면 결제 구획이 2,900원으로 판다. 안내 줄도 같은 가격을 적는다.
  it("한국어 결과에 스위치를 켠 US 접속이면 결제 구획과 같은 2,900원을 적는다", () => {
    expect(note(koUi.result.matchCtaNote, "US", "ko", true)).toBe("링크를 보내면 상대는 생일만 넣으면 돼요 · 궁합 풀이 2,900원");
  });
});
