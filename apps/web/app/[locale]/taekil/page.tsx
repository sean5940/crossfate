// 택일 페이지(/taekil). 한국어에만 있고 다른 언어는 404 다(ADR-0081).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { DateToolPage } from "@/components/date-tools/DateToolPage";
import { pageContext } from "@/i18n/server";
import { DATE_TOOL_ENTRIES, dateToolHref } from "@/lib/date-tools/entries";
import { isIndexingReleased } from "@/server/seo/release";
import { absoluteUrl } from "@/server/seo/site-origin";

type Params = { params: Promise<{ locale: string }> };

const TITLE = DATE_TOOL_ENTRIES.find(({ tool }) => tool === "taekil")?.name;
const DESCRIPTION = "이사·혼인·개업·계약에 맞는 날을 내 사주로 골라요";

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
    alternates: isIndexingReleased() ? { canonical: absoluteUrl(dateToolHref("taekil")) } : undefined,
  };
}

export default async function TaekilPage({ params }: Params): Promise<JSX.Element> {
  await requireKo(params);
  return (
    <DateToolPage
      tool="taekil"
      title={TITLE ?? ""}
      lead={DESCRIPTION}
      guides={{
        guide_pick: "고른 달에서 맞는 날을 다섯 날까지 보여요.",
        guide_reason: "날마다 음력 날짜, 손 없는 날인지, 왜 골랐는지를 함께 적어요.",
        guide_rule: "어떤 규칙으로 골랐는지도 숨기지 않고 보여요.",
      }}
    />
  );
}
