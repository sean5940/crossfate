/**
 * 언어 레이아웃까지 던져 화면 문구를 받지 못했을 때의 글이다. `ui.json` 의 `errorScreen` 과 같다(시험이 지킨다).
 * 모든 쪽의 브라우저 묶음에 실린다. 묶음을 작게 두려고 `config.ts` 를 부르지 않는다.
 */
import type { SupportedLocale } from "./config";
import dictionary from "./error-screen.json";

/** 언어를 더하고 글을 빠뜨리면 여기서 타입 오류가 난다. */
export const ERROR_SCREEN_COPY: Readonly<Record<SupportedLocale, (typeof dictionary)["ko"]>> = dictionary;

/** `fr`·`pt-br` 처럼 언어 이름으로 보이는 첫 칸이다. 우리 화면 이름은 모두 세 글자가 넘는다. */
const LANGUAGE_LIKE = /^[a-z]{2}(-|$)/i;

/** 주소의 첫 칸으로 언어를 고른다. 접두어 없는 주소는 한국어이고 모르는 언어는 영어다. */
export function errorLocaleOf(pathname: string): SupportedLocale {
  const first = pathname.split("/")[1] ?? "";
  if (Object.hasOwn(dictionary, first)) return first as SupportedLocale;
  return LANGUAGE_LIKE.test(first) ? "en" : "ko";
}
