import { describe, expect, it } from "vitest";

import { GROUP_AXIS_READINGS, GROUP_AXIS_TIPS } from "../group-deep-content";

/**
 * 그룹 상세 본문의 축별 풀이·요령 사전이 비지 않았고 사용자 노출 문구 규약(docs/conventions.md 7번 섹션)을 지키는지 본다.
 * 금지 낱말 목록은 `fortune-calendar/copy-rules.test.ts` 와 같다.
 */

const AXIS_IDS = ["pace", "structure", "communication", "decision"] as const;

const INTERNAL_WORDS = [
  "체계", "갈림", "일치", "사주", "수비학", "점성술", "십신", "세운", "일진", "일간", "개인년",
  "비견", "겁재", "식신", "상관", "편재", "정재", "편관", "정관", "편인", "정인",
];

const AI_TONE_WORDS = [
  "뜻입니다", "로 봅니다", "형태예요", "형태입니다", "타고났습니다", "유일한", "드문 유형", "이 유형",
  "최대의 적", "관건", "커리어", "번아웃", "능력치", "협상력", "다만", "대신",
];

const ADVICE_WORDS = ["투자", "주식", "코인", "치료", "처방", "진단"];

const ABSTRACT_SUBJECT = /(기운|재물|흐름)(이|은|도|만)/;

const COMMA_AFTER_ENDING = /(다가|는데|지만|면서|어서|아서|니까|고), /;

const READING_TEXTS = AXIS_IDS.flatMap((id) => [...GROUP_AXIS_READINGS[id]]);
const TIP_TEXTS = AXIS_IDS.map((id) => GROUP_AXIS_TIPS[id]);
const ALL_TEXTS = [...READING_TEXTS, ...TIP_TEXTS];

function hitsOf(texts: readonly string[], words: readonly string[]): string[] {
  return texts.flatMap((text) => words.filter((word) => text.includes(word)).map((word) => `${word}: ${text}`));
}

describe("그룹 상세 축별 사전", () => {
  it("축별 풀이 사전은 네 축 모두 아홉 경우를 가진다", () => {
    expect(Object.keys(GROUP_AXIS_READINGS).sort()).toEqual([...AXIS_IDS].sort());
    for (const id of AXIS_IDS) {
      expect(GROUP_AXIS_READINGS[id], `${id} 풀이 문장 수`).toHaveLength(9);
      expect(GROUP_AXIS_READINGS[id].filter((line) => line.trim() === ""), `${id} 빈 문장`).toEqual([]);
    }
  });

  it("아홉 경우 문장이 서로 다르다", () => {
    expect(new Set(READING_TEXTS).size).toBe(36);
  });

  it("축별 요령 문장이 축마다 하나다", () => {
    expect(Object.keys(GROUP_AXIS_TIPS).sort()).toEqual([...AXIS_IDS].sort());
    expect(new Set(TIP_TEXTS).size).toBe(4);
    expect(TIP_TEXTS.filter((line) => line.trim() === "")).toEqual([]);
  });

  it("금지 낱말과 쉼표 꼴이 든 문장을 검사 함수가 찾아낸다", () => {
    // 아래 0건 단언이 검사 함수가 고장나도 통과하지 않게 먼저 둔다.
    const commaSentence = ["걷다가", " 쉬어요"].join(",");
    expect(hitsOf(["체계가 갈림으로 나와요"], INTERNAL_WORDS)).toHaveLength(2);
    expect(hitsOf(["다만 쉬어요"], AI_TONE_WORDS)).toHaveLength(1);
    expect(hitsOf(["주식 이야기를 해요"], ADVICE_WORDS)).toHaveLength(1);
    expect(ABSTRACT_SUBJECT.test("재물이 들어와요")).toBe(true);
    expect(COMMA_AFTER_ENDING.test(commaSentence)).toBe(true);
  });

  it("풀이·요령 사전 문장에 금지 표현이 없다", () => {
    expect(hitsOf(ALL_TEXTS, INTERNAL_WORDS)).toEqual([]);
    expect(hitsOf(ALL_TEXTS, AI_TONE_WORDS)).toEqual([]);
    expect(hitsOf(ALL_TEXTS, ADVICE_WORDS)).toEqual([]);
    expect(ALL_TEXTS.filter((text) => ABSTRACT_SUBJECT.test(text))).toEqual([]);
    expect(ALL_TEXTS.filter((text) => COMMA_AFTER_ENDING.test(text))).toEqual([]);
  });
});
