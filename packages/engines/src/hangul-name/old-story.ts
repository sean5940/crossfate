/**
 * 이 화면의 보기에 나오는 옛이야기 세 사람이다. 요즘 이름 목록에는 없고 소리 규칙으로 읽으면 다른 이름이 된다(`Chunhyang` 이 「천헁」).
 * 화면의 글이 이 이름들의 점수를 말하므로 글에 적힌 대로 치면 그 한글이 나와야 한다. 순수 함수다.
 */

/** 성이 없는 이름이다. */
export const OLD_STORY = ["몽룡", "춘향", "방자"] as const;

interface Person {
  /** 방자는 성이 없다. */
  surname?: { hangul: string; spellings: readonly string[] };
  given: { hangul: (typeof OLD_STORY)[number]; spellings: readonly string[] };
}

/** 성은 앞에 와도 뒤에 와도 된다. */
function spelled(people: readonly Person[]): ReadonlyMap<string, string> {
  const found = new Map<string, string>();
  for (const { surname, given } of people) for (const name of given.spellings) {
    found.set(name, given.hangul);
    for (const family of surname?.spellings ?? []) for (const whole of [family + name, name + family]) found.set(whole, surname!.hangul + given.hangul);
  }
  return found;
}

const ROMAN = spelled([
  { surname: { hangul: "이", spellings: ["yi", "lee", "i"] }, given: { hangul: "몽룡", spellings: ["mongryong", "mongnyong"] } },
  { surname: { hangul: "성", spellings: ["seong", "sung"] }, given: { hangul: "춘향", spellings: ["chunhyang", "choonhyang"] } },
  { given: { hangul: "방자", spellings: ["bangja"] } },
]);

const KANA = spelled([
  { surname: { hangul: "이", spellings: ["い"] }, given: { hangul: "몽룡", spellings: ["もんりょん", "もんにょん"] } },
  { surname: { hangul: "성", spellings: ["そん"] }, given: { hangul: "춘향", spellings: ["ちゅにゃん", "ちゅんひゃん"] } },
  { given: { hangul: "방자", spellings: ["ぱんじゃ", "ばんじゃ"] } },
]);

/** 띄어 쓴 낱말을 소문자로 받는다. */
export const storyOfRoman = (words: readonly string[]): string | undefined => ROMAN.get(words.join(""));

/** 띄어 쓴 낱말을 히라가나로 받는다. */
export const storyOfKana = (words: readonly string[]): string | undefined => KANA.get(words.join(""));
