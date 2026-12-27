/**
 * 한글 이름을 태국 글자로 적는다. 하위 경로 `@crossfate/engines/korean-name/thai` 로 부른다.
 *
 * 바탕은 태국 왕립학사원 기준의 한국어 표기 지침이다(https://th.wikipedia.org/wiki/การเขียนคำทับศัพท์ภาษาเกาหลี ).
 * 이름은 성 뒤에 오므로 첫 닿소리도 낱말 가운데 소리로 적는다(지민 จีมิน, 가은 กาอึน).
 * 짧은소리 부호(U+0E47)는 태국 매체와 팬이 쓰는 대로 뺀다(서현 ซอฮยอน).
 */
const ONSETS = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const VOWELS = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
const CODAS = " ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";

/** 이름에 쓰지 않는 된소리와 겹받침은 담지 않는다. 없는 소리가 들어오면 멈춘다. */
const THAI_ONSET: Readonly<Record<string, string>> = { ㄱ: "ก", ㄴ: "น", ㄷ: "ด", ㄹ: "ร", ㅁ: "ม", ㅂ: "บ", ㅅ: "ซ", ㅇ: "", ㅈ: "จ", ㅊ: "ช", ㅋ: "ค", ㅌ: "ท", ㅍ: "พ", ㅎ: "ฮ" };
const THAI_CODA: Readonly<Record<string, string>> = { " ": "", ㄱ: "ก", ㄴ: "น", ㄷ: "ด", ㄹ: "ล", ㅁ: "ม", ㅂ: "บ", ㅇ: "ง" };

/** `_` 는 첫 닿소리 자리다. 받침이 없을 때와 있을 때다. */
const THAI_VOWEL: Readonly<Record<string, readonly [string, string]>> = {
  ㅏ: ["_า", "_ั"],
  ㅐ: ["แ_", "แ_"],
  ㅓ: ["_อ", "_อ"],
  ㅔ: ["เ_", "เ_"],
  ㅗ: ["โ_", "_"],
  ㅜ: ["_ู", "_ุ"],
  ㅡ: ["_ือ", "_ึ"],
  ㅣ: ["_ี", "_ิ"],
};

/** 겹홀소리는 첫 닿소리 뒤에 ย 나 ว 를 놓고 홑홀소리처럼 적는다. ㅢ 는 첫소리 ㅎ 뒤에서 나는 대로 ㅣ 로 적는다. */
const GLIDES: Readonly<Record<string, readonly [string, string]>> = {
  ㅑ: ["ย", "ㅏ"],
  ㅒ: ["ย", "ㅐ"],
  ㅕ: ["ย", "ㅓ"],
  ㅖ: ["ย", "ㅔ"],
  ㅛ: ["ย", "ㅗ"],
  ㅠ: ["ย", "ㅜ"],
  ㅘ: ["ว", "ㅏ"],
  ㅙ: ["ว", "ㅐ"],
  ㅚ: ["ว", "ㅔ"],
  ㅞ: ["ว", "ㅔ"],
  ㅝ: ["ว", "ㅓ"],
  ㅟ: ["ว", "ㅣ"],
  ㅢ: ["", "ㅣ"],
};

function syllable(char: string): string {
  const code = char.charCodeAt(0) - 0xac00;
  const onset = ONSETS.charAt(Math.floor(code / 588));
  const vowel = VOWELS.charAt(Math.floor((code % 588) / 28));
  const coda = THAI_CODA[CODAS.charAt(code % 28)];
  const [glide, base] = GLIDES[vowel] ?? ["", vowel];
  // ㅅ 은 ㅣ·ㅟ 앞에서 소리가 바뀐다.
  const head = onset === "ㅅ" && (vowel === "ㅣ" || vowel === "ㅟ") ? "ช" : THAI_ONSET[onset];
  const shape = THAI_VOWEL[base]?.[coda === "" ? 0 : 1];
  if (head === undefined || coda === undefined || shape === undefined) throw new Error(`${char} 를 태국 글자로 적을 수 없다`);
  // 홀소리 글자가 앉을 닿소리다. 첫소리가 없으면 อ 가 자리를 지킨다.
  return glide === "" ? shape.replace("_", head || "อ") + coda : head + shape.replace("_", glide) + coda;
}

export function thaiName(hangul: string): string {
  return [...hangul].map(syllable).join("");
}
