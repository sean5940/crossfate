/** 제사 순서(/jesa)다. 글이 있는 언어(`JESA_LOCALES`)에만 있고 다른 언어는 404 다. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { JSX } from "react";

import { OrderPage } from "@/components/jesa/OrderPage";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { isJesaLocale, type JesaLocale } from "@/i18n/jesa-locales";
import { pageContext } from "@/i18n/server";
import { jesaJsonLd, jesaMetadata } from "@/server/seo/jesa-head";

interface PageProps {
  params: Promise<{ locale: string }>;
}

async function localeOf({ params }: PageProps): Promise<JesaLocale> {
  const { locale } = await pageContext(params);
  if (!isJesaLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  return jesaMetadata("jesa", await localeOf(props));
}

export default async function JesaRoute(props: PageProps): Promise<JSX.Element> {
  const locale = await localeOf(props);
  // 쿠팡 배너를 켜는 날이 있어 요청마다 시계를 읽는다.
  await connection();
  return (
    <>
      {jesaJsonLd("jesa", locale).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <OrderPage locale={locale} now={new Date()} />
    </>
  );
}
