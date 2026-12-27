/** 보기에 나오는 옛이야기 세 사람을 글에 적힌 대로 치면 그 한글이 나오는지 본다. */
import { describe, expect, it } from "vitest";

import { hangulOfEnglish } from "../en";
import { hangulOfKana, readKana } from "../ja";

describe("옛이야기 이름", () => {
  it.each([
    ["Mongryong", "몽룡"], ["Chunhyang", "춘향"], ["Bangja", "방자"], ["Yi Mongryong", "이몽룡"], ["Lee Mongryong", "이몽룡"], ["I Mongryong", "이몽룡"], ["Mong-ryong Yi", "이몽룡"], ["yimongryong", "이몽룡"],
    ["Seong Chunhyang", "성춘향"], ["Sung Chunhyang", "성춘향"], ["Chun-hyang Seong", "성춘향"],
  ])("로마자 %s 는 %s", (typed, hangul) => {
    expect(hangulOfEnglish(typed)).toEqual({ options: [hangul], by: ["korean"] });
  });

  it.each([["モンリョン", "몽룡"], ["チュニャン", "춘향"], ["パンジャ", "방자"], ["イ・モンリョン", "이몽룡"], ["イ モンリョン", "이몽룡"], ["ソン・チュニャン", "성춘향"], ["そん ちゅにゃん", "성춘향"]])("가나 %s 는 %s", (typed, hangul) => {
    expect(readKana(typed)).toEqual({ options: [hangul], by: ["korean"] });
  });

  it("비슷한 다른 이름은 그대로다", () => {
    expect(hangulOfEnglish("Seong Chan")?.options[0]).toBe("성찬");
    expect(readKana("ソン・チュニョン")?.options).not.toContain("성춘향");
    expect(hangulOfKana("モンリョン"), "가나표로만 옮기는 길은 목록을 보지 않는다").toBe("몬룐");
  });
});
