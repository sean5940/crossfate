/** 만세력 화면에서 서버가 그리는 보기 표와 읽는 법의 글이다. 한국어 파일이 곧 타입이고 브라우저에는 보내지 않는다. */
import type { AppLocale } from "@/i18n/config";

import en from "./en.json";
import ja from "./ja.json";
import ko from "./ko.json";
import th from "./th.json";
import vi from "./vi.json";
import zhHant from "./zh-hant.json";

export type ManseGuideCopy = typeof ko;

const COPY: Readonly<Record<AppLocale, ManseGuideCopy>> = { ko, en, ja, "zh-hant": zhHant, th, vi };

export function manseGuideCopy(locale: AppLocale): ManseGuideCopy {
  return COPY[locale];
}
