/** 띠 순서 쪽(`/zodiac`)의 글이다. 언어마다 새로 썼고 서버에서만 부른다. 브라우저 부품에는 쓰는 글만 넘긴다. */
import type { ZodiacLocale } from "@/i18n/zodiac-locales";

import en from "./en.json";
import ja from "./ja.json";
import ko from "./ko.json";

export interface ZodiacSignCopy {
  name: string;
  /** 지지 한 글자의 소리다. */
  sound: string;
  /** 외국어 화면에만 있는 한국어 이름과 그 소리다. */
  native?: string;
  say?: string;
}

export interface ZodiacCopy extends Omit<typeof ko, "signs" | "chant"> {
  signs: readonly ZodiacSignCopy[];
  /** `sounds` 는 표의 소리와 외우는 소리가 다른 언어에만 있다. */
  chant: { title: string; text: string; sounds?: readonly string[] };
}

const COPY: Readonly<Record<ZodiacLocale, ZodiacCopy>> = { ko, en, ja };

export function zodiacCopy(locale: ZodiacLocale): ZodiacCopy {
  return COPY[locale];
}
