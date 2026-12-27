/**
 * 사주 계산 방법 쪽의 언어별 글이다. 글은 `copy/<언어>.json` 에 있고 한국어 파일이 곧 타입이다.
 * 모든 언어의 글이 다 딸려 오므로 서버에서만 부른다.
 *
 * 글에 적힌 시각과 기둥 이름과 개수는 `server/method/__tests__/method-copy.test.ts` 가 엔진 값과 견준다.
 */
import type { MethodLocale } from "@/i18n/method-locales";

import en from "./copy/en.json";
import ja from "./copy/ja.json";
import ko from "./copy/ko.json";
import th from "./copy/th.json";
import zhHant from "./copy/zh-hant.json";

export type MethodCopy = typeof ko;

const COPY: Readonly<Record<MethodLocale, MethodCopy>> = { ko, en, ja, "zh-hant": zhHant, th };

export function methodCopy(locale: MethodLocale): MethodCopy {
  return COPY[locale];
}
