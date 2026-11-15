/**
 * 결제 화면 법 고지 판 고르기와 해요체 끝맺음 판정을 본다.
 * 판 시각 경계(시행 시각 그 자체와 1ms 전), 고를 판이 없는 이른 시각, 로캘에 따른 갈래, 끝 부호를 뗀 끝 글자 판정이다.
 */

import { describe, expect, it } from "vitest";

import { OPEN_STEP_CHECKOUT_MESSAGES_EN } from "../checkout-messages";
import {
  CHECKOUT_LEGAL_MESSAGES_HAEYO_KO,
  HAEYO_EDITION_LIVE_AT,
  checkoutLegalEditionAt,
  consentEditionAt,
  endsWithHaeyo,
  getCheckoutLegalMessages,
} from "../legal-editions";

const HAEYO_LIVE_MS = Date.parse(HAEYO_EDITION_LIVE_AT);

describe("법 고지 판 고르기", () => {
  it("시각이 새 판 시행 시각과 같으면 새 판을 고른다", () => {
    expect(checkoutLegalEditionAt(new Date(HAEYO_LIVE_MS)).id).toBe("haeyo-2026");
  });

  it("시각이 새 판 시행 시각보다 1ms 이르면 첫 판을 고른다", () => {
    expect(checkoutLegalEditionAt(new Date(HAEYO_LIVE_MS - 1)).id).toBe("open-to-unlock");
  });

  it("시각이 첫 판 시행 시각보다도 이르면 첫 판을 고른다", () => {
    expect(checkoutLegalEditionAt(new Date("1960-01-01T00:00:00+09:00")).id).toBe("open-to-unlock");
  });

  it("동의 체크 시각이 새 판 시행 시각이면 새 판으로, 1ms 이르면 첫 판으로 읽힌다", () => {
    expect(consentEditionAt(new Date(HAEYO_LIVE_MS)), "시행 시각").toBe("haeyo-2026");
    expect(consentEditionAt(new Date(HAEYO_LIVE_MS - 1)), "1ms 전").toBe("open-to-unlock");
  });
});

describe("로캘별 법 고지 문구", () => {
  it("한국어는 새 판 시행 뒤 시각에 그 상품의 해요체 문구를 낸다", () => {
    expect(getCheckoutLegalMessages("ko", "match-deep", new Date(HAEYO_LIVE_MS))).toBe(
      CHECKOUT_LEGAL_MESSAGES_HAEYO_KO["match-deep"],
    );
  });

  it("영어는 새 판 시행 뒤 시각에도 첫 판 영어 문구를 낸다", () => {
    expect(getCheckoutLegalMessages("en", "luck-deep", new Date(HAEYO_LIVE_MS))).toBe(OPEN_STEP_CHECKOUT_MESSAGES_EN);
  });
});

describe("해요체 끝맺음 판정", () => {
  it("끝 부호를 떼고 「요」 로 끝나는 문장은 해요체로 본다", () => {
    for (const sentence of ["환불할 수 없어요.", "동의해요", "열어볼까요?", '"보여요."']) {
      expect(endsWithHaeyo(sentence), sentence).toBe(true);
    }
  });

  it("끝 부호를 뗀 끝 글자가 「요」 가 아니면 해요체로 보지 않는다", () => {
    for (const sentence of ["환불할 수 없습니다.", "필요한 요소."]) {
      expect(endsWithHaeyo(sentence), sentence).toBe(false);
    }
  });
});
