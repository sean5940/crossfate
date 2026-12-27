/** 입춘 날짜와 입춘첩(/jeolgi/ipchun)이다. 글이 있는 언어(`JEOLGI_LOCALES`)에만 있고 다른 언어는 404 다. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { JSX } from "react";

import { IpchunPage } from "@/components/ipchun/IpchunPage";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { isJeolgiLocale, type JeolgiLocale } from "@/i18n/jeolgi-locales";
import { pageContext } from "@/i18n/server";
import { ipchunJsonLd, ipchunMetadata } from "@/server/seo/ipchun-head";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ locale: string }>;
}

async function localeOf({ params }: PageProps): Promise<JeolgiLocale> {
  const { locale } = await pageContext(params);
  if (!isJeolgiLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const locale = await localeOf(props);
  await connection();
  return ipchunMetadata(locale, new Date());
}

export default async function IpchunRoute(props: PageProps): Promise<JSX.Element> {
  const locale = await localeOf(props);
  // 남은 날수와 첫 줄이 날짜를 따라 바뀌어 요청마다 시계를 읽는다.
  await connection();
  const now = new Date();
  return (
    <>
      {ipchunJsonLd(locale, now).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <IpchunPage locale={locale} now={now} />
    </>
  );
}
