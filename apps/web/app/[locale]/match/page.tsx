// 두 생일로 바로 보는 무료 사주 궁합(/match). 글을 마친 언어(MATCH_PAGE_LOCALES)에만 있고 나머지는 404 다. 저장된 궁합은 [id] 가 맡는다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { PairPage } from "@/components/pair-match/PairPage";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { isMatchPageLocale, type MatchPageLocale } from "@/i18n/match-page-locales";
import { pageContext } from "@/i18n/server";
import { visitorCountry } from "@/lib/geo/visitor";
import { minAgeFor } from "@/server/age-gate/age-gate-config";
import { getAgeGateConfig } from "@/server/age-gate/age-gate-source";
import { pairMatchJsonLd, pairMatchMetadata } from "@/server/seo/match-head";

// 기준 나이를 요청마다 읽는다.
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string }> };

async function pairMatchLocale(params: Params["params"]): Promise<MatchPageLocale> {
  const { locale } = await pageContext(params);
  if (!isMatchPageLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return pairMatchMetadata(await pairMatchLocale(params));
}

export default async function Page({ params }: Params): Promise<JSX.Element> {
  const locale = await pairMatchLocale(params);
  return (
    <>
      {pairMatchJsonLd(locale).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <PairPage locale={locale} minAge={minAgeFor(locale, getAgeGateConfig())} country={await visitorCountry(locale)} />
    </>
  );
}
