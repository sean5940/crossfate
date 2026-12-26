import { describe, expect, it } from "vitest";

import { localePath, SUPPORTED_LOCALES } from "@/i18n/config";
import { isLunarLocale } from "@/i18n/lunar-locales";
import { offersLunar } from "@/lib/geo/place";

import { faqJsonLd, getFaq } from "../faq";

const FAQ = getFaq("ko");

describe("자주 묻는 질문", () => {
  it("질문과 답이 모두 채워져 있다", () => {
    expect(FAQ.length).toBeGreaterThanOrEqual(5);
    for (const item of FAQ) {
      expect(item.q.endsWith("?"), item.q).toBe(true);
      expect(item.a.length, item.q).toBeGreaterThan(30);
    }
  });

  it("질문이 중복되지 않는다", () => {
    expect(new Set(FAQ.map((f) => f.q)).size).toBe(FAQ.length);
  });

  // 음력을 실제로 지원하게 됐으니 답도 그렇게 적혀 있어야 한다.
  it("음력 문답이 실제 동작과 맞는다", () => {
    const lunar = FAQ.find((f) => f.q.includes("음력"));
    expect(lunar).toBeDefined();
    expect(lunar!.a).not.toContain("준비 중");
    expect(lunar!.a).toContain("윤달");
  });

  it.each(SUPPORTED_LOCALES.filter((locale) => isLunarLocale(locale) && !offersLunar(locale)))("%s: 폼에 음력 칸이 없으므로 음력 변환 쪽에서 먼저 바꾸라고 답한다", (locale) => {
    expect(getFaq(locale)[4]!.a).toContain(`crossfate.app${localePath(locale, "/lunar")}`);
  });

  it("구조화 데이터가 화면과 같은 출처에서 나온다", () => {
    const ld = faqJsonLd("ko");
    expect(ld["@type"]).toBe("FAQPage");
    expect(ld.mainEntity).toHaveLength(FAQ.length);
    expect(ld.mainEntity[0]!.name).toBe(FAQ[0]!.q);
    expect(ld.mainEntity[0]!.acceptedAnswer.text).toBe(FAQ[0]!.a);
  });

  it("답변에 전문 용어를 그대로 쓰지 않는다", () => {
    const jargon = ["정재", "편재", "십신", "타크사", "아야남사"];
    for (const item of FAQ) {
      for (const word of jargon) {
        expect(item.a.includes(word), `${item.q}에 "${word}"`).toBe(false);
      }
    }
  });
});
