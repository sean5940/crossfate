// 사주 계산 방법과 사주 시간표(/method). 글이 있는 언어(`METHOD_LOCALES`)에만 있고 다른 언어는 404 다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { MethodPage } from "@/components/method/MethodPage";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { isMethodLocale, type MethodLocale } from "@/i18n/method-locales";
import { pageContext } from "@/i18n/server";
import { methodJsonLd, methodMetadata } from "@/server/seo/method-head";

type Params = { params: Promise<{ locale: string }> };

async function localeOf({ params }: Params): Promise<MethodLocale> {
  const { locale } = await pageContext(params);
  if (!isMethodLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata(props: Params): Promise<Metadata> {
  return methodMetadata(await localeOf(props));
}

export default async function Page(props: Params): Promise<JSX.Element> {
  const locale = await localeOf(props);
  return (
    <>
      {methodJsonLd(locale).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <MethodPage locale={locale} />
    </>
  );
}
