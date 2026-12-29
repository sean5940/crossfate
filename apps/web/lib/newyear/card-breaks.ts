/**
 * 연하장 글에서 줄을 바꿔도 되는 자리를 `BREAK` 로 표시한다. `cardScene` 이 이 자리와 빈칸에서만 줄을 나눈다.
 * 화면의 카드와 내보내는 그림이 표시한 글 하나를 함께 쓰므로 같은 자리에서 끊긴다.
 */
import type { NewyearCardLocale } from "@/i18n/newyear-card-locales";
import { HAS_THAI, NOT_FIRST, NOT_LAST, thaiWords } from "@/lib/i18n/line-breaks";

import { BREAK, GLUE } from "./card-scene";

/** 새해를 뜻하는 한 낱말인데 사전이 둘로 나눈다. */
const THAI_NEW_YEAR = new RegExp(`(\u0e1b\u0e35)${BREAK}(\u0e43\u0e2b\u0e21\u0e48)`, "g");
/** 사전이 없는 브라우저에서 태국 글자를 나누는 단위다. 앞뒤와 위아래에 붙는 모음과 부호를 떼지 않는다. */
const THAI_CLUSTERS = /[\u0e40-\u0e44]?[\u0e01-\u0e2f][\u0e30-\u0e3a\u0e45-\u0e4e]*|[^]/g;

function markThai(text: string): string {
  if (!HAS_THAI.test(text)) return text;
  return text
    .split(/(\s+)/)
    .map((part) => (HAS_THAI.test(part) ? (thaiWords(part) ?? part.match(THAI_CLUSTERS) ?? [part]).join(BREAK) : part))
    .join("")
    .replace(THAI_NEW_YEAR, "$1$2");
}

const FULL_WIDTH = /[\u3000-\u9fff\uff00-\uffef]/;

/** 사람이 고쳐 쓴 번체 글은 글자마다 끊을 수 있다. 닫는 부호는 앞 글자에, 여는 부호는 뒤 글자에, 「2027」 같은 숫자는 뒤의 단위에 붙인다. */
function markHan(text: string): string {
  let marked = "";
  let before = "";
  for (const char of text) {
    const free = before !== "" && (FULL_WIDTH.test(before) || FULL_WIDTH.test(char)) && !/[\s\d]/.test(before) && !/\s/.test(char);
    marked += free && !NOT_FIRST.test(char) && !NOT_LAST.test(before) ? BREAK + char : char;
    before = char;
  }
  return marked;
}

/**
 * 이미 표시한 글은 그대로 둔다. 준비된 인사말은 서버가 자료(`content/newyear/card-breaks/`)로 표시해 넘긴다.
 * 태국어 낱말 사전은 기기마다 달라 사람이 고쳐 쓴 글에만 쓴다. 그 글은 브라우저에서만 그린다.
 */
export function markBreaks(locale: NewyearCardLocale, text: string): string {
  if (text.includes(BREAK)) return text;
  if (locale === "th") return markThai(text);
  return locale === "zh-hant" ? markHan(text) : text;
}

/** 고쳐 쓰지 않는 번체 제목이다. 낱말 가운데의 표시를 지워 낱말 사이에서만 끊는다. 사전이 없는 브라우저에서는 글자마다 끊는다. */
export function markWords(locale: NewyearCardLocale, text: string): string {
  const marked = markBreaks(locale, text);
  if (locale !== "zh-hant" || typeof Intl.Segmenter !== "function") return marked;
  const starts = new Set([...new Intl.Segmenter("zh-Hant", { granularity: "word" }).segment(text)].map(({ index }) => index));
  let at = 0;
  return marked
    .split(BREAK)
    .map((piece) => {
      const joined = starts.has(at) && at > 0 ? BREAK + piece : piece;
      at += piece.length;
      return joined;
    })
    .join("");
}

/** 화면과 보내는 글에는 보이지 않는 표시를 남기지 않는다. */
export const withoutBreaks = (text: string): string => text.replaceAll(BREAK, "").replaceAll(GLUE, "");

const AFTER_HELLO: Readonly<Record<NewyearCardLocale, string>> = { ko: ". ", en: ". ", ja: ". ", "zh-hant": "\u3002", th: " " };

/** 그림 설명에 적을 머리 인사와 글이다. */
export const helloAndText = (locale: NewyearCardLocale, hello: string, text: string): string => `${hello}${AFTER_HELLO[locale]}${text}`;
