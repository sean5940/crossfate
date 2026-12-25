import { notFound } from "next/navigation";
import { connection } from "next/server";

import {
  isAbroadYear,
  isAbroadYearLocale,
  isBirthYearLocale,
  type AbroadYear,
  type AbroadYearLocale,
  type BirthYearLocale,
} from "@/i18n/birth-year-locales";
import { pageContext } from "@/i18n/server";
import { yearInfoOf } from "@/lib/birth-year/years";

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

/** 해 소개 쪽의 언어와 해다. 해외 언어에는 글을 쓴 해만 있고 그 밖의 짝은 404 다. */
export async function yearInfoRequest(
  params: Promise<{ locale: string; year: string }>,
): Promise<{ now: Date } & ({ locale: BirthYearLocale; year: number } | { locale: AbroadYearLocale; year: AbroadYear })> {
  const { locale } = await pageContext(params);
  const year = yearInfoOf((await params).year);
  if (year === null) notFound();
  if (isBirthYearLocale(locale)) {
    await connection();
    return { locale, year, now: new Date() };
  }
  if (!isAbroadYearLocale(locale) || !isAbroadYear(year)) notFound();
  await connection();
  return { locale, year, now: new Date() };
}
