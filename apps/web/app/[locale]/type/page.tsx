// 32가지 유형 목록 페이지(/type). 한국어에만 있고 다른 언어는 404 다(TASK-2).
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { TypeIndexList } from "@/components/type-pages/TypeIndexList";
import { TYPE_PAGE_UI_COPY_KO } from "@/content/type-pages/type-pages.ko";
import { localePath } from "@/i18n/config";
import { pageContext } from "@/i18n/server";
import { alternatesMetadata } from "@/server/seo/alternates";
import { webPageJsonLdBlock } from "@/server/seo/page-json-ld";
import { findPublicPage } from "@/server/seo/public-pages";

type Params = { params: Promise<{ locale: string }> };

/** 꺼진 언어는 pageContext 가, 켜졌어도 한국어가 아니면 여기서 404 로 보낸다. */
async function resolveKo(params: Params["params"]) {
  const context = await pageContext(params);
  if (context.locale !== "ko") notFound();
  return context;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  await resolveKo(params);
  const page = findPublicPage("type_index");
  return {
    title: TYPE_PAGE_UI_COPY_KO.hubTitle,
    description: TYPE_PAGE_UI_COPY_KO.hubLead,
    alternates: page ? alternatesMetadata(page, "ko") : undefined,
  };
}

export default async function TypeIndexPage({ params }: Params) {
  const { ui } = await resolveKo(params);
  const ld = webPageJsonLdBlock(findPublicPage("type_index"), "ko", TYPE_PAGE_UI_COPY_KO.hubLead);
  return (
    <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
      {ld && <JsonLdScript json={ld} />}
      <Link href={localePath("ko", "/")} className="font-display text-xs text-[var(--color-gold-soft)]">
        {ui.meta.brand}
      </Link>
      <div className="mt-4">
        <TypeIndexList />
      </div>
    </main>
  );
}
