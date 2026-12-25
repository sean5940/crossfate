/** 신살 화면이 쓰는 글자 이름과 조사다. 풀이 묶음을 브라우저에 싣지 않으려고 조사를 여기서 고른다. */
import { BRANCHES, type Branch, type PillarName, type Spot, type Stem } from "@crossfate/engines/sinsal";

/** 「신」 은 천간과 지지에 다 있어 늘 어느 쪽인지 붙인다. */
export function letterName(letter: Stem | Branch, part: Spot["part"]): string {
  if (letter !== "신") return letter;
  return part === "stem" ? "천간 신" : "지지 신";
}

/** 찾는 글자 여럿을 가운뎃점으로 잇는다. */
export function letterNames(letters: readonly string[], part: Spot["part"] = "branch"): string {
  return letters.map((letter) => (letter.length > 1 ? letter : letterName(letter as Branch, part))).join("·");
}

export function hasBatchim(word: string): boolean {
  const code = (word.trim().at(-1) ?? "").charCodeAt(0);
  return code >= 0xac00 && code <= 0xd7a3 && (code - 0xac00) % 28 !== 0;
}

const JOSA = { 이: "가", 을: "를", 은: "는", 과: "와", 이에요: "예요", 이라: "라" } as const;

/** 받침을 보고 조사를 붙인다. 받침 있는 쪽 이름으로 부른다. */
export function josa(word: string, after: keyof typeof JOSA): string {
  return word + (hasBatchim(word) ? after : JOSA[after]);
}

export const PILLAR_WORDS: Readonly<Record<PillarName, string>> = { year: "해", month: "달", day: "날", hour: "시" };

/** 「달의 아래 글자」 처럼 자리를 부른다. */
export const spotWords = ({ at, part }: Spot): string => `${PILLAR_WORDS[at]}의 ${part === "stem" ? "위" : "아래"} 글자`;

const ANIMALS = ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"] as const;

export const animalOf = (branch: Branch): string => ANIMALS[BRANCHES.indexOf(branch)]!;

/** 달력의 해로 부르는 띠다. 입춘을 따지지 않는다. */
export const branchOfYear = (year: number): Branch => BRANCHES[(((year - 4) % 12) + 12) % 12]!;

const COUNT_WORDS = ["", "하나", "둘", "셋", "넷", "다섯", "여섯", "일곱", "여덟", "아홉", "열", "열하나", "열둘"] as const;

/** 1부터 12까지 세는 말이다. */
export const countWord = (count: number): string => COUNT_WORDS[count] ?? String(count);
