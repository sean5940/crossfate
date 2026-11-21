import { TYPE_KEYS, type TypeKey } from "@crossfate/axes";
import { describe, expect, it } from "vitest";

import { isDividedType } from "../../../axes/src/subtypes";
import { SUBTYPE_SENTENCES_01_16 } from "../subtypes/data/types-01-16";
import {
  normalizeSentenceForOverlap,
  sharedTypeSentences,
  subtypeSentenceOverlaps,
  subtypeSentences,
  type SubtypeSection,
} from "../subtypes/subtype-sentences";

const LOCALES = ["ko", "en"] as const;
const SECTIONS: readonly SubtypeSection[] = ["personality", "wealth"];
const NUMBERS = [1, 2] as const;

/** 유형 키 앞 열여섯 개 가운데 나눌 수 있는 대유형이다. */
const FIRST_HALF_DIVIDED: readonly TypeKey[] = TYPE_KEYS.slice(0, 16).filter((typeKey) => isDividedType(typeKey));

describe("세부형 문장 자료 앞 반쪽(유형 키 0~15번)", () => {
  it("나눌 수 있는 대유형이 하나 이상이고 자료가 있는 유형 집합과 같다", () => {
    expect(FIRST_HALF_DIVIDED.length).toBeGreaterThan(0);
    for (const locale of LOCALES) {
      const withData = Object.keys(SUBTYPE_SENTENCES_01_16[locale]).sort();
      expect(withData).toEqual([...FIRST_HALF_DIVIDED].sort());
    }
  });

  it("나눌 수 없는 대유형에는 자료가 없다", () => {
    for (const typeKey of TYPE_KEYS.slice(0, 16)) {
      if (isDividedType(typeKey)) continue;
      for (const locale of LOCALES) {
        for (const n of NUMBERS) {
          for (const section of SECTIONS) {
            expect(subtypeSentences(typeKey, n, section, locale), `${typeKey} ${locale} ${n} ${section}`).toEqual([]);
          }
        }
      }
    }
  });

  it("세부형마다 ko·en 절 목록 길이가 공용 목록과 같고 빈 문장이 없다", () => {
    let checked = 0;
    for (const typeKey of FIRST_HALF_DIVIDED) {
      for (const locale of LOCALES) {
        for (const n of NUMBERS) {
          for (const section of SECTIONS) {
            const list = subtypeSentences(typeKey, n, section, locale);
            const shared = sharedTypeSentences(typeKey, section, locale);
            expect(list, `${typeKey} ${locale} ${n} ${section}`).toHaveLength(shared.length);
            expect(list.filter((text) => text.trim() === ""), `${typeKey} ${locale} ${n} ${section} 빈 문장`).toEqual([]);
            checked += list.length;
          }
        }
      }
    }
    expect(checked).toBe(FIRST_HALF_DIVIDED.length * 2 * 2 * 7 * 2);
  });

  it("세부형 문장은 같은 유형 공용 목록의 어느 문장과도 정규화 뒤 같지 않다", () => {
    const same: string[] = [];
    for (const typeKey of FIRST_HALF_DIVIDED) {
      for (const locale of LOCALES) {
        for (const section of SECTIONS) {
          const shared = new Set(
            sharedTypeSentences(typeKey, section, locale).map((text) => normalizeSentenceForOverlap(text, locale)),
          );
          for (const n of NUMBERS) {
            for (const text of subtypeSentences(typeKey, n, section, locale)) {
              if (shared.has(normalizeSentenceForOverlap(text, locale))) same.push(`${typeKey} ${locale} ${n} ${section}: ${text}`);
            }
          }
        }
      }
    }
    expect(same).toEqual([]);
  });

  it("세부형 쌍과 나눌 수 없는 대유형 공용 문장 어느 쪽과도 겹치지 않는다", () => {
    expect(subtypeSentenceOverlaps()).toEqual([]);
  });
});
