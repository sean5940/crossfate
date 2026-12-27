/** 토정비결 조견표 쪽의 언어별 글이다. 한국어 파일이 곧 타입이고 숫자는 틀에 비워 둔다. 서버에서만 부른다. */
import type { TojeongLocale } from "@/i18n/tojeong-locales";

import en from "./en.json";
import ja from "./ja.json";
import ko from "./ko.json";
import th from "./th.json";
import zhHant from "./zh-hant.json";

export type TojeongCopy = typeof ko;

const COPY: Readonly<Record<TojeongLocale, TojeongCopy>> = { ko, en, ja, "zh-hant": zhHant, th };

export function tojeongCopy(locale: TojeongLocale): TojeongCopy {
  return COPY[locale];
}
