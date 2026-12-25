// 한 해 소개(/year/2027). 한국어에는 목록(YEAR_INFO_YEARS)의 모든 해가 있다. 해외 언어에는 한국 설날을 소개하는 해(ABROAD_YEARS)만 있다.
import type { Metadata } from "next";
import type { JSX } from "react";

import { AbroadYearSheet } from "@/components/birth-year/AbroadYearSheet";
import { yearInfoRequest } from "@/components/birth-year/birth-year-page";
import { YearInfoSheet } from "@/components/birth-year/YearInfoSheet";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { isAbroadYearLocale } from "@/i18n/birth-year-locales";
import { abroadYearJsonLd, abroadYearMetadata, birthYearJsonLd, birthYearMetadata } from "@/server/seo/birth-year-head";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string; year: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, now, year } = await yearInfoRequest(params);
  return isAbroadYearLocale(locale) ? abroadYearMetadata(year, locale) : birthYearMetadata({ kind: "year", year }, locale, now);
}

export default async function YearInfoPage({ params }: Params): Promise<JSX.Element> {
  const request = await yearInfoRequest(params);
  const { locale, now, year } = request;
  const blocks = isAbroadYearLocale(locale) ? abroadYearJsonLd(year, locale) : birthYearJsonLd({ kind: "year", year }, locale, now);
  return (
    <>
      {blocks.map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      {request.locale === "ko" ? <YearInfoSheet {...request} /> : <AbroadYearSheet {...request} />}
    </>
  );
}
