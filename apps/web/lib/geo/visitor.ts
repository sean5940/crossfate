import { headers } from "next/headers";

import type { Locale } from "@crossfate/narrate";

import { defaultCountry } from "./place";

/**
 * 출생지 입력에서 처음 골라 둘 나라.
 *
 * Cloudflare 가 접속한 나라를 `cf-ipcountry` 헤더로 알려 준다. 개발 서버처럼
 * 헤더가 없으면 화면 언어로 짐작한다.
 */
export async function visitorCountry(locale: Locale): Promise<string> {
  const h = await headers();
  return defaultCountry(locale, h.get("cf-ipcountry"));
}
