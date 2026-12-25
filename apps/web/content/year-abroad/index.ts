/**
 * 해외 사람에게 한국 설날을 소개하는 글이다(`/en/year/2027`, `/ja/year/2027`). 두 언어 글이 다 딸려 오므로 서버에서만 부른다.
 * 날짜와 나이는 틀의 `{이름}` 자리에 계산한 값을 넣는다. 합삭 시각과 띠 이야기는 2027년에 맞춘 글이다.
 */
import type { AbroadYearLocale } from "@/i18n/birth-year-locales";

import en from "./en.json";
import ja from "./ja.json";

export type AbroadYearCopy = typeof en;

const COPY: Readonly<Record<AbroadYearLocale, AbroadYearCopy>> = { en, ja };

export function abroadYearCopy(locale: AbroadYearLocale): AbroadYearCopy {
  return COPY[locale];
}
