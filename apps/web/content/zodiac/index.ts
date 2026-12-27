/** 띠 순서 쪽(`/zodiac`)의 글이다. 언어마다 새로 썼고 서버에서만 부른다. 브라우저 부품에는 쓰는 글만 넘긴다. */
import type { ZodiacLocale } from "@/i18n/zodiac-locales";

import en from "./en.json";
import ja from "./ja.json";
import ko from "./ko.json";
import th from "./th.json";
import zhHant from "./zh-hant.json";

export interface ZodiacSignCopy {
  name: string;
  /** 지지 한 글자의 소리다. */
  sound: string;
  /** 외국어 화면에만 있는 한국어 이름과 그 소리다. */
  native?: string;
  say?: string;
}

export interface ZodiacCopy extends Omit<typeof ko, "signs" | "chant" | "toGanji"> {
  signs: readonly ZodiacSignCopy[];
  /** 육십갑자 예순 칸이다. 한국어는 `/ganji` 가 따로 있어 두지 않는다. */
  sixty?: typeof en.sixty;
  /** 예순 칸 자리에서 `/ganji` 로 보내는 글이다. 그 쪽이 있는 언어에만 있다. */
  toGanji?: { title: string; text: string };
  /** `sounds` 는 표의 소리와 외우는 소리가 다른 언어에만 있다. */
  chant: { title: string; text: string; sounds?: readonly string[] };
}

const COPY: Readonly<Record<ZodiacLocale, ZodiacCopy>> = { ko, en, ja, "zh-hant": zhHant, th };

export function zodiacCopy(locale: ZodiacLocale): ZodiacCopy {
  return COPY[locale];
}
