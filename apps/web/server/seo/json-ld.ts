// 구조화 데이터(JSON-LD) 빌더. 값은 입력과 운영 주소(NEXT_PUBLIC_SITE_URL)에서만 만들고 시각·난수·요청 헤더를 읽지 않는다.
import type { GuideArticle } from "@/server/guides/guide-types";

import { hreflangOf, type SiteLocale } from "./locales";
import { getSiteOrigin, siteRootUrl } from "./site-origin";

export type JsonLdType = "WebSite" | "Organization" | "FAQPage" | "Article" | "WebPage" | "BreadcrumbList";

export const SCHEMA_ORG_CONTEXT = "https://schema.org";

/** 형식별 필수 속성. 나열 순서가 곧 직렬화한 키 순서다. */
export const JSONLD_REQUIRED: Readonly<Record<JsonLdType, readonly string[]>> = {
  WebSite: ["@context", "@type", "name", "url", "description", "inLanguage", "publisher"],
  Organization: ["@context", "@type", "@id", "name", "url"],
  FAQPage: ["@context", "@type", "inLanguage", "mainEntity"],
  Article: [
    "@context",
    "@type",
    "headline",
    "url",
    "mainEntityOfPage",
    "inLanguage",
    "datePublished",
    "dateModified",
    "author",
    "publisher",
    "description",
  ],
  WebPage: ["@context", "@type", "name", "url", "inLanguage", "description"],
  BreadcrumbList: ["@context", "@type", "itemListElement"],
};

const SITE_NAME = "crossfate";

/** origin 을 주지 않으면 운영 주소 환경값을 읽는다. 글 JSON-LD 는 대표 주소의 origin 을 넘긴다. */
export function organizationRef(origin: string = getSiteOrigin()): { "@type": "Organization"; "@id": string; name: "crossfate"; url: string } {
  return {
    "@type": "Organization",
    "@id": `${origin}/#organization`,
    name: SITE_NAME,
    url: `${origin}/`,
  };
}

export function websiteJsonLd(input: { locale: SiteLocale; description: string }): string {
  return serializeJsonLd({
    "@context": SCHEMA_ORG_CONTEXT,
    "@type": "WebSite",
    name: SITE_NAME,
    url: siteRootUrl(),
    description: input.description,
    inLanguage: hreflangOf(input.locale),
    publisher: organizationRef(),
  });
}

export function organizationJsonLd(): string {
  return serializeJsonLd({ "@context": SCHEMA_ORG_CONTEXT, ...organizationRef() });
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function faqPageJsonLd(input: { locale: SiteLocale; items: readonly FaqItem[] }): string | null {
  if (input.items.length === 0) return null;
  return serializeJsonLd({
    "@context": SCHEMA_ORG_CONTEXT,
    "@type": "FAQPage",
    inLanguage: hreflangOf(input.locale),
    mainEntity: input.items.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  });
}

export function articleJsonLd(input: { article: GuideArticle; canonical: string }): string {
  const { article, canonical } = input;
  // 대표 주소는 이미 운영 주소로 만든 절대 주소라 그 origin 을 쓴다. 환경값을 다시 읽지 않는다.
  const origin = new URL(canonical).origin;
  return serializeJsonLd({
    "@context": SCHEMA_ORG_CONTEXT,
    "@type": "Article",
    headline: article.title,
    url: canonical,
    mainEntityOfPage: canonical,
    inLanguage: hreflangOf(article.lang),
    datePublished: article.datePublished,
    dateModified: article.dateModified,
    author: organizationRef(origin),
    publisher: organizationRef(origin),
    description: article.summary,
  });
}

export function webPageJsonLd(input: {
  locale: SiteLocale;
  name: string;
  canonical: string;
  description: string;
  dateModified?: string;
}): string {
  return serializeJsonLd({
    "@context": SCHEMA_ORG_CONTEXT,
    "@type": "WebPage",
    name: input.name,
    url: input.canonical,
    inLanguage: hreflangOf(input.locale),
    description: input.description,
    ...(input.dateModified === undefined ? {} : { dateModified: input.dateModified }),
  });
}

/** 첫 화면부터 이 쪽까지의 길이다. 주소는 모두 절대 주소다. */
export function breadcrumbJsonLd(items: readonly { name: string; url: string }[]): string {
  return serializeJsonLd({
    "@context": SCHEMA_ORG_CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ name, url }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: url,
    })),
  });
}

/** `<` 를 이스케이프해 script 안에서 태그가 닫히지 않게 한다. 들여쓰기와 줄바꿈이 없다. */
export function serializeJsonLd(value: Readonly<Record<string, unknown>>): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function isBlank(value: unknown): boolean {
  return value === undefined || value === null || value === "";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isJsonLdType(raw: unknown): raw is JsonLdType {
  return typeof raw === "string" && Object.keys(JSONLD_REQUIRED).includes(raw);
}

function isQuestion(entity: unknown): boolean {
  if (!isRecord(entity)) return false;
  const answer = entity.acceptedAnswer;
  return (
    entity["@type"] === "Question" &&
    !isBlank(entity.name) &&
    isRecord(answer) &&
    answer["@type"] === "Answer" &&
    !isBlank(answer.text)
  );
}

/** 블록에서 빠졌거나 틀린 필수 속성 이름을 낸다. 빈 문자열도 빠진 것으로 본다. */
export function missingJsonLdProperties(block: unknown): readonly string[] {
  if (!isRecord(block) || !isJsonLdType(block["@type"])) return ["@type"];
  const type = block["@type"];
  const missing = JSONLD_REQUIRED[type].filter((key) => isBlank(block[key]));
  if (block["@context"] !== SCHEMA_ORG_CONTEXT && !missing.includes("@context")) missing.push("@context");

  if (type === "FAQPage" && !missing.includes("mainEntity")) {
    const entities = block.mainEntity;
    if (!Array.isArray(entities) || entities.length === 0 || !entities.every(isQuestion)) missing.push("mainEntity");
  }
  if (type === "BreadcrumbList" && !missing.includes("itemListElement")) {
    const items = block.itemListElement;
    const whole = (item: unknown) => isRecord(item) && !["@type", "position", "name", "item"].some((key) => isBlank(item[key]));
    if (!Array.isArray(items) || items.length === 0 || !items.every(whole)) missing.push("itemListElement");
  }
  if (type === "Article") {
    for (const key of ["author", "publisher"]) {
      if (missing.includes(key)) continue;
      const organization = block[key];
      const broken = !isRecord(organization) || ["@type", "@id", "name", "url"].some((k) => isBlank(organization[k]));
      if (broken) missing.push(key);
    }
  }
  return missing;
}
