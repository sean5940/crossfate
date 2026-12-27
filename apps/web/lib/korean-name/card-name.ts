/** 이름 자료와 그 언어의 뜻, 글자 윤곽선을 카드가 받는 꼴로 묶는다. 서버와 브라우저가 함께 쓴다. */
import type { KoreanName } from "@crossfate/engines/korean-name/names";
import { thaiName } from "@crossfate/engines/korean-name/thai";

import type { NameTexts } from "@/content/korean-name";
import type { KoreanNameLocale } from "@/i18n/korean-name-locales";

import type { CardName } from "./card";

export interface NameGlyphs {
  hangul: Readonly<Record<string, string>>;
  hanja: Readonly<Record<string, string>>;
}

type Spelled = Pick<KoreanName, "hangul" | "hanja" | "kana" | "roman">;

/** 소리를 적은 이름이다. 일본어는 가나, 태국어는 태국 글자, 나머지는 로마자다. 한글 이름 자체를 말하는 자리(부르는 소리, 때마다 많은 이름)에 쓴다. */
export function soundOf(name: Spelled, locale: KoreanNameLocale): string {
  if (locale === "th") return thaiName(name.hangul);
  return locale === "ja" ? name.kana : name.roman;
}

/** 크게 쓰는 이름이다. 번체 화면만 소리 대신 한자로 쓴다. */
export function readingOf(name: Spelled, locale: KoreanNameLocale): string {
  return locale === "zh-hant" ? name.hanja : soundOf(name, locale);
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
  const breaks = texts.breaks?.[name.id];
  return {
    id: name.id,
    element: name.element,
    hangul: strokesOf(name.hangul, glyphs.hangul),
    hanja: strokesOf(name.hanja, glyphs.hanja),
    ...nameWords(name, locale, texts),
    // 드문 한자(\u65fc, \u7498, \u6f7e)는 기기의 번체 글꼴에 없을 수 있어 이름 한자만 담은 글꼴로 쓴다.
    readingFamily: locale === "zh-hant" ? "hanja" : "serif",
    ...(breaks === undefined ? {} : { meaningPieces: breaks.split("|") }),
  };
}
