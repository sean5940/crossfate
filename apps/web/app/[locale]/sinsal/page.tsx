/**
 * 신살 찾기(/sinsal)다. 글이 있는 언어(SINSAL_LOCALES)에만 있고 나머지는 404 다.
 * `p` 는 보낸 사람의 패 번호다. 번호뿐이라 누구의 사주인지 알 수 없다. 대표 주소는 늘 `p` 없는 주소다.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { SinsalTool } from "@/components/sinsal/SinsalTool";
import { publicPath } from "@/i18n/public-path";
import { pageContext } from "@/i18n/server";
import { isSinsalLocale, type SinsalLocale } from "@/i18n/sinsal-locales";
import type { CardSlug } from "@/lib/sinsal/cards";
import { SINSAL_PATH } from "@/lib/sinsal/paths";
import { readSharedCards, SHARED_CARDS_PARAM } from "@/lib/sinsal/share";
import { kakaoJsKey } from "@/server/kakao-key";
import { sinsalJsonLd, sinsalMetadata } from "@/server/seo/sinsal-head";
import { absoluteUrl } from "@/server/seo/site-origin";

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function resolve({ params, searchParams }: PageProps): Promise<{ locale: SinsalLocale; shared: readonly CardSlug[] }> {
  const { locale } = await pageContext(params);
  if (!isSinsalLocale(locale)) notFound();
  return { locale, shared: readSharedCards((await searchParams)[SHARED_CARDS_PARAM]) };
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale, shared } = await resolve(props);
  return sinsalMetadata(null, locale, shared.length);
}

export default async function SinsalPage(props: PageProps): Promise<JSX.Element> {
  const { locale, shared } = await resolve(props);
  return (
    <>
      {sinsalJsonLd(null, locale).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <SinsalTool locale={locale} shared={shared} pageUrl={absoluteUrl(publicPath(locale, SINSAL_PATH))} kakaoKey={kakaoJsKey()} />
    </>
  );
}
