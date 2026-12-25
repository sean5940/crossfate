// 태어난 해 하나의 나이와 띠(/age/1993). 1941~2020년만 있고 다른 해와 글이 없는 언어는 404 다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { AgeYearSheet } from "@/components/birth-year/AgeYearSheet";
import { birthYearRequest } from "@/components/birth-year/birth-year-page";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import type { BirthYearLocale } from "@/i18n/birth-year-locales";
import { ageYearOf } from "@/lib/birth-year/years";
import { birthYearJsonLd, birthYearMetadata } from "@/server/seo/birth-year-head";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string; year: string }> };

async function ageYearRequest(params: Params["params"]): Promise<{ locale: BirthYearLocale; now: Date; year: number }> {
  const request = await birthYearRequest(params);
  const year = ageYearOf((await params).year);
  if (year === null) notFound();
  return { ...request, year };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, now, year } = await ageYearRequest(params);
  return birthYearMetadata({ kind: "age_year", year }, locale, now);
}

export default async function AgeYearPage({ params }: Params): Promise<JSX.Element> {
  const { locale, now, year } = await ageYearRequest(params);
  return (
    <>
      {birthYearJsonLd({ kind: "age_year", year }, locale, now).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <AgeYearSheet locale={locale} year={year} now={now} />
    </>
  );
}
