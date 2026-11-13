import { describe, expect, it } from "vitest";

import { TYPE_KEYS, typeName, typeNames } from "../typeNames";

describe("typeName", () => {
  it("유형 키 서른두 개마다 한국어와 영어 이름이 비어 있지 않고 유형 이름 표와 같다", () => {
    for (const locale of ["ko", "en"] as const) {
      const table = typeNames(locale);
      for (const key of TYPE_KEYS) {
        const name = typeName(key, locale);
        expect(name.length, `${locale} ${key}`).toBeGreaterThan(0);
        expect(name, `${locale} ${key}`).toBe(table[key]!.name);
      }
    }
  });

  it("없는 유형 키를 주면 던진다", () => {
    expect(() => typeName("없는-키", "ko")).toThrow("없는-키");
  });
});
