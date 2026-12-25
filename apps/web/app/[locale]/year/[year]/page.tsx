// 한 해 소개(/year/2027). 번역한 언어(BIRTH_YEAR_LOCALES)에만 있고 목록(YEAR_INFO_YEARS) 밖의 해는 404 다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { birthYearRequest } from "@/components/birth-year/birth-year-page";
import { YearInfoSheet } from "@/components/birth-year/YearInfoSheet";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import type { BirthYearLocale } from "@/i18n/birth-year-locales";
import { yearInfoOf } from "@/lib/birth-year/years";
import { birthYearJsonLd, birthYearMetadata } from "@/server/seo/birth-year-head";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string; year: string }> };

async function yearRequest(params: Params["params"]): Promise<{ locale: BirthYearLocale; now: Date; year: number }> {
  const request = await birthYearRequest(params);
  const year = yearInfoOf((await params).year);
  if (year === null) notFound();
  return { ...request, year };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, now, year } = await yearRequest(params);
  return birthYearMetadata({ kind: "year", year }, locale, now);
}

export default async function YearInfoPage({ params }: Params): Promise<JSX.Element> {
  const { locale, now, year } = await yearRequest(params);
  return (
    <>
      {birthYearJsonLd({ kind: "year", year }, locale, now).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <YearInfoSheet locale={locale} year={year} now={now} />
    </>
  );
}
