// 만세력 페이지(/manse). 한국어에만 있고 다른 언어는 404 다(ADR-0081).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { DateToolPage } from "@/components/date-tools/DateToolPage";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { pageContext } from "@/i18n/server";
import { DATE_TOOL_ENTRIES } from "@/lib/date-tools/entries";
import { dateToolJsonLd, dateToolMetadata } from "@/server/seo/date-tool-head";

type Params = { params: Promise<{ locale: string }> };

const TITLE = DATE_TOOL_ENTRIES.find(({ tool }) => tool === "manse")?.name;

/** 꺼진 언어는 pageContext 가, 켜졌어도 한국어가 아니면 여기서 404 로 보낸다. */
async function requireKo(params: Params["params"]): Promise<void> {
  const { locale } = await pageContext(params);
  if (locale !== "ko") notFound();
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  await requireKo(params);
  return dateToolMetadata("manse");
}

export default async function MansePage({ params }: Params): Promise<JSX.Element> {
  await requireKo(params);
  const ld = dateToolJsonLd("manse");
  return (
    <>
      {ld && <JsonLdScript json={ld} />}
      <DateToolPage
        tool="manse"
        title={TITLE ?? ""}
        lead="태어난 날의 네 기둥을 쉬운 풀이와 함께 봐요"
        guides={{
          guide_pillars: "태어난 연·월·일·시의 네 기둥과 기둥마다의 십신, 지장간을 봐요.",
          guide_luck: "오행 분포와 열 해마다 바뀌는 대운표를 봐요.",
          guide_words: "처음 보는 말은 한 줄로 풀고, 계산에 쓴 기준도 함께 적어요.",
        }}
      />
    </>
  );
}
