/** 목록의 이름과 소리 규칙으로 지은 이름을 본다. */
import { describe, expect, it } from "vitest";

import { MAX_SYLLABLES, readHangulName } from "../../name-match";
import { hangulOfEnglish, soundOut } from "../en";
import { ENGLISH_NAMES } from "../en-names";

describe("영어 이름 목록", () => {
  it("삼백 개가 넘고 모두 셀 수 있는 한글이며 이름마다 많아야 둘이다", () => {
    expect(ENGLISH_NAMES.size).toBeGreaterThan(300);
    for (const [name, hangul] of ENGLISH_NAMES) {
      expect(name).toMatch(/^[a-z]+$/);
      expect([1, 2]).toContain(hangul.length);
      expect(new Set(hangul).size).toBe(hangul.length);
      for (const one of hangul) expect(readHangulName(one), one).toEqual({ ok: true, name: one });
    }
  });

  it("외래어 표기를 먼저, 널리 쓰는 꼴을 다음에 낸다", () => {
    expect(hangulOfEnglish("Charlotte")).toEqual({ options: ["샬럿", "샬롯"], by: ["list", "list"] });
    expect(hangulOfEnglish(" SARAH ")?.options).toEqual(["세라", "사라"]);
    expect(hangulOfEnglish("Zoë")?.options).toEqual(["조이"]);
    expect(hangulOfEnglish("Mary-Jane")?.options).toEqual(["메리제인"]);
    expect(hangulOfEnglish("Emma Lucas")).toEqual({ options: ["엠마루커스", "엠마루카스"], by: ["list", "list"] });
  });

  it("로마자가 아니면 옮기지 않는다", () => {
    for (const text of ["", " ", "김", "Emma1", "さくら", "@emma"]) expect(hangulOfEnglish(text), text).toBeNull();
  });
});

describe("소리 규칙", () => {
  it.each([
    ["finn", "핀"], ["wade", "웨이드"], ["kendra", "켄드라"], ["trent", "트렌트"], ["marlow", "말로"], ["skye", "스카이"], ["quincy", "퀸시"], ["yara", "야라"],
  ])("%s 는 %s", (name, hangul) => {
    expect(hangulOfEnglish(name)).toEqual({ options: [hangul], by: ["sound"] });
  });

  it("어떤 로마자를 넣어도 멈추지 않고 셀 수 있는 글자를 낸다", () => {
    const letters = "abcdefghijklmnopqrstuvwxyz";
    for (const a of letters) for (const b of letters) for (const c of letters) {
      const hangul = soundOut(a + b + c);
      expect(hangul, a + b + c).toMatch(/^[가-힣]*$/);
      expect(hangul.length).toBeLessThanOrEqual(MAX_SYLLABLES);
    }
  });
});
