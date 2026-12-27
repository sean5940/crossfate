import { describe, expect, it } from "vitest";

import { ELDER_HANGUL, elderWord, schoolEntryYear, type Speaker } from "../index";

const SEXES: readonly Speaker[] = ["woman", "man"];

describe("손위를 부르는 네 낱말", () => {
  // 뜻은 한국어기초사전의 네 표제어에서 옮겼다.
  it("말하는 사람과 손위의 성별 네 조합이 저마다 다른 낱말이다", () => {
    const words = SEXES.flatMap((speaker) => SEXES.map((elder) => [speaker, elder, ELDER_HANGUL[elderWord(speaker, elder)]]));
    expect(words).toEqual([
      ["woman", "woman", "언니"],
      ["woman", "man", "오빠"],
      ["man", "woman", "누나"],
      ["man", "man", "형"],
    ]);
  });

  it("내가 손위일 때와 손아래일 때는 말하는 사람만 바뀐다", () => {
    // 여자인 나와 남자인 상대다. 내가 어리면 내가 오빠라 하고 상대가 어리면 상대가 누나라 한다.
    const [me, them]: readonly [Speaker, Speaker] = ["woman", "man"];
    expect(elderWord(me, them)).toBe("oppa");
    expect(elderWord(them, me)).toBe("noona");
  });
});

describe("초등학교에 들어간 해", () => {
  // 정책브리핑과 한국교육신문(2008-05-27): 2001년 3월~2002년 2월생이 2008년에, 2002년 3~12월생이 2009년에 들어갔다.
  it.each([
    [1994, 3, 2001],
    [1995, 2, 2001],
    [1995, 3, 2002],
    [2001, 3, 2008],
    [2002, 2, 2008],
    [2002, 3, 2009],
    [2002, 12, 2009],
    [2003, 1, 2010],
  ])("%i년 %i월생은 %i년에 들어갔다", (year, month, entry) => {
    expect(schoolEntryYear(year, month)).toBe(entry);
  });
});
