// 한국어로 서로 뭐라고 부르나(/en/what-to-call). 글이 있는 언어(`WHAT_TO_CALL_LOCALES`)에만 있고 다른 언어는 404 다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { WhatToCallPage } from "@/components/what-to-call/WhatToCallPage";
import { pageContext } from "@/i18n/server";
import { isWhatToCallLocale, type WhatToCallLocale } from "@/i18n/what-to-call-locales";
import { whatToCallJsonLd, whatToCallMetadata } from "@/server/seo/what-to-call-head";

type Params = { params: Promise<{ locale: string }> };

async function localeOf({ params }: Params): Promise<WhatToCallLocale> {
  const { locale } = await pageContext(params);
  if (!isWhatToCallLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata(props: Params): Promise<Metadata> {
  return whatToCallMetadata(await localeOf(props));
}

export default async function Page(props: Params): Promise<JSX.Element> {
  const locale = await localeOf(props);
  return (
    <>
      {whatToCallJsonLd(locale).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <WhatToCallPage locale={locale} />
    </>
  );
}
