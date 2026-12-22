/**
 * 페이지 메타데이터의 canonical·대체 언어가 등록표와 같은지 보는 시험 도우미다 (ADR-0076 2.1·6절).
 */
import type { Metadata } from "next";

import { pageAlternates } from "./alternates";
import type { SiteLocale } from "./locales";
import type { PublicPage } from "./public-pages";

/** Next 메타데이터의 주소 값은 글자·URL·`{ url }`·그 배열로 온다. */
function urlsOf(value: unknown): readonly string[] {
  if (value === null || value === undefined) return [];
  if (Array.isArray(value)) return value.flatMap(urlsOf);
  if (value instanceof URL) return [value.href];
  if (typeof value === "object" && "url" in value) return urlsOf(value.url);
  return [String(value)];
}

/** 등록표와 다른 점을 이유 줄로 낸다. 같으면 빈 배열이다. */
export function metadataAlternatesFromRegistry(
  page: PublicPage,
  locale: SiteLocale,
  metadata: Metadata,
): readonly string[] {
  if (!page.paths.has(locale)) return [`${page.key} ${locale}: 등록표에 이 언어 경로가 없음`];

  const expected = pageAlternates(page, locale);
  const lines: string[] = [];
  const compare = (name: string, actual: unknown, want: string | undefined) => {
    const got = urlsOf(actual).join(", ");
    if (got !== (want ?? "")) lines.push(`${page.key} ${locale}: ${name} 가 ${got || "없음"} 이고 등록표는 ${want ?? "없음"}`);
  };

  compare("canonical", metadata.alternates?.canonical, expected.canonical);
  const languages: Readonly<Record<string, unknown>> = metadata.alternates?.languages ?? {};
  for (const lang of new Set([...Object.keys(expected.languages), ...Object.keys(languages)])) {
    compare(`hreflang ${lang}`, languages[lang], expected.languages[lang]);
  }
  return lines;
}
