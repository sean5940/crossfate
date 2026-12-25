// 32가지 유형 목록 페이지(/type). `TYPE_PAGE_LOCALES` 언어에만 있고 다른 언어는 404 다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { TypeIndexList } from "@/components/type-pages/TypeIndexList";
import { PageFrame } from "@/components/ui/PageFrame";
import { isTypePageLocale } from "@/content/type-pages/locales";
import { pageContext } from "@/i18n/server";
import { alternatesMetadata } from "@/server/seo/alternates";
import { webPageJsonLdBlock } from "@/server/seo/page-json-ld";
import { findPublicPage } from "@/server/seo/public-pages";
import { sharePreview } from "@/server/seo/share-cards";
import { TYPE_PAGE_PACKS } from "@/server/type-pages/type-page-packs";

type Params = { params: Promise<{ locale: string }> };

/** 꺼진 언어는 pageContext 가, 켜졌어도 목록이 없는 언어는 여기서 404 로 보낸다. */
async function resolveLocale(params: Params["params"]) {
  const { locale } = await pageContext(params);
  if (!isTypePageLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { ui } = TYPE_PAGE_PACKS[locale];
  const page = findPublicPage("type_index");
  return {
    title: ui.hubTitle,
    description: ui.hubLead,
    alternates: page ? alternatesMetadata(page, locale) : undefined,
    ...sharePreview(page, locale, { title: ui.hubTitle, description: ui.hubLead }),
  };
}

export default async function TypeIndexPage({ params }: Params) {
  const locale = await resolveLocale(params);
  const ld = webPageJsonLdBlock(findPublicPage("type_index"), locale, TYPE_PAGE_PACKS[locale].ui.hubLead);
  return (
    <PageFrame locale={locale} pathname="/type">
      {ld && <JsonLdScript json={ld} />}
      <div className="max-w-2xl pt-4">
        <TypeIndexList locale={locale} />
      </div>
    </PageFrame>
  );
}
