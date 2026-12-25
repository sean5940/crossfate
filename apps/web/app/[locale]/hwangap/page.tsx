/** 환갑·칠순·팔순 나이(/hwangap). 글이 있는 언어(`HWANGAP_LOCALES`)에만 있고 다른 언어는 404 다. 넣은 생일은 서버로 오지 않는다. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { JSX } from "react";

import { HwangapPage } from "@/components/hwangap/HwangapPage";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { isHwangapLocale, type HwangapLocale } from "@/i18n/hwangap-locales";
import { pageContext } from "@/i18n/server";
import { hwangapJsonLd, hwangapMetadata } from "@/server/seo/hwangap-head";

interface PageProps {
  params: Promise<{ locale: string }>;
}

async function localeOf({ params }: PageProps): Promise<HwangapLocale> {
  // 해 숫자가 모두 오늘에서 나온다. 빌드 때 굳으면 새해가 돼도 지난해 답이 남는다.
  await connection();
  const { locale } = await pageContext(params);
  if (!isHwangapLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  return hwangapMetadata(await localeOf(props), new Date());
}

export default async function HwangapRoute(props: PageProps): Promise<JSX.Element> {
  const locale = await localeOf(props);
  const now = new Date();
  return (
    <>
      {hwangapJsonLd(locale, now).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <HwangapPage locale={locale} now={now} />
    </>
  );
}
