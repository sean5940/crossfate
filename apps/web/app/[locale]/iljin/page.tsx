// 오늘의 일진 페이지(/iljin). 한국어에만 있고 다른 언어는 404 다(ADR-0081).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { DateToolScreen } from "@/components/date-tools/DateToolScreen";
import { PageFrame } from "@/components/ui/PageFrame";
import { pageContext } from "@/i18n/server";
import { DATE_TOOL_ENTRIES, dateToolHref } from "@/lib/date-tools/entries";
import { isIndexingReleased } from "@/server/seo/release";
import { absoluteUrl } from "@/server/seo/site-origin";

type Params = { params: Promise<{ locale: string }> };

const TITLE = DATE_TOOL_ENTRIES.find(({ tool }) => tool === "iljin")?.name;
const DESCRIPTION = "오늘 하루의 간지와 내 일간이 어떤 사이인지 읽어요";

/** 꺼진 언어는 pageContext 가, 켜졌어도 한국어가 아니면 여기서 404 로 보낸다. */
async function requireKo(params: Params["params"]): Promise<void> {
  const { locale } = await pageContext(params);
  if (locale !== "ko") notFound();
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  await requireKo(params);
  return {
    title: TITLE,
    description: DESCRIPTION,
    openGraph: { title: TITLE, description: DESCRIPTION, type: "website" },
    alternates: isIndexingReleased() ? { canonical: absoluteUrl(dateToolHref("iljin")) } : undefined,
  };
}

export default async function IljinPage({ params }: Params): Promise<JSX.Element> {
  await requireKo(params);
  return (
    <PageFrame locale="ko" pathname="/iljin">
      <DateToolScreen tool="iljin" />
    </PageFrame>
  );
}
