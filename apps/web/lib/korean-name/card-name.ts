/** 이름 자료와 그 언어의 뜻, 글자 윤곽선을 카드가 받는 꼴로 묶는다. 서버와 브라우저가 함께 쓴다. */
import type { KoreanName } from "@crossfate/engines/korean-name/names";

import type { NameTexts } from "@/content/korean-name";
import type { KoreanNameLocale } from "@/i18n/korean-name-locales";

import type { CardName } from "./card";

export interface NameGlyphs {
  hangul: Readonly<Record<string, string>>;
  hanja: Readonly<Record<string, string>>;
}

/** 크게 쓰는 읽는 이름이다. 일본어 화면은 가나로 읽는다. */
export function readingOf(name: Pick<KoreanName, "roman" | "kana">, locale: KoreanNameLocale): string {
  return locale === "ja" ? name.kana : name.roman;
}

export function meaningOf(name: Pick<KoreanName, "id">, texts: NameTexts): string {
  const found = texts.names[name.id]?.meaning;
  if (found === undefined) throw new Error(`${name.id}번 이름의 뜻이 없다`);
  return found;
}

function strokesOf(text: string, glyphs: Readonly<Record<string, string>>): string[] {
  return [...text].map((char) => {
    const strokes = glyphs[char];
    if (strokes === undefined) throw new Error(`${char} 의 윤곽선이 없다. names:glyphs 를 다시 돌린다`);
    return strokes;
  });
}

/** 카드에 글꼴로 쓰는 이름의 글이다. */
export function nameWords(name: KoreanName, locale: KoreanNameLocale, texts: NameTexts): Pick<CardName, "reading" | "sound" | "meaning"> {
  return {
    reading: readingOf(name, locale),
    sound: locale === "en" ? (texts.names[name.id]?.say ?? name.roman) : name.roman,
    meaning: meaningOf(name, texts),
  };
}

export function cardNameOf(name: KoreanName, locale: KoreanNameLocale, texts: NameTexts, glyphs: NameGlyphs): CardName {
  return {
    id: name.id,
    element: name.element,
    hangul: strokesOf(name.hangul, glyphs.hangul),
    hanja: strokesOf(name.hanja, glyphs.hanja),
    ...nameWords(name, locale, texts),
  };
}
