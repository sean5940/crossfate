/**
 * 한국어로 손위를 부르는 네 낱말과 학교에 들어간 해다. 하위 경로 `@crossfate/engines/calling` 으로 부른다.
 * 이름 뒤의 「아·야」 는 받침을 보는 일이라 `@crossfate/narrate` 의 `withJosa` 가 맡는다.
 */

export type Speaker = "woman" | "man";

export type ElderWord = "unnie" | "oppa" | "noona" | "hyung";

/** 앞은 말하는 사람, 뒤는 나이가 많은 사람이다. */
const WORDS: Readonly<Record<Speaker, Readonly<Record<Speaker, ElderWord>>>> = {
  woman: { woman: "unnie", man: "oppa" },
  man: { woman: "noona", man: "hyung" },
};

export const ELDER_HANGUL: Readonly<Record<ElderWord, string>> = { unnie: "언니", oppa: "오빠", noona: "누나", hyung: "형" };

/** 늘 말하는 사람의 성별로 갈린다. 내가 손위면 상대가 말하는 사람이다. */
export function elderWord(speaker: Speaker, elder: Speaker): ElderWord {
  return WORDS[speaker][elder];
}

/**
 * 한국의 초등학교에 들어간 해다. 2002년 2월생까지는 3월부터 이듬해 2월까지 태어난 사람이 한 학년이었다.
 * 그 뒤로는 같은 해에 태어난 사람이 한 학년이다. 미루거나 당겨 들어간 사람은 셈하지 않는다.
 */
export function schoolEntryYear(birthYear: number, birthMonth: number): number {
  const earlyBirthday = birthMonth <= 2 && birthYear <= 2002;
  return (earlyBirthday ? birthYear - 1 : birthYear) + 7;
}
