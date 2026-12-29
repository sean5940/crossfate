/** 낱말 사이를 띄지 않는 글에서 줄을 바꿔도 되는 자리를 찾는다. 그림에 적는 글처럼 브라우저가 줄을 나눠 주지 않는 곳에서 쓴다. 순수 모듈이다. */

/** 줄 첫머리에 두지 않는 글자다. 닫는 부호와 일본어의 작은 가나·긴소리표다. */
export const NOT_FIRST = /^[\p{Pe}\p{Pf}.,!?:;~\u2026\u3001\u3002\uff01\uff0c\uff0e\uff1a\uff1b\uff1f\u30fc\u3005\u3041\u3043\u3045\u3047\u3049\u3063\u3083\u3085\u3087\u30a1\u30a3\u30a5\u30a7\u30a9\u30c3\u30e3\u30e5\u30e7]/u;
/** 줄 끝에 두지 않는 여는 부호다. */
export const NOT_LAST = /[\p{Ps}\p{Pi}]$/u;

export const HAS_THAI = /[\u0e01-\u0e4e]/;

/** 태국어를 낱말로 나눈다. 앞말에 붙는 부호(\u0e46, \u0e2f)와 닫는 부호는 앞에, 여는 부호는 뒤에 붙인다. 사전이 기기마다 달라 서버가 그리는 글에는 쓰지 않는다. 사전이 없는 브라우저에서는 null 이다. */
export function thaiWords(text: string): string[] | null {
  if (typeof Intl.Segmenter !== "function") return null;
  const dictionary = new Intl.Segmenter("th", { granularity: "word" });
  const words: string[] = [];
  const add = (piece: string) => {
    const last = words.at(-1);
    if (last !== undefined && (/^[\u0e46\u0e2f]/.test(piece) || NOT_FIRST.test(piece) || NOT_LAST.test(last))) words[words.length - 1] = last + piece;
    else words.push(piece);
  };
  // 되풀이 부호를 붙여 쓴 글을 통째로 넘기면 사전이 그 앞의 낱말을 엉뚱한 데서 자른다.
  for (const part of text.split(/(\u0e46+)/)) {
    if (part.startsWith("\u0e46")) add(part);
    else for (const { segment } of dictionary.segment(part)) add(segment);
  }
  return words;
}

const EN_MONTH = /\b(January|February|March|April|May|June|July|August|September|October|November|December) (?=\d)/g;
/** 영어의 시각과 AM·PM 사이다. */
const EN_CLOCK = /(\d) (?=[AP]M\b)/g;
/** 숫자와 단위(년·월·일·시·분·주·살), 달과 날, 날과 요일의 괄호, 그리고 「대만」·「한국」 의 두 글자 사이다. */
const CJK_PAIR = /\d(?=[\u5e74\u6708\u65e5\u6642\u9ede\u5206\u9031\u5929\u6b72\u6b73])|\u6708(?=\d)|\u65e5(?=\uff08)|\u53f0(?=\u7063)|\u97d3(?=\u570b)/g;
/** 요일이나 자료의 언어를 적은 짧은 괄호다. 로마자는 스스로 갈리지 않아 뺀다. */
const SHORT_BRACKET = /\uff08[^\uff08\uff09A-Za-z]{1,4}\uff09/g;
/** 음절을 붙임표로 이은 한국말 소리다. */
const THAI_SOUND = /-(?=[\u0e01-\u0e4e])/g;

/** 줄이 바뀌면 읽기 나쁜 자리에 보이지 않는 이음 글자를 넣는다. 문서 제목과 같아야 하는 h1 에는 쓰지 않는다. */
export function heldWords(text: string, locale: string): string {
  if (locale === "en") return text.replace(EN_MONTH, "$1\u00a0").replace(EN_CLOCK, "$1\u00a0");
  if (locale === "th") return text.replace(THAI_SOUND, "-\u2060");
  if (locale !== "ja" && locale !== "zh-hant") return text;
  return text.replace(SHORT_BRACKET, (bracket) => [...bracket].join("\u2060")).replace(CJK_PAIR, "$&\u2060");
}
