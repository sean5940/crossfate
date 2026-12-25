import { headers } from "next/headers";

import type { Locale } from "@crossfate/narrate";

import { defaultCountry } from "./place";

/**
 * 출생지 입력에서 처음 골라 둘 나라.
 *
 * Cloudflare 가 접속한 나라를 `cf-ipcountry` 헤더로 알려 준다. 개발 서버처럼
 * 헤더가 없으면 화면 언어로 짐작한다. 한국어 화면은 늘 한국이라 헤더를 읽지 않는다.
 */
export async function visitorCountry(locale: Locale): Promise<string> {
  if (locale === "ko") return defaultCountry(locale);
  const h = await headers();
  return defaultCountry(locale, h.get("cf-ipcountry"));
}
