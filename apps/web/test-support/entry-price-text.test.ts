// @vitest-environment node
import { describe, expect, it } from "vitest";

import { amountOfPriceCell, priceInEntryLabel } from "./entry-price-text";

const KO_TEMPLATE = "10년 단위 인생 흐름 상세 보기 ({price})";

describe("진입 글에서 금액 글 읽기", () => {
  it("틀의 앞뒤 글과 맞는 진입 글이면 괄호를 뺀 금액 글을 낸다", () => {
    expect(priceInEntryLabel(KO_TEMPLATE, "10년 단위 인생 흐름 상세 보기 (1,000원)")).toBe("1,000원");
  });

  it("틀에 {price} 표시가 없으면 null 이다", () => {
    expect(priceInEntryLabel("See your life flow in 10-year steps", "See your life flow in 10-year steps")).toBeNull();
  });

  it("글이 틀의 앞뒤 글과 맞지 않으면 null 이다", () => {
    expect(priceInEntryLabel(KO_TEMPLATE, "다른 문구 (1,000원)")).toBeNull();
  });

  it("글이 틀의 앞뒤 글을 겹쳐야 맞는 길이면 null 이다", () => {
    expect(priceInEntryLabel("가나{price}나다", "가나다")).toBeNull();
  });
});

describe("결제 화면 가격 칸 글에서 금액 글 떼기", () => {
  it("국내 한국어 칸은 끝의 괄호를 뗀다", () => {
    expect(amountOfPriceCell("1,000원 (부가세 포함)")).toBe("1,000원");
  });

  it("국내 밖 한국어 칸은 첫 가운뎃점 뒤의 꼬리를 뗀다", () => {
    expect(amountOfPriceCell("2,900원 · 한 번만 결제")).toBe("2,900원");
  });

  it("국내 영어 칸은 첫 가운뎃점 뒤의 꼬리를 뗀다", () => {
    expect(amountOfPriceCell("₩1,000 · One-time payment")).toBe("₩1,000");
  });

  it("국내 밖 영어 칸은 달러 참고와 원화 청구를 함께 남긴다", () => {
    expect(amountOfPriceCell("About US$2, charged as ₩2,900 · One-time payment")).toBe("About US$2, charged as ₩2,900");
  });

  it("엔티티로 적힌 공백도 풀어서 끝의 괄호를 뗀다", () => {
    expect(amountOfPriceCell("1,000원&#32;(부가세 포함)")).toBe("1,000원");
  });

  it("칸이 없으면 null 이다", () => {
    expect(amountOfPriceCell(null)).toBeNull();
  });
});
