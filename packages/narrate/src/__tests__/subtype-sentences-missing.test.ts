/**
 * 세부형 문장 자료가 없는 유형의 갈래를 본다.
 * 지금 표에는 나눌 수 없는 유형이 없어 뒤 반쪽 자료를 통째로 비워 끼운다.
 */
import { TYPE_KEYS } from "@crossfate/axes";
import { describe, expect, it, vi } from "vitest";

import { SUBTYPE_SENTENCES, subtypeSentences } from "../subtypes/subtype-sentences";

vi.mock("../subtypes/data/types-17-32", () => ({ SUBTYPE_SENTENCES_17_32: { ko: {}, en: {} } }));

const WITHOUT_DATA = TYPE_KEYS.slice(16);

describe("자료가 없는 유형의 세부형 문장", () => {
  it("모든 세부형·절·로캘에서 빈 목록이다", () => {
    expect(WITHOUT_DATA).toHaveLength(16);
    for (const typeKey of WITHOUT_DATA) {
      for (const locale of ["ko", "en"] as const) {
        expect(SUBTYPE_SENTENCES[locale][typeKey], `${locale} ${typeKey}`).toBeNull();
        for (const n of [1, 2] as const) {
          for (const section of ["personality", "wealth"] as const) {
            expect(subtypeSentences(typeKey, n, section, locale), `${locale} ${typeKey} ${n} ${section}`).toEqual([]);
          }
        }
      }
    }
  });

  it("자료가 있는 유형은 그대로 문장을 낸다", () => {
    for (const typeKey of TYPE_KEYS.slice(0, 16)) {
      expect(subtypeSentences(typeKey, 1, "personality", "ko"), typeKey).toHaveLength(7);
    }
  });
});
