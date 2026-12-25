// 달마다 손 없는 날의 목록(/taekil/sonnal). 켜진 언어마다 있다.
import type { Metadata } from "next";
import type { JSX } from "react";

import { SonnalIndex } from "@/components/date-tools/SonnalIndex";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { appLocaleOf } from "@/i18n/config";
import { pageContext } from "@/i18n/server";
import { sonnalJsonLd, sonnalMetadata, sonnalTitle } from "@/server/seo/sonnal-head";

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await pageContext(params);
  return sonnalMetadata(null, appLocaleOf(locale));
}

export default async function SonnalIndexPage({ params }: Params): Promise<JSX.Element> {
  const locale = appLocaleOf((await pageContext(params)).locale);
  const ld = sonnalJsonLd(null, locale);
  return (
    <>
      {ld && <JsonLdScript json={ld} />}
      <SonnalIndex locale={locale} title={sonnalTitle(null, locale)} />
    </>
  );
}
