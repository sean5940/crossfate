/** 화면을 열지 못했을 때의 글이다. 모든 쪽의 브라우저 묶음에 실리므로 네 칸만 둔다. */
import { DEFAULT_LOCALE, isSupportedLocale, type SupportedLocale } from "./config";
import dictionary from "./error-screen.json";

export type ErrorScreenCopy = (typeof dictionary)["ko"];

/** 언어를 더하고 글을 빠뜨리면 여기서 타입 오류가 난다. */
export const ERROR_SCREEN_COPY: Readonly<Record<SupportedLocale, ErrorScreenCopy>> = dictionary;

/** `fr`·`pt-br` 처럼 언어 이름으로 보이는 첫 칸이다. 우리 화면 이름은 모두 세 글자가 넘는다. */
const LANGUAGE_LIKE = /^[a-z]{2}(?:-[a-z0-9]+)*$/i;

/** 언어 레이아웃이 던져 화면 언어를 받지 못할 때 주소의 첫 칸으로 고른다. 접두어 없는 주소는 한국어다. */
export function errorLocaleOf(pathname: string): SupportedLocale {
  const first = pathname.split("/")[1] ?? "";
  if (isSupportedLocale(first)) return first;
  return LANGUAGE_LIKE.test(first) ? "en" : DEFAULT_LOCALE;
}
