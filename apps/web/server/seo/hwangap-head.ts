/** 환갑·칠순·팔순 쪽의 메타와 구조화 데이터다. 제목과 설명의 해가 지금 때를 따라간다. */
import type { Metadata } from "next";

import { frameCopy } from "@/components/ui/frame-copy";
import { HWANGAP_COPY } from "@/content/hwangap";
import { fmt } from "@/i18n/format";
import type { HwangapLocale } from "@/i18n/hwangap-locales";
import { hwangapClock, mainBirthYears } from "@/server/hwangap/view";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { sharePreview } from "./share-cards";

function hwangapPage(): PublicPage {
  const page = findPublicPage("hwangap");
  if (!page) throw new Error("hwangap 이 공개 페이지 등록표에 없습니다");
  return page;
}

function hwangapDescription(now: Date): string {
  const year = hwangapClock(now).titleYear;
  return fmt(HWANGAP_COPY.seo.description, { year, ...mainBirthYears(year) });
}

export function hwangapMetadata(locale: HwangapLocale, now: Date): Metadata {
  const page = hwangapPage();
  const title = publicPageTitle(page, locale, now);
  const description = hwangapDescription(now);
  return { title, description, alternates: alternatesMetadata(page, locale), ...sharePreview(page, locale, { title, description }) };
}

export function hwangapJsonLd(locale: HwangapLocale, now: Date): readonly string[] {
  const page = hwangapPage();
  const { heading } = HWANGAP_COPY;
  return [webPageJsonLdBlock(page, locale, hwangapDescription(now), heading), breadcrumbJsonLdBlock(page, locale, frameCopy(locale).brand, heading)].filter(
    (block) => block !== null,
  );
}
