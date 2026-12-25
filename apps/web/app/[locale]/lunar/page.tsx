// 음력 양력 변환과 우리 집 음력 날짜(/lunar). 글을 마친 언어(LUNAR_LOCALES)에만 있고 나머지는 404 다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { JSX } from "react";

import { LunarPage } from "@/components/lunar/LunarPage";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { isLunarLocale, type LunarLocale } from "@/i18n/lunar-locales";
import { pageContext } from "@/i18n/server";
import { lunarJsonLd, lunarMetadata } from "@/server/seo/lunar-head";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string }> };

async function lunarLocale(params: Params["params"]): Promise<LunarLocale> {
  const { locale } = await pageContext(params);
  if (!isLunarLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return lunarMetadata(await lunarLocale(params));
}

export default async function Page({ params }: Params): Promise<JSX.Element> {
  const locale = await lunarLocale(params);
  // 오늘의 음력이 한국 시각 자정에 바뀌어 요청마다 시계를 읽는다.
  await connection();
  return (
    <>
      {lunarJsonLd(locale).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <LunarPage locale={locale} now={new Date()} />
    </>
  );
}
