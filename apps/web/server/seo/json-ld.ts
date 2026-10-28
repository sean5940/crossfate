/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */
// TASK-0a 스텁, 몸체는 TASK-3 이 채운다.
import type { GuideArticle } from "@/server/guides/guide-types";

import type { SiteLocale } from "./locales";

export type JsonLdType = "WebSite" | "Organization" | "FAQPage" | "Article" | "WebPage";

export const SCHEMA_ORG_CONTEXT = "https://schema.org";

export const JSONLD_REQUIRED: Readonly<Record<JsonLdType, readonly string[]>> = {
  WebSite: [],
  Organization: [],
  FAQPage: [],
  Article: [],
  WebPage: [],
};

export function organizationRef(): { "@type": "Organization"; "@id": string; name: "crossfate"; url: string } {
  return { "@type": "Organization", "@id": "", name: "crossfate", url: "" };
}

export function websiteJsonLd(input: { locale: SiteLocale; description: string }): string {
  return "";
}

export function organizationJsonLd(): string {
  return "";
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function faqPageJsonLd(input: { locale: SiteLocale; items: readonly FaqItem[] }): string | null {
  return null;
}

export function articleJsonLd(input: { article: GuideArticle; canonical: string }): string {
  return "";
}

export function webPageJsonLd(input: {
  locale: SiteLocale;
  name: string;
  canonical: string;
  description: string;
}): string {
  return "";
}

export function serializeJsonLd(value: Readonly<Record<string, unknown>>): string {
  return "";
}

export function missingJsonLdProperties(block: unknown): readonly string[] {
  return [];
}
