import { describe, expect, it } from "vitest";

import {
  CHECKOUT_FOLDED_SENTENCES_KO,
  CHECKOUT_FOLD_MESSAGES_EN,
  CHECKOUT_FOLD_MESSAGES_KO,
  CHECKOUT_RESTRICTION_SENTENCE_KO,
  OPEN_STEP_CHECKOUT_MESSAGES_EN,
  OPEN_STEP_CHECKOUT_MESSAGES_KO,
  getCheckoutFoldMessages,
  splitWithdrawalNotice,
} from "../checkout-messages";

describe("splitWithdrawalNotice", () => {
  it("문장이 둘인 한국어 청약철회 안내를 나누면 앞 문장과 제한 사실 문장이 나온다", () => {
    const { beforeOpen, restriction } = splitWithdrawalNotice(OPEN_STEP_CHECKOUT_MESSAGES_KO.withdrawalNotice);
    expect(restriction).toBe("열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다.");
    expect(beforeOpen.endsWith("환불해 드립니다.")).toBe(true);
  });

  it("영어 청약철회 안내를 나눠 공백 하나로 이으면 원문이 된다", () => {
    const text = OPEN_STEP_CHECKOUT_MESSAGES_EN.withdrawalNotice;
    const { beforeOpen, restriction } = splitWithdrawalNotice(text);
    expect(`${beforeOpen} ${restriction}`).toBe(text);
  });

  it("마침표 뒤 공백이 없는 한 문장을 나누면 오류가 난다", () => {
    expect(() => splitWithdrawalNotice("마침표가 없는 한 문장")).toThrow();
  });
});

describe("접힌 문장 목록", () => {
  it("제공 방법 문장 둘, 청약철회 앞 문장, 누구나 열기 고지 순서로 네 문장이다", () => {
    expect(CHECKOUT_FOLDED_SENTENCES_KO).toEqual([
      "결제가 확인되면 이 화면에 리포트 목차와 열어보기 버튼이 보입니다.",
      "열어보기를 눌러야 리포트 본문이 열리며, 그때 리포트 제공이 시작됩니다.",
      "열어보기를 누르기 전에는 결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지 문의하시면 결제 금액 전액을 환불해 드립니다.",
      "결제가 확인되면 이 결과 링크를 가진 사람은 누구나 어느 브라우저에서나 열어보기를 누를 수 있으며, 누가 열든 그때부터 단순 변심으로는 환불할 수 없습니다.",
    ]);
  });

  it("제한 사실 문장 상수는 접힌 문장 목록에 들어 있지 않다", () => {
    expect(CHECKOUT_FOLDED_SENTENCES_KO).not.toContain(CHECKOUT_RESTRICTION_SENTENCE_KO);
  });
});

describe("getCheckoutFoldMessages", () => {
  it("사전에 없는 로캘이나 객체 기본 속성 이름을 넘기면 한국어 접힘 문구가 나온다", () => {
    expect(getCheckoutFoldMessages("xx")).toBe(CHECKOUT_FOLD_MESSAGES_KO);
    expect(getCheckoutFoldMessages("toString")).toBe(CHECKOUT_FOLD_MESSAGES_KO);
  });

  it("한국어 접힘 문구 여섯 칸이 모두 채워져 있다", () => {
    expect(CHECKOUT_FOLD_MESSAGES_KO).toEqual({
      foldOpen: "결제 전 안내 더 보기",
      foldClose: "결제 전 안내 접기",
      deliveryMethodHeading: "상품 제공 방법",
      withdrawalHeading: "청약철회 안내",
      anyoneOpensHeading: "누가 열 수 있나요",
      refundLink: "환불 정책 보기",
    });
  });

  it("영어 로캘은 한글이 없는 영어 접힘 문구를 받고 청약철회 안내 칸은 원문 전체를 둔다", () => {
    const en = getCheckoutFoldMessages("en");
    expect(en).toBe(CHECKOUT_FOLD_MESSAGES_EN);
    const texts = [en.foldOpen, en.foldClose, en.deliveryMethodHeading, en.withdrawalHeading, en.anyoneOpensHeading, en.refundLink];
    for (const text of texts) {
      expect(text.trim(), "빈 칸").not.toBe("");
      expect(/[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(text), `한글이 든 영어 문구: ${text}`).toBe(false);
    }
    expect(en.keepFullWithdrawalNotice).toBe(true);
    expect(CHECKOUT_FOLD_MESSAGES_KO.keepFullWithdrawalNotice).toBeUndefined();
  });
});
