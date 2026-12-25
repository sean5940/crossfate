/** 연말·새해 인사말 모음이다. 해외 언어에서는 한국말 새해 인사를 알려 준다. 글을 마친 언어(`NEWYEAR_GREETINGS_LOCALES`)에만 있고 다른 언어는 404 다. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { JSX } from "react";

import { GreetingAbroad } from "@/components/newyear/GreetingAbroad";
import { GreetingSheet } from "@/components/newyear/GreetingSheet";
import { newyearPageLocale } from "@/components/newyear/newyear-page";
import { NewyearFrame } from "@/components/newyear/NewyearFrame";
import { NewyearBar } from "@/components/newyear/NewyearHead";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { abroadGreetings, KO_GREETINGS } from "@/content/newyear-greetings";
import { isNewyearGreetingsLocale, type NewyearGreetingsLocale } from "@/i18n/newyear-greetings-locales";
import { greetingTime } from "@/server/newyear/greeting-season";
import { NEWYEAR_GREETINGS_PATH, newyearInputPath } from "@/server/newyear/paths";
import { newyearGreetingsJsonLd, newyearGreetingsMetadata } from "@/server/seo/newyear-greetings-head";

type Params = Promise<{ locale: string }>;

async function greetingsLocale(params: Params): Promise<NewyearGreetingsLocale> {
  // 요청한 날짜로 글을 고른다. 빌드 때 굳으면 새해가 돼도 연말 글이 남는다.
  await connection();
  const locale = await newyearPageLocale(params);
  if (!isNewyearGreetingsLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return newyearGreetingsMetadata(await greetingsLocale(params), new Date());
}

export default async function NewyearGreetingsPage({ params }: { params: Params }): Promise<JSX.Element> {
  const locale = await greetingsLocale(params);
  const time = greetingTime(new Date());
  return (
    <NewyearFrame locale={locale} path={NEWYEAR_GREETINGS_PATH}>
      {newyearGreetingsJsonLd(locale).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <NewyearBar locale={locale} backHref={newyearInputPath(locale)} backUxKey="ux.newyear_greetings.01.back" />
      {locale === "ko" ? (
        <GreetingSheet locale={locale} copy={KO_GREETINGS} time={time} />
      ) : (
        <GreetingAbroad locale={locale} copy={abroadGreetings(locale)} time={time} />
      )}
    </NewyearFrame>
  );
}
