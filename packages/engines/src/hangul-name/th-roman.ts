/**
 * 태국 사람이 로마자로 적은 태국 이름을 소리로 나눈다. 영어 규칙으로 읽으면 `Thanawat` 이 「사노앗」 이 된다. 순수 함수다.
 *
 * 태국의 로마자 적기는 사람마다 다르다. th·ph·kh·ch 는 거센소리고, h 없는 t·k 는 된소리로 본다. h 없는 p 는 พ 를 줄여 적은 것이 많아 거센소리로 둔다.
 * 영어에서 온 별명(`Guitar`, `Kitten`)은 여기서 읽으면 틀린다. 태국 이름에 드문 글자가 보이면 null 을 내고 영어 규칙에 맡긴다.
 */

/** 태국 글자 하나나 둘로 적은 첫소리, 홀소리, 받침이다. `th.ts` 가 한글로 적는다. */
export interface Spoken {
  /** 둘이면 겹첫소리다. */
  onset: string;
  vowels: string;
  coda: string;
}

/** 첫소리다. 긴 것이 앞이다. */
const ONSETS: readonly (readonly [string, string])[] = [
  ["khw", "คว"], ["khr", "คร"], ["khl", "คล"], ["phr", "พร"], ["phl", "พล"],
  ["th", "ท"], ["ph", "พ"], ["kh", "ค"], ["ch", "ช"], ["ng", "ง"], ["sr", "ส"], ["kw", "กว"], ["kr", "กร"], ["kl", "กล"], ["pr", "พร"], ["pl", "พล"], ["tr", "ตร"],
  ["b", "บ"], ["d", "ด"], ["f", "ฟ"], ["h", "ห"], ["j", "จ"], ["k", "ก"], ["l", "ล"], ["m", "ม"], ["n", "น"], ["p", "พ"], ["r", "ร"], ["s", "ส"], ["t", "ต"], ["v", "ว"], ["w", "ว"], ["y", "ย"],
];

/** 홀소리다. 긴 것이 앞이다. */
const VOWELS: readonly (readonly [string, string])[] = [
  ["uea", "ㅡㅏ"], ["aeo", "ㅐㅜ"], ["aew", "ㅐㅜ"], ["oey", "ㅓㅣ"], ["oei", "ㅓㅣ"], ["uay", "ㅜㅏㅣ"], ["uai", "ㅜㅏㅣ"], ["aai", "ㅏㅣ"], ["aay", "ㅏㅣ"], ["aoy", "ㅗㅣ"],
  ["aa", "ㅏ"], ["ae", "ㅐ"], ["ai", "ㅏㅣ"], ["ay", "ㅏㅣ"], ["ao", "ㅏㅗ"], ["aw", "ㅗ"], ["ee", "ㅣ"], ["ia", "ㅣㅏ"], ["oe", "ㅓ"], ["oi", "ㅗㅣ"], ["oo", "ㅜ"], ["oy", "ㅗㅣ"], ["ua", "ㅜㅏ"], ["ue", "ㅡ"], ["ui", "ㅜㅣ"], ["uy", "ㅜㅣ"],
  ["er", "ㅓ"], ["a", "ㅏ"], ["e", "ㅔ"], ["i", "ㅣ"], ["o", "ㅗ"], ["u", "ㅜ"],
];

/** 받침이다. b·d·f·g·s 로 끝나는 것은 영어에서 온 말일 때가 많아 두지 않는다. */
const CODAS: Readonly<Record<string, string>> = { ng: "ㅇ", k: "ㄱ", t: "ㅅ", p: "ㅂ", n: "ㄴ", m: "ㅁ", l: "ㄴ" };

/** 이름에 자주 드는 말을 h 없이 적은 것이다. 이 t 는 ต 가 아니라 ท·ธ·ฐ 다. */
const STEMS: readonly (readonly [RegExp, string])[] = [
  [/^tana/, "thana"], [/^teera/, "theera"], [/^tawe/, "thawe"], [/^(na|wa|pa|pha)tt(?=a)/, "$1tth"], [/^(su|si)tti/, "$1tthi"], [/tip$/, "thip"],
  // ประ 와 ปรี 로 시작하는 이름이다. ป 은 된소리다.
  [/^pr(?=a[bcdjkmnpstvw][^aeiouy]?[aeiouy]|ee[cdy])/, "Pr"],
];

