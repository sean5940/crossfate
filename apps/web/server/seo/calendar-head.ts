/** 달력 쪽의 메타와 구조화 데이터다. */
import type { Metadata } from "next";

import { frameCopy } from "@/components/ui/frame-copy";
import { calendarCopy } from "@/content/calendar";
import type { AppLocale } from "@/i18n/config";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { sharePreview } from "./share-cards";

function calendarPage(): PublicPage {
  const page = findPublicPage("calendar:2027");
  if (!page) throw new Error("달력 쪽이 공개 페이지 등록표에 없습니다");
  return page;
}

export function calendarMetadata(locale: AppLocale): Metadata {
  const page = calendarPage();
  const title = publicPageTitle(page, locale);
  const { description } = calendarCopy(locale).seo;
  return { title, description, alternates: alternatesMetadata(page, locale), ...sharePreview(page, locale, { title, description }) };
}

export function calendarJsonLd(locale: AppLocale): readonly string[] {
  const { seo, heading } = calendarCopy(locale);
  const page = calendarPage();
  return [webPageJsonLdBlock(page, locale, seo.description), breadcrumbJsonLdBlock(page, locale, frameCopy(locale).brand, heading)].filter((block) => block !== null);
}
