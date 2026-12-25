import { describe, expect, it } from "vitest";

import {
  alternate,
  CONSONANTS,
  jamoOf,
  jamoStrokes,
  matchNames,
  matchStrokes,
  nameStrokes,
  readHangulName,
  syllableStrokes,
  tally,
  VOWELS_BY_STROKES,
} from "..";

/** 앞 이름, 뒤 이름, 선, 선 거꾸로, 붓, 붓 거꾸로다. 손으로 두 번 따로 센 값이다. */
const KNOWN = [
  ["이몽룡", "성춘향", 54, 63, 90, 7],
  ["이몽룡", "방자", 92, 57, 54, 19],
  ["흥부", "놀부", 97, 53, 34, 23],
  ["토끼", "공주", 100, 21, 64, 86],
  ["하늘", "하늘", 39, 39, 0, 0],
  ["김하늘", "박도윤", 76, 29, 46, 66],
  ["홍길동", "성춘향", 26, 60, 58, 23],
  ["민수", "지영", 97, 31, 56, 89],
  ["철수", "영희", 58, 25, 28, 62],
  ["올리비아", "하준", 74, 85, 54, 3],
  ["엠마", "리암", 65, 98, 0, 44],
  ["하나", "유토", 78, 1, 65, 98],
  ["준", "김하늘", 65, 65, 0, 0],
  ["알렉산더", "크리스티나", 99, 79, 41, 66],
] as const;

describe("이름 궁합의 셈", () => {
  it.each(KNOWN)("%s 과 %s 의 네 점수가 손으로 센 값과 같다", (a, b, line, lineBack, brush, brushBack) => {
    expect([matchNames(a, b), matchNames(b, a), matchNames(a, b, "brush"), matchNames(b, a, "brush")]).toEqual([line, lineBack, brush, brushBack]);
  });

  it("줄마다의 숫자가 손으로 내려간 줄과 같다", () => {
    expect(matchStrokes(nameStrokes("이몽룡"), nameStrokes("성춘향")).rows).toEqual([[2, 5, 7, 8, 9, 7], [7, 2, 5, 7, 6], [9, 7, 2, 3], [6, 9, 5], [5, 4]]);
    expect(matchStrokes(nameStrokes("올리비아"), nameStrokes("하준")).rows).toEqual([[8, 5, 6, 7, 5, 3], [3, 1, 3, 2, 8], [4, 4, 5, 0], [8, 9, 5], [7, 4]]);
  });

  it("한쪽이 길면 남은 글자를 뒤에 잇는다", () => {
    expect(alternate([..."이몽룡"], [..."방자"]).map(({ value, side }) => `${value}${side}`)).toEqual(["이0", "방1", "몽0", "자1", "룡0"]);
    expect([matchNames("토마스", "지은"), matchNames("지은", "토마스")]).toEqual([7, 9]);
  });

  it("더해서 만든 줄이 1·0·0 일 때만 멈춘다", () => {
    const stopped = matchStrokes(nameStrokes("토끼"), nameStrokes("공주"));
    expect(stopped.rows.at(-1)).toEqual([1, 0, 0]);
    expect(stopped.percent).toBe(100);
    expect(tally([1, 0, 0])).toEqual({ rows: [[1, 0, 0], [1, 0]], percent: 10 });
  });

  it("0 과 7 은 7, 0 과 0 은 0 으로 읽는다", () => {
    expect(tally([5, 5, 2]).percent).toBe(7);
    expect(tally([5, 5, 5]).percent).toBe(0);
  });

  it("두 칸 이하는 세지 않는다", () => {
    expect(() => tally([3, 4])).toThrow(RangeError);
  });
});

