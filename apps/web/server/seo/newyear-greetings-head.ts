/** 연말·새해 인사말 쪽의 메타와 구조화 데이터다. 제목의 해가 지금 때를 따라간다. */
import type { Metadata } from "next";

import { newyearCopy } from "@/components/newyear/newyear-copy";
import { greetingsCopy } from "@/content/newyear-greetings";
import type { NewyearGreetingsLocale } from "@/i18n/newyear-greetings-locales";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { sharePreview } from "./share-cards";

function greetingsPage(): PublicPage {
  const page = findPublicPage("newyear_greetings");
  if (!page) throw new Error("연말·새해 인사말 쪽이 공개 페이지 등록표에 없습니다");
  return page;
}

export function newyearGreetingsMetadata(locale: NewyearGreetingsLocale, now: Date): Metadata {
  const page = greetingsPage();
  const title = publicPageTitle(page, locale, now);
  const { description } = greetingsCopy(locale).seo;
  return { title, description, alternates: alternatesMetadata(page, locale), ...sharePreview(page, locale, { title, description }) };
}

export function newyearGreetingsJsonLd(locale: NewyearGreetingsLocale): readonly string[] {
  const { seo, heading } = greetingsCopy(locale);
  const page = greetingsPage();
  return [webPageJsonLdBlock(page, locale, seo.description), breadcrumbJsonLdBlock(page, locale, newyearCopy(locale).nav.home, heading)].filter(
    (block) => block !== null,
  );
}
