import { TYPE_KEYS } from "@crossfate/axes";
import { describe, expect, it } from "vitest";

import { isDividedType } from "../../../axes/src/subtypes";
import {
  SUBTYPE_SENTENCES,
  normalizeSentenceForOverlap,
  sharedTypeSentences,
  subtypeSentenceOverlaps,
  subtypeSentences,
} from "../subtypes/subtype-sentences";

const LOCALES = ["ko", "en"] as const;
const SECTIONS = ["personality", "wealth"] as const;
const NUMBERS = [1, 2] as const;

/** `TYPE_KEYS` 뒤 열여섯 개. 이 파일은 이 반쪽의 자료만 본다. */
const SECOND_HALF = TYPE_KEYS.slice(16);
const DIVIDED = SECOND_HALF.filter((typeKey) => isDividedType(typeKey));
const UNDIVIDED = SECOND_HALF.filter((typeKey) => !isDividedType(typeKey));

describe("뒤 반쪽 유형의 세부형 문장 자료", () => {
  it("뒤 열여섯 개 가운데 나눌 수 있는 유형과 나눌 수 없는 유형이 모두 있다", () => {
    expect(SECOND_HALF).toHaveLength(16);
    expect(DIVIDED.length).toBeGreaterThan(0);
    expect(UNDIVIDED.length).toBeGreaterThan(0);
  });

  it("자료가 있는 유형 집합이 나눌 수 있는 유형 집합과 같다", () => {
    for (const locale of LOCALES) {
      const withData = SECOND_HALF.filter((typeKey) => SUBTYPE_SENTENCES[locale][typeKey] !== null);
      expect(withData.sort(), locale).toEqual([...DIVIDED].sort());
    }
  });

  it("나눌 수 없는 유형은 모든 세부형·절·로캘에서 빈 목록이다", () => {
    for (const typeKey of UNDIVIDED) {
      for (const locale of LOCALES) {
        expect(SUBTYPE_SENTENCES[locale][typeKey], `${locale} ${typeKey}`).toBeNull();
        for (const n of NUMBERS) {
          for (const section of SECTIONS) {
            expect(subtypeSentences(typeKey, n, section, locale)).toEqual([]);
          }
        }
      }
    }
  });

  it("나눌 수 있는 유형의 세부형 목록은 공용 목록과 길이가 같고 빈 문장이 없다", () => {
    let count = 0;
    for (const typeKey of DIVIDED) {
      for (const locale of LOCALES) {
        for (const n of NUMBERS) {
          for (const section of SECTIONS) {
            const own = subtypeSentences(typeKey, n, section, locale);
            const shared = sharedTypeSentences(typeKey, section, locale);
            expect(own, `${locale} ${typeKey} ${n} ${section}`).toHaveLength(shared.length);
            for (const text of own) {
              expect(text.trim(), `${locale} ${typeKey} ${n} ${section}`).not.toBe("");
              count += 1;
            }
          }
        }
      }
    }
    expect(count).toBe(DIVIDED.length * 2 * 2 * 2 * 7);
  });

  it("세부형 문장은 같은 유형 공용 목록의 어느 문장과도 정규화 뒤 같지 않다", () => {
    for (const typeKey of DIVIDED) {
      for (const locale of LOCALES) {
        for (const section of SECTIONS) {
          const shared = new Set(
            sharedTypeSentences(typeKey, section, locale).map((text) => normalizeSentenceForOverlap(text, locale)),
          );
          for (const n of NUMBERS) {
            for (const text of subtypeSentences(typeKey, n, section, locale)) {
              expect(shared.has(normalizeSentenceForOverlap(text, locale)), `${locale} ${typeKey} ${n} ${text}`).toBe(
                false,
              );
            }
          }
        }
      }
    }
  });

  it("세부형 문장 쌍과 나눌 수 없는 대유형의 공용 문장 어느 쪽과도 겹치지 않는다", () => {
    expect(subtypeSentenceOverlaps()).toEqual([]);
  });

  it("세부형 문장에 세부형 이름이나 코드를 넣지 않는다", () => {
    for (const typeKey of DIVIDED) {
      for (const n of NUMBERS) {
        for (const section of SECTIONS) {
          for (const text of subtypeSentences(typeKey, n, section, "ko")) {
            expect(text, `${typeKey} ${n} ${section}`).not.toMatch(/세부형|[A-E][1-4]\b/);
          }
        }
      }
    }
  });
});
