import { describe, expect, it } from "vitest";

import { TYPE_KEYS, TYPE_NAME_PREFIXES, typeName, withJosa } from "@crossfate/narrate";

import { prefixedTypeNames, shownAsLine } from "@/lib/typeShownNames";

describe("유형 해설 페이지의 앞말 붙은 이름", () => {
  it("유형 서른두 개 모두 로캘의 앞말마다 이름 하나씩, 결과 화면과 같은 꼴로 짓는다", () => {
    for (const locale of ["ko", "en"] as const) {
      for (const key of TYPE_KEYS) {
        const names = prefixedTypeNames(key, locale);
        const base = typeName(key, locale);
        expect(names).toHaveLength(TYPE_NAME_PREFIXES[locale].length);
        TYPE_NAME_PREFIXES[locale].forEach((prefix, index) => {
          expect(names[index]).toBe(`${prefix} ${base}`);
        });
      }
    }
  });

  it("한국어 줄은 모든 유형에서 끝 이름에 받침에 맞는 「로」 를 붙인다", () => {
    for (const key of TYPE_KEYS) {
      const line = shownAsLine(key, "ko") ?? "";
      const last = prefixedTypeNames(key, "ko").at(-1) ?? "";
      expect(line.startsWith("결과에서는 ")).toBe(true);
      expect(line.endsWith(`${withJosa(last, "로")}도 보여요`), `${key} ${line}`).toBe(true);
      for (const name of prefixedTypeNames(key, "ko")) expect(line.includes(name)).toBe(true);
    }
  });

  it("번역한 언어의 줄은 이름을 모두 싣고 앞말이 없는 로캘은 줄을 내지 않는다", () => {
    const key = TYPE_KEYS[0]!;
    for (const locale of ["en", "ja", "zh-hant", "th", "vi"] as const) {
      const line = shownAsLine(key, locale) ?? "";
      expect(prefixedTypeNames(key, locale).length, locale).toBeGreaterThan(0);
      for (const name of prefixedTypeNames(key, locale)) expect(line.includes(name)).toBe(true);
    }
    // 일본어 이름은 꾸미는 말로 시작해 낫표로 두른다.
    const ja = shownAsLine(key, "ja") ?? "";
    for (const name of prefixedTypeNames(key, "ja")) expect(ja).toContain(`「${name}」`);
    expect(shownAsLine(key, "id")).toBeNull();
    expect(prefixedTypeNames(key, "id")).toEqual([]);
  });
});
