import { describe, expect, it } from "vitest";

import * as weeklyDictionary from "./weekly-dictionary";
import * as yearDictionary from "./year-dictionary";
import { LOTTO_BANNED_PHRASES_KO } from "./lotto-copy";

/**
 * 문장 사전이 사용자 노출 문구 규약(docs/conventions.md 7번 섹션)을 지키는지 본다.
 * packages/narrate 의 검사는 그 패키지 문장만 읽어서 이 사전에는 닿지 않는다.
 * 사전이 아직 비어 있으면 통과한다. 문장이 채워지는 대로 규약을 지킨다.
 */

const INTERNAL_WORDS = [
  "체계", "갈림", "일치", "사주", "수비학", "점성술", "십신", "세운", "일진", "일간", "개인년",
  "비견", "겁재", "식신", "상관", "편재", "정재", "편관", "정관", "편인", "정인",
];

const AI_TONE_WORDS = [
  "뜻입니다", "로 봅니다", "형태예요", "형태입니다", "타고났습니다", "유일한", "드문 유형", "이 유형",
  "최대의 적", "관건", "커리어", "번아웃", "능력치", "협상력", "다만", "대신",
];

const ABSTRACT_SUBJECT = /(기운|재물|흐름)(이|은|도|만)/;

const COMMA_AFTER_ENDING = /(다가|는데|지만|면서|어서|아서|니까|고), /;

const ADVICE_WORDS = ["투자", "주식", "코인", "치료", "처방", "진단"];

/** 데이트 코스 화면에는 지역을 묻거나 보여 주는 말이 없다 */
const PLACE_INPUT_WORDS = ["지역", "동네", "위치"];

/** 모듈이 내보낸 값 가운데 문자열을 배열·객체 안까지 들어가 모두 모은다. 객체 키는 장소 종류라 함께 모은다. */
function collectStrings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(collectStrings);
  if (typeof value === "object" && value !== null) {
    return Object.entries(value).flatMap(([key, inner]) => [key, ...collectStrings(inner)]);
  }
  return [];
}

function dictionaryStrings(module: Record<string, unknown>): string[] {
  return Object.values(module).flatMap(collectStrings);
}

/** 사전 문장 가운데 금지 낱말을 포함한 것을 `낱말: 문장` 으로 모은다 */
function hitsOf(texts: readonly string[], words: readonly string[]): string[] {
  return texts.flatMap((text) => words.filter((word) => text.includes(word)).map((word) => `${word}: ${text}`));
}

function patternHitsOf(texts: readonly string[], pattern: RegExp): string[] {
  return texts.filter((text) => pattern.test(text));
}

const WEEKLY_TEXTS = dictionaryStrings(weeklyDictionary);
const YEAR_TEXTS = dictionaryStrings(yearDictionary);
const ALL_TEXTS = [...WEEKLY_TEXTS, ...YEAR_TEXTS];

describe("문장 사전의 문구 규약", () => {
  it("금지 낱말과 쉼표 꼴이 든 문장을 검사 함수가 찾아낸다", () => {
    // 아래 0건 단언이 검사 함수가 고장나도 통과하지 않게 먼저 둔다.
    const commaSentence = ["걷다가", " 쉬어요"].join(",");
    expect(hitsOf(["체계가 갈림으로 나와요"], INTERNAL_WORDS)).toHaveLength(2);
    expect(hitsOf(["다만 쉬어요"], AI_TONE_WORDS)).toHaveLength(1);
    expect(patternHitsOf(["재물이 들어와요"], ABSTRACT_SUBJECT)).toHaveLength(1);
    expect(patternHitsOf([commaSentence], COMMA_AFTER_ENDING)).toHaveLength(1);
    expect(hitsOf(["주식 이야기를 해요"], ADVICE_WORDS)).toHaveLength(1);
  });

  it("사전이 내보낸 문장을 한 개 이상 읽어 온다", () => {
    expect(ALL_TEXTS.length).toBeGreaterThan(0);
  });

  it("내부 용어가 사전 문장에 들어 있지 않다", () => {
    expect(hitsOf(ALL_TEXTS, INTERNAL_WORDS)).toEqual([]);
  });

  it("AI 투 낱말이 사전 문장에 들어 있지 않다", () => {
    expect(hitsOf(ALL_TEXTS, AI_TONE_WORDS)).toEqual([]);
  });

  it("기운·재물·흐름을 주어로 세운 문장이 사전에 없다", () => {
    expect(patternHitsOf(ALL_TEXTS, ABSTRACT_SUBJECT)).toEqual([]);
  });

  it("연결어미 뒤에 쉼표를 찍은 문장이 사전에 없다", () => {
    expect(patternHitsOf(ALL_TEXTS, COMMA_AFTER_ENDING)).toEqual([]);
  });

  it("건강·투자 조언으로 읽히는 낱말이 사전 문장에 들어 있지 않다", () => {
    expect(hitsOf(ALL_TEXTS, ADVICE_WORDS)).toEqual([]);
  });

  it("로또 영역에서 피하기로 한 표현이 이번 주 사전에 들어 있지 않다", () => {
    expect(LOTTO_BANNED_PHRASES_KO).toHaveLength(17);
    expect(hitsOf(WEEKLY_TEXTS, LOTTO_BANNED_PHRASES_KO)).toEqual([]);
  });

  it("지역을 묻거나 보여 주는 낱말이 이번 주 사전에 들어 있지 않다", () => {
    expect(hitsOf(WEEKLY_TEXTS, PLACE_INPUT_WORDS)).toEqual([]);
  });
});