describe("획수표", () => {
  it("자음 열넷의 두 값이 표와 같다", () => {
    expect(CONSONANTS.map((one) => jamoStrokes(one))).toEqual([2, 2, 3, 5, 4, 4, 2, 1, 3, 4, 3, 4, 4, 3]);
    expect(CONSONANTS.map((one) => jamoStrokes(one, "brush"))).toEqual([1, 1, 2, 3, 3, 4, 2, 1, 2, 3, 2, 3, 4, 3]);
  });

  it("모음 스물하나가 한 번씩 있고 세는 법이 달라도 값이 같다", () => {
    const vowels = VOWELS_BY_STROKES.flatMap(([, group]) => [...group]);
    expect(new Set(vowels).size).toBe(21);
    for (const [strokes, group] of VOWELS_BY_STROKES) {
      for (const vowel of group) expect([jamoStrokes(vowel), jamoStrokes(vowel, "brush")], vowel).toEqual([strokes, strokes]);
    }
  });

  it("겹글자 열여섯은 이루는 자음을 더한 값이다", () => {
    const paired = { ㄲ: 4, ㄸ: 6, ㅃ: 8, ㅆ: 4, ㅉ: 6, ㄳ: 4, ㄵ: 5, ㄶ: 5, ㄺ: 7, ㄻ: 9, ㄼ: 9, ㄽ: 7, ㄾ: 9, ㄿ: 9, ㅀ: 8, ㅄ: 6 };
    expect(Object.fromEntries(Object.keys(paired).map((one) => [one, jamoStrokes(one)]))).toEqual(paired);
  });

  it("완성된 한글 11,172자가 모두 유니코드가 푸는 낱자와 같고 정한 범위 안에 있다", () => {
    const range = { line: [Infinity, 0], brush: [Infinity, 0] };
    for (let code = 0xac00; code <= 0xd7a3; code += 1) {
      const syllable = String.fromCharCode(code);
      const [lead, vowel, tail] = [...syllable.normalize("NFD")].map((one) => one.codePointAt(0)!);
      const jamo = jamoOf(syllable);
      expect(jamo).toHaveLength(tail === undefined ? 2 : 3);
      expect(jamo.slice(0, 2).map((one) => one.normalize("NFKD").codePointAt(0))).toEqual([lead, vowel]);
      const again = String.fromCodePoint(0xac00 + (lead! - 0x1100) * 588 + (vowel! - 0x1161) * 28 + (tail === undefined ? 0 : tail - 0x11a7));
      expect(again).toBe(syllable);
      for (const way of ["line", "brush"] as const) {
        const strokes = syllableStrokes(syllable, way);
        range[way] = [Math.min(range[way][0]!, strokes), Math.max(range[way][1]!, strokes)];
      }
    }
    expect(range).toEqual({ line: [2, 22], brush: [2, 20] });
  });

  it("받침은 첫소리와 같은 값이다", () => {
    expect(jamoOf("김")).toEqual(["ㄱ", "ㅣ", "ㅁ"]);
    expect([syllableStrokes("김"), syllableStrokes("철")]).toEqual([7, 11]);
  });
});

describe("이름 읽기", () => {
  it.each([
    ["  김 하늘 ", "김하늘"],
    ["안나·마리", "안나마리"],
    ["안나-마리", "안나마리"],
    ["김하늘".normalize("NFD"), "김하늘"],
  ])("「%s」 은 빈칸과 이음표를 빼고 합쳐 읽는다", (typed, name) => {
    expect(readHangulName(typed)).toEqual({ ok: true, name });
  });

  it.each([
    ["", "empty"],
    [" - ", "empty"],
    ["ㄱ", "letters"],
    ["하ㅏ", "letters"],
    ["Emma", "letters"],
    ["\u3042\u304d", "letters"],
    ["\u91d1", "letters"],
    ["하늘2", "letters"],
    ["하늘\u{1f600}", "letters"],
    ["하늘!", "letters"],
    ["가나다라마바사", "long"],
  ])("「%s」 은 세지 않고 까닭을 알린다", (typed, fault) => {
    expect(readHangulName(typed)).toEqual({ ok: false, fault });
  });
});
