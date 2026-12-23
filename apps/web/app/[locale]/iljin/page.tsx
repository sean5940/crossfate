// 오늘의 일진 페이지(/iljin). 한국어에만 있고 다른 언어는 404 다(ADR-0081).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { DateToolPage } from "@/components/date-tools/DateToolPage";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { pageContext } from "@/i18n/server";
import { DATE_TOOL_ENTRIES } from "@/lib/date-tools/entries";
import { dateToolJsonLd, dateToolMetadata } from "@/server/seo/date-tool-head";

type Params = { params: Promise<{ locale: string }> };

const TITLE = DATE_TOOL_ENTRIES.find(({ tool }) => tool === "iljin")?.name;

/** 꺼진 언어는 pageContext 가, 켜졌어도 한국어가 아니면 여기서 404 로 보낸다. */
async function requireKo(params: Params["params"]): Promise<void> {
  const { locale } = await pageContext(params);
  if (locale !== "ko") notFound();
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  await requireKo(params);
  return dateToolMetadata("iljin");
}

export default async function IljinPage({ params }: Params): Promise<JSX.Element> {
  await requireKo(params);
  const ld = dateToolJsonLd("iljin");
  return (
    <>
      {ld && <JsonLdScript json={ld} />}
      <DateToolPage
        tool="iljin"
        title={TITLE ?? ""}
        lead="오늘 하루의 간지와 내 일간이 어떤 사이인지 읽어요"
        guides={{
          guide_day: "오늘의 일진과 음력 날짜를 일력 한 장으로 봐요.",
          guide_relation: "태어난 날의 천간과 오늘이 어떤 관계인지 이름으로 알려 줘요.",
          guide_text: "그 관계에 맞춘 짧은 하루 글을 읽어요. 글은 날마다 바뀌어요.",
        }}
      />
    </>
  );
}
