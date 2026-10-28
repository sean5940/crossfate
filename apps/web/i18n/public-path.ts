/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */
// TASK-0a 스텁, 몸체는 TASK-1 이 채운다.
import type { SupportedLocale } from "./config";

export function publicPath(locale: SupportedLocale, rest: string): string {
  return "";
}

/** 스텁 규칙: splitPublicPath('/') = { locale: 'ko', rest: '' } (홈의 rest 는 빈 문자열). */
export function splitPublicPath(
  pathname: string,
  env?: Readonly<Record<string, string | undefined>>,
): { locale: SupportedLocale; rest: string } | null {
  return null;
}
