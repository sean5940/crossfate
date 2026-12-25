import { notFound } from "next/navigation";
import { connection } from "next/server";

import { isBirthYearLocale, type BirthYearLocale } from "@/i18n/birth-year-locales";
import { pageContext } from "@/i18n/server";

/**
 * 쪽의 언어와 요청 받은 때다. 꺼진 언어와 글이 없는 언어는 404 다.
 * 새해가 되는 순간 나이가 넘어가야 해서 빌드 때가 아니라 요청마다 시계를 읽는다.
 */
export async function birthYearRequest(params: Promise<{ locale: string }>): Promise<{ locale: BirthYearLocale; now: Date }> {
  const { locale } = await pageContext(params);
  if (!isBirthYearLocale(locale)) notFound();
  await connection();
  return { locale, now: new Date() };
}
