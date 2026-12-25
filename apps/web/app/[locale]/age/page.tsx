// 만 나이 계산기와 나이표(/age). 번역한 언어(BIRTH_YEAR_LOCALES)에만 있고 나머지는 404 다.
import type { Metadata } from "next";
import type { JSX } from "react";

import { AgeIndex } from "@/components/birth-year/AgeIndex";
import { birthYearRequest } from "@/components/birth-year/birth-year-page";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { birthYearJsonLd, birthYearMetadata } from "@/server/seo/birth-year-head";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, now } = await birthYearRequest(params);
  return birthYearMetadata({ kind: "age" }, locale, now);
}

export default async function AgePage({ params }: Params): Promise<JSX.Element> {
  const { locale, now } = await birthYearRequest(params);
  return (
    <>
      {birthYearJsonLd({ kind: "age" }, locale, now).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <AgeIndex locale={locale} now={now} />
    </>
  );
}
