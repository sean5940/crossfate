import { describe, expect, it } from "vitest";

import { FAQ, faqJsonLd } from "../faq";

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

  // 구현하지 않은 것을 된다고 적으면 안 된다. 음력은 아직 받지 않는다.
  it("아직 못 하는 것을 된다고 말하지 않는다", () => {
    const lunar = FAQ.find((f) => f.q.includes("음력"));
    expect(lunar).toBeDefined();
    expect(lunar!.a).toContain("양력만");
  });

  it("구조화 데이터가 화면과 같은 출처에서 나온다", () => {
    const ld = faqJsonLd();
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
