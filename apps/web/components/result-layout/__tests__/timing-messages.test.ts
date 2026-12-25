/**
 * luck-deep 진입 문구 틀 채우기와 진입 금액 글을 본다.
 * 금액 글은 판매 제안에서만 오고 문구 사전이나 언어 판 가격표를 읽지 않는다.
 */

import { products } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import {
  getTimingMessages,
  luckDeepEntryLabel,
  luckDeepEntryPriceLabel,
  TIMING_MESSAGES_EN,
  TIMING_MESSAGES_KO,
} from "@/components/result-layout/timing-messages";
import {
  formatPrice,
  formatPriceLine,
  resolveSaleOffer,
  saleContextFor,
  type SaleOffer,
} from "@/server/global-launch/sale-offer";

type SellOffer = Extract<SaleOffer, { kind: "sell" }>;

function luckDeepSellOffer(country: string): SellOffer {
  const offer = resolveSaleOffer(
    saleContextFor({ country, locale: "ko", salesOpen: true, overseasSales: true }),
    "luck-deep",
  );
  if (offer.kind !== "sell") throw new Error(`${country} 접속이 판매 제안이 아니다: ${offer.reason}`);
  return offer;
}

describe("진입 문구 틀 채우기", () => {
  it("로캘이 ko 이고 금액 글이 있으면 괄호 안에 금액 글이 들어간다", () => {
    expect(luckDeepEntryLabel("ko", "2,900원")).toBe("10년 단위 인생 흐름 상세 보기 (2,900원)");
  });

  it("로캘이 ko 이고 금액 글이 null 이면 빈 괄호 없이 머리 글만 나온다", () => {
    expect(luckDeepEntryLabel("ko", null)).toBe("10년 단위 인생 흐름 상세 보기");
  });

  it("로캘이 en 이면 금액 글이 있어도 가격 없는 글이 그대로 나온다", () => {
    expect(luckDeepEntryLabel("en", "2,900원")).toBe("See your life flow in 10-year steps");
  });

  it("번역한 로캘은 그 언어 틀이 나오고 화면이 없는 로캘은 영어 틀이 나온다", () => {
    for (const locale of ["ja", "zh-hant", "th", "vi"] as const) {
      const { entryLabel } = getTimingMessages(locale);
      expect(entryLabel, locale).not.toBe("");
      expect(entryLabel, locale).not.toBe(TIMING_MESSAGES_EN.entryLabel);
      expect(entryLabel, locale).not.toMatch(/[가-힣]/);
    }
    expect(getTimingMessages("id" as never)).toBe(TIMING_MESSAGES_EN);
  });

  it("로캘 자리에 Object.prototype 키 toString 이 오면 사전이 새지 않고 영어 틀이 나온다", () => {
    expect(getTimingMessages("toString" as never)).toBe(TIMING_MESSAGES_EN);
  });
});

describe("진입 금액 글", () => {
  it("국내 접속의 ko 판매 제안이면 결제 화면 가격 표기와 같은 금액 글이 나온다", () => {
    const offer = luckDeepSellOffer("KR");

    const label = luckDeepEntryPriceLabel(offer, "ko");

    expect(label).toBe(formatPrice(offer.currency, offer.amount, "ko"));
    expect(products("ko")["luck-deep"].priceLabel.startsWith(label)).toBe(true);
  });

  it("국내 밖 접속의 ko 판매 제안이면 가격 줄이 시작하는 금액 글이 나온다", () => {
    const offer = luckDeepSellOffer("US");

    const label = luckDeepEntryPriceLabel(offer, "ko");

    expect(label).toBe(formatPrice(offer.currency, offer.amount, "ko"));
    expect(formatPriceLine(offer, "ko")?.startsWith(label)).toBe(true);
  });

  it("같은 상품이라도 국내 접속과 국내 밖 접속의 금액 글이 서로 다르다", () => {
    expect(luckDeepEntryPriceLabel(luckDeepSellOffer("KR"), "ko")).not.toBe(
      luckDeepEntryPriceLabel(luckDeepSellOffer("US"), "ko"),
    );
  });

  it("금액 글에는 괄호가 들어 있지 않아 틀의 괄호와 겹치지 않는다", () => {
    const labels = [luckDeepSellOffer("KR"), luckDeepSellOffer("US")].map((offer) =>
      luckDeepEntryPriceLabel(offer, "ko"),
    );

    expect(labels.filter((label) => /[()]/.test(label))).toEqual([]);
  });
});
