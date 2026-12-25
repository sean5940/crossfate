/** 이름 궁합(/name-match). 글이 있는 언어(`NAME_MATCH_LOCALES`)에만 있고 다른 언어는 404 다. 이름은 서버로 오지 않는다. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { NameMatchPage } from "@/components/name-match/NameMatchPage";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { isNameMatchLocale, type NameMatchLocale } from "@/i18n/name-match-locales";
import { pageContext } from "@/i18n/server";
import { nameMatchJsonLd, nameMatchMetadata } from "@/server/seo/name-match-head";

interface PageProps {
  params: Promise<{ locale: string }>;
}

async function localeOf({ params }: PageProps): Promise<NameMatchLocale> {
  const { locale } = await pageContext(params);
  if (!isNameMatchLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  return nameMatchMetadata(await localeOf(props));
}

export default async function NameMatchRoute(props: PageProps): Promise<JSX.Element> {
  const locale = await localeOf(props);
  return (
    <>
      {nameMatchJsonLd(locale).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <NameMatchPage locale={locale} />
    </>
  );
}
