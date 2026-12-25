/** 설날 날짜와 연휴, 중국 춘절과 하루 다른 까닭(/seollal). 글이 있는 언어(`SEOLLAL_LOCALES`)에만 있고 다른 언어는 404 다. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { JSX } from "react";

import { SeollalPage } from "@/components/seollal/SeollalPage";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { isSeollalLocale, type SeollalLocale } from "@/i18n/seollal-locales";
import { pageContext } from "@/i18n/server";
import { seollalJsonLd, seollalMetadata } from "@/server/seo/seollal-head";

interface PageProps {
  params: Promise<{ locale: string }>;
}

async function localeOf({ params }: PageProps): Promise<SeollalLocale> {
  // 남은 날수와 첫 화면이 날마다 바뀐다. 빌드 때 굳으면 설날이 지나도 옛 답이 남는다.
  await connection();
  const { locale } = await pageContext(params);
  if (!isSeollalLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  return seollalMetadata(await localeOf(props));
}

export default async function SeollalRoute(props: PageProps): Promise<JSX.Element> {
  const locale = await localeOf(props);
  return (
    <>
      {seollalJsonLd(locale).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <SeollalPage locale={locale} now={new Date()} />
    </>
  );
}
