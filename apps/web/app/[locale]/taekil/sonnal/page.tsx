// 달마다 손 없는 날의 목록(/taekil/sonnal). 한국어에만 있고 다른 언어는 404 다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { SonnalIndex } from "@/components/date-tools/SonnalIndex";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { pageContext } from "@/i18n/server";
import { sonnalJsonLd, sonnalMetadata, sonnalTitle } from "@/server/seo/sonnal-head";

type Params = { params: Promise<{ locale: string }> };

async function requireKo(params: Params["params"]): Promise<void> {
  const { locale } = await pageContext(params);
  if (locale !== "ko") notFound();
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  await requireKo(params);
  return sonnalMetadata(null);
}

export default async function SonnalIndexPage({ params }: Params): Promise<JSX.Element> {
  await requireKo(params);
  const ld = sonnalJsonLd(null);
  return (
    <>
      {ld && <JsonLdScript json={ld} />}
      <SonnalIndex title={sonnalTitle(null)} />
    </>
  );
}
