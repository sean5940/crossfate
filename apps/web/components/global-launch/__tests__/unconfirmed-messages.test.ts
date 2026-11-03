import { describe, expect, it } from "vitest";

import type { AppLocale } from "@/i18n/config";

import { getUnconfirmedMessages, UNCONFIRMED_MESSAGES_EN, UNCONFIRMED_MESSAGES_KO } from "../unconfirmed-messages";

describe("결제 미확인 안내 문구", () => {
  it("영어 문구는 화면 명세 원문과 글자 그대로 같다", () => {
    expect(UNCONFIRMED_MESSAGES_EN).toStrictEqual({
      notice: "We couldn't confirm your payment. This isn't anything you did wrong. Contact us and we'll look into it for you.",
      contactLabel: "Contact us:",
    });
  });

  it("한국어 문구는 화면 명세 원문과 글자 그대로 같다", () => {
    expect(UNCONFIRMED_MESSAGES_KO).toStrictEqual({
      notice: "결제를 확인하지 못했어요. 손님 잘못이 아니에요. 문의하시면 확인해 드릴게요.",
      contactLabel: "문의:",
    });
  });

  it.each([
    { locale: "en", language: "영어", expected: UNCONFIRMED_MESSAGES_EN },
    { locale: "ko", language: "한국어", expected: UNCONFIRMED_MESSAGES_KO },
    { locale: "ja", language: "한국어", expected: UNCONFIRMED_MESSAGES_KO },
  ] as { locale: AppLocale; language: string; expected: typeof UNCONFIRMED_MESSAGES_EN }[])(
    "$locale 화면의 안내 문구는 $language 문구다",
    ({ locale, expected }) => {
      expect(getUnconfirmedMessages(locale)).toBe(expected);
    },
  );
});
