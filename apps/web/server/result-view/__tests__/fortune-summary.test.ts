// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  FORTUNE_SUMMARY_LINES,
  pickFortuneSummary,
  splitFortuneSentences,
} from "../fortune-summary";
import type { ReadingSentence } from "../result-reading-source";

function sentence(text: string): ReadingSentence {
  return { text, source: { system: "stage", verdict: "plain", slot: 3 } };
}

// 사람이 직접 적은 기대 목록과 견주는 입력이다. 함수 결과로 기대값을 만들지 않는다
const R_FOUR_TEXT =
  '상반기에는 일이 많이 몰려요. 7월쯤 1.5배 바빠져요! 쉬는 날을 먼저 정해 두세요. "올해는 거절도 일이에요."';
const R_FOUR_SENTENCES = [
  "상반기에는 일이 많이 몰려요.",
  "7월쯤 1.5배 바빠져요!",
  "쉬는 날을 먼저 정해 두세요.",
  '"올해는 거절도 일이에요."',
];

describe("올해 운세 글 문장 나누기", () => {
  it("줄바꿈은 끝 부호가 없어도 문장 경계다", () => {
    expect(splitFortuneSentences("첫째 문장이에요.\n둘째 줄은 부호가 없어요")).toEqual([
      "첫째 문장이에요.",
      "둘째 줄은 부호가 없어요",
    ]);
  });

  it("물음표와 느낌표로 끝난 두 문장을 둘로 나눈다", () => {
    expect(splitFortuneSentences("그럴까요? 그렇죠!")).toEqual(["그럴까요?", "그렇죠!"]);
  });

  it("마침표 바로 뒤에 글자가 붙은 소수점에서는 끊지 않는다", () => {
    expect(splitFortuneSentences("숫자 3.5는 끊지 않아요. 끝.")).toEqual([
      "숫자 3.5는 끊지 않아요.",
      "끝.",
    ]);
  });

  it("줄임표는 끝 부호가 아니라 한 문장으로 남는다", () => {
    expect(splitFortuneSentences("말끝을 흐려요… 그래도 한 문장이에요.")).toEqual([
      "말끝을 흐려요… 그래도 한 문장이에요.",
    ]);
  });

  it("공백만 있는 글은 빈 목록이다", () => {
    expect(splitFortuneSentences("  ")).toEqual([]);
  });

  it("끝 부호가 이어지고 뒤가 공백이면 연속한 부호까지 앞 문장에 붙는다", () => {
    expect(splitFortuneSentences("정말요?! 네.")).toEqual(["정말요?!", "네."]);
  });

  it("점 세 개 뒤가 공백이면 끊긴다", () => {
    expect(splitFortuneSentences("기다려요... 곧 와요.")).toEqual(["기다려요...", "곧 와요."]);
  });

  it("R_FOUR 한 항목은 사람이 적은 네 문장으로 나뉜다", () => {
    expect(splitFortuneSentences(R_FOUR_TEXT)).toEqual(R_FOUR_SENTENCES);
  });

  it("R_TWO 두 항목은 이어 붙여 두 문장이다", () => {
    const { lines, sentenceCount } = pickFortuneSummary(
      [
        "돈이 들어오는 길이 넓어져요.",
        "다만 큰 지출은 가을 뒤로 미루세요",
      ].map(sentence),
    );
    expect(lines).toEqual(["돈이 들어오는 길이 넓어져요.", "다만 큰 지출은 가을 뒤로 미루세요"]);
    expect(sentenceCount).toBe(2);
  });
});

describe("운세 요약 고르기", () => {
  it("문장이 4개여도 요약 줄은 앞 3개이고 sentenceCount 는 4 다", () => {
    const result = pickFortuneSummary([sentence(R_FOUR_TEXT)]);
    expect(result.lines).toEqual(R_FOUR_SENTENCES.slice(0, 3));
    expect(result.sentenceCount).toBe(4);
  });

  it("문장이 2개면 줄도 2개이고 빈 줄 자리가 없다", () => {
    const result = pickFortuneSummary([sentence("하나예요. 둘이에요.")]);
    expect(result.lines).toEqual(["하나예요.", "둘이에요."]);
    expect(result.sentenceCount).toBe(2);
  });

  it("올해 글이 비면 lines 는 빈 배열이고 sentenceCount 는 0 이다", () => {
    expect(pickFortuneSummary([])).toEqual({ lines: [], sentenceCount: 0 });
  });

  it("줄 수 상수는 3이다", () => {
    expect(FORTUNE_SUMMARY_LINES).toBe(3);
  });

  it("전각 끝 부호 뒤에는 띄어쓰기가 없어도 나누고 닫는 따옴표가 이어지면 나누지 않는다", () => {
    expect(splitFortuneSentences("\u3042\u3002\u3044\uff01\u300d\u3046")).toEqual(["\u3042\u3002", "\u3044\uff01\u300d\u3046"]);
  });
});

describe("언어마다 같은 올해 요약 줄 수", () => {
  type Meaning = { headline: string; year: string };
  type FortunePack = { stages: Record<string, Meaning>; thisYear: string };

  /** 십신마다 요약 줄이 몇 개인지 센다. */
  async function lineCounts(locale: string): Promise<Record<string, number>> {
    const path = `../../../../../packages/narrate/src/locales/${locale}/fortune.json`;
    const { default: pack } = (await import(path)) as { default: FortunePack };
    return Object.fromEntries(
      Object.entries(pack.stages).map(([name, meaning]) => {
        const text = pack.thisYear.replace("{headline}", meaning.headline).replace("{body}", meaning.year);
        return [name, splitFortuneSentences(text).length];
      }),
    );
  }

  // 태국어는 마침표를 찍지 않아서 자료의 줄바꿈이 문장 경계다.
  it.each(["en", "ja", "zh-hant", "th", "vi"])("%s 요약 줄 수가 한국어와 같다", async (locale) => {
    const korean = await lineCounts("ko");
    expect(Object.keys(korean)).toHaveLength(10);
    expect(await lineCounts(locale)).toEqual(korean);
  });
});