/** 영어에서 온 별명의 꼴이다. 태국 말의 로마자에는 없는 글자, 소리 없는 e, `-er`·`-en` 이 붙은 말이다. 뒤돌아보는 정규식은 오래된 아이폰이 묶음째 읽지 못해 쓰지 않는다. */
const FOREIGN = /[qxz]|(?:^|[^n])g|c(?!h)|(?:^|[^u])ea|sh|oa|ou|ow|(?:^|[^a])ew|ck|[aeiou][bcdfgklmnprstvz]e$|(?:tt|pp|dd|mm|nn|kk|ll|[aeiou]t)e[nrl]$|.[aeiou].*er$|^[^aeiou]*[aeiou]r[tk]$/;

const isVowel = (letter: string | undefined): boolean => letter !== undefined && "aeiou".includes(letter);

/** 태국 사람이 흔히 쓰는 영어 별명인데 영어 소리 규칙이 다르게 읽는 것이다. 태국 글자로 친 같은 별명(`th-names.ts`)과 한글이 같다. */
export const ROMAN_NICKNAMES: ReadonlyMap<string, string> = new Map([
  ["earth", "어스"], ["guitar", "기타"], ["tiger", "타이거"], ["aof", "오프"], ["gift", "기프트"], ["view", "뷰"], ["beer", "비어"], ["ball", "볼"],
  ["fourth", "포스"], ["porsche", "포르셰"], ["oil", "오일"], ["guide", "가이드"], ["touch", "터치"], ["film", "필름"],
]);

/** 태국 이름처럼 끝까지 갈리지 않으면 null 이다. 소문자만 받는다. */
export function speakRomanThai(word: string): readonly Spoken[] | null {
  if (!/^[a-z]{2,}$/.test(word) || FOREIGN.test(word)) return null;
  const text = STEMS.reduce((now, [from, to]) => now.replace(from, to), word);
  const spoken: Spoken[] = [];
  for (let at = 0; at < text.length; ) {
    const tense = text.startsWith("Pr", at);
    const [letters, onset] = tense ? ["Pr", "ปร"] : (ONSETS.find(([one]) => text.startsWith(one, at)) ?? ["", "อ"]);
    // 첫소리 없는 글자는 낱말의 첫머리나 받침 뒤에만 온다.
    if (letters === "" && spoken.length > 0 && spoken.at(-1)!.coda === "") return null;
    at += letters.length;
    // 뒤에 홀소리가 오면 w·y·r 은 다음 글자의 첫소리다. `Thanawat` 의 aw 는 한 소리가 아니다.
    const found = VOWELS.find(([one]) => text.startsWith(one, at) && !(/[wyr]$/.test(one) && isVowel(text[at + one.length])));
    if (found === undefined) return null;
    at += found[0].length;
    // 홀소리 뒤의 r 과 h 는 길게 읽으라는 표시일 뿐이다(`porn` 폰, `Fah` 파). th·ph·kh 의 h 는 첫소리에서 이미 읽었다.
    if (/^[rh](?![aeiou])/.test(text.slice(at))) at += 1;
    const [closing] = /^(?:ng|[ktpnml])/.exec(text.slice(at)) ?? [];
    // 뒤에 홀소리나 h 가 오면 받침이 아니라 다음 글자의 첫소리다. ng 는 늘 받침이다.
    const opens = closing !== undefined && closing !== "ng" && (isVowel(text[at + 1]) || (text[at + 1] === "h" && closing !== "n" && closing !== "m") || (/^[ktp][rlw]/.test(text.slice(at)) && isVowel(text[at + 2])));
    const coda = closing === undefined || opens ? "" : CODAS[closing]!;
    if (coda !== "") at += closing!.length;
    // `Aom` 의 ao 는 「아오」 가 아니라 길게 읽는 「오」 다.
    spoken.push({ onset, vowels: found[0] === "ao" && coda !== "" ? "ㅗ" : found[1], coda });
  }
  return spoken;
}
