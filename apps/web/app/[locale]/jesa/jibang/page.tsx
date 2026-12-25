/** 지방 쓰는 법(/jesa/jibang)이다. 글이 있는 언어(`JIBANG_LOCALES`)에만 있고 다른 언어는 404 다. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { JibangPage } from "@/components/jesa/JibangPage";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { isJibangLocale, type JibangLocale } from "@/i18n/jesa-locales";
import { pageContext } from "@/i18n/server";
import { jesaJsonLd, jesaMetadata } from "@/server/seo/jesa-head";

interface PageProps {
  params: Promise<{ locale: string }>;
}

async function localeOf({ params }: PageProps): Promise<JibangLocale> {
  const { locale } = await pageContext(params);
  if (!isJibangLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  return jesaMetadata("jesa_jibang", await localeOf(props));
}

export default async function JesaJibangRoute(props: PageProps): Promise<JSX.Element> {
  const locale = await localeOf(props);
  return (
    <>
      {jesaJsonLd("jesa_jibang", locale).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <JibangPage locale={locale} />
    </>
  );
}
