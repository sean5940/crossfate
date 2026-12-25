/**
 * 다른 글자로 친 이름을 한글로 옮겼을 때 욕으로 읽히는지 본다. 넣은 사람은 뜻을 모른 채 그 그림을 남에게 보내게 된다.
 * 순수 함수다.
 */

/** 한 글자만 들어 있어도 욕으로 읽히는 글자다. */
const SYLLABLES = ["좃", "좆", "씹"] as const;

/** 짧은 이름의 앞이나 뒤에 붙어 있어도 욕으로 읽히는 말이다. */
const WORDS = ["보지", "자지", "시발", "씨발", "병신", "지랄", "부랄"] as const;

/** 홀로 설 때만 욕으로 읽히는 말이다. */
const ALONE = ["미친", "호모"] as const;

/** 이보다 긴 이름 속에 든 것은 이름으로 읽힌다. 세르비아 이름 「보지다르」 가 그렇다. */
const SHORT = 3;

/** `whole` 이면 이름 전체가 그 말일 때만 본다. 한글로 직접 친 이름에 쓴다. */
export function readsRude(hangul: string, whole = false): boolean {
  if (SYLLABLES.some((one) => hangul.includes(one))) return true;
  if ([...WORDS, ...ALONE].some((word) => hangul === word)) return true;
  return !whole && hangul.length <= SHORT && WORDS.some((word) => hangul.includes(word));
}
