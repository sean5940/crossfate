/** 낱자를 완성형 한 글자로 모은다. 다른 글자의 이름을 한글로 옮기는 두 언어가 함께 쓴다. */
const LEADS = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const VOWELS = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
const TAILS = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];
const FIRST = 0xac00;

export function compose(lead: string, vowel: string, tail = ""): string {
  const [l, v, t] = [LEADS.indexOf(lead), VOWELS.indexOf(vowel), TAILS.indexOf(tail)];
  if (l < 0 || v < 0 || t < 0) throw new RangeError(`한 글자로 모을 수 없다: ${lead}${vowel}${tail}`);
  return String.fromCharCode(FIRST + (l * VOWELS.length + v) * TAILS.length + t);
}

/** 받침이 없는 글자에 받침을 붙인다. 이미 받침이 있거나 한글이 아니면 null 이다. */
export function withTail(syllable: string, tail: string): string | null {
  const at = syllable.charCodeAt(0) - FIRST;
  if (syllable.length !== 1 || at < 0 || at >= 11_172 || at % TAILS.length !== 0) return null;
  return String.fromCharCode(FIRST + at + TAILS.indexOf(tail));
}
