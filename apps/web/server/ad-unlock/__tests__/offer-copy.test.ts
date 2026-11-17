// @vitest-environment node
import { products } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import enUi from "@/i18n/en/ui.json";
import koUi from "@/i18n/ko/ui.json";

import { adOfferIncludes, withoutPriceSegments } from "../offer-copy";

const PAY_WORDS = ["결제", "pay", "purchase"];

describe("adOfferIncludes", () => {
  it("궁합 풀이 목록을 넘기면 마지막 줄 하나만 빠진 목록이 나온다", () => {
    expect(adOfferIncludes("match-deep", ["첫 줄", "둘째 줄", "마지막 줄"])).toEqual(["첫 줄", "둘째 줄"]);
  });

  it("한 줄짜리 궁합 풀이 목록을 넘기면 빈 목록이 나온다", () => {
    expect(adOfferIncludes("match-deep", ["하나뿐인 줄"])).toEqual([]);
  });

  it("인생 흐름 리포트 목록을 넘기면 줄이 하나도 빠지지 않는다", () => {
    expect(adOfferIncludes("luck-deep", ["첫 줄", "마지막 줄"])).toEqual(["첫 줄", "마지막 줄"]);
  });

  it("한국어·영어 두 상품의 광고 카드 목록 어디에도 결제를 말하는 낱말이 없다", () => {
    const found = (["ko", "en"] as const).flatMap((locale) =>
      (["luck-deep", "match-deep"] as const).flatMap((product) =>
        adOfferIncludes(product, products(locale)[product].includes)
          .filter((line) => PAY_WORDS.some((word) => line.toLowerCase().includes(word)))
          .map((line) => `${locale} ${product}: ${line}`),
      ),
    );
    expect(found).toEqual([]);
  });
});

describe("withoutPriceSegments", () => {
  it("구분점 없이 가격만 있는 글을 넘기면 빈 문자열이 나온다", () => {
    expect(withoutPriceSegments("궁합 풀이 1,000원")).toBe("");
  });

  it("가격 조각이 가운데 끼어 있으면 그 조각만 빠지고 앞뒤 조각이 구분점으로 다시 이어진다", () => {
    expect(withoutPriceSegments("앞 조각 · 가격 1,000원 · 뒤 조각")).toBe("앞 조각 · 뒤 조각");
  });

  it("결과 화면 궁합 안내 줄에서 한국어 원화와 영어 원화 기호 가격 조각이 빠진다", () => {
    expect([withoutPriceSegments(koUi.result.matchCtaNote), withoutPriceSegments(enUi.result.matchCtaNote)]).toEqual([
      "링크를 보내면 상대는 생년월일만 넣으면 돼요",
      "Send a link and the other person just enters their birthday",
    ]);
  });
});
