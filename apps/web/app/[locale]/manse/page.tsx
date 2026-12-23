// 만세력 페이지(/manse). 한국어에만 있고 다른 언어는 404 다(ADR-0081).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { DateToolPage } from "@/components/date-tools/DateToolPage";
import { pageContext } from "@/i18n/server";
import { DATE_TOOL_ENTRIES, dateToolHref } from "@/lib/date-tools/entries";
import { isIndexingReleased } from "@/server/seo/release";
import { absoluteUrl } from "@/server/seo/site-origin";

type Params = { params: Promise<{ locale: string }> };

const TITLE = DATE_TOOL_ENTRIES.find(({ tool }) => tool === "manse")?.name;
const DESCRIPTION = "태어난 날의 네 기둥을 쉬운 풀이와 함께 봐요";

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
    alternates: isIndexingReleased() ? { canonical: absoluteUrl(dateToolHref("manse")) } : undefined,
  };
}

export default async function MansePage({ params }: Params): Promise<JSX.Element> {
  await requireKo(params);
  return (
    <DateToolPage
      tool="manse"
      title={TITLE ?? ""}
      lead={DESCRIPTION}
      guides={{
        guide_pillars: "태어난 연·월·일·시의 네 기둥과 기둥마다의 십신, 지장간을 봐요.",
        guide_luck: "오행 분포와 열 해마다 바뀌는 대운표를 봐요.",
        guide_words: "처음 보는 말은 한 줄로 풀고, 계산에 쓴 기준도 함께 적어요.",
      }}
    />
  );
}
