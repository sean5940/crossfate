/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */
// TASK-0a 스텁, 몸체는 TASK-7 이 채운다.
import type { Metadata } from "next";

import type { SiteLocale } from "./locales";
import type { PublicPage } from "./public-pages";

export interface PageAlternates {
  canonical: string;
  languages: Readonly<Record<string, string>>;
}

export function pageAlternates(page: PublicPage, locale: SiteLocale): PageAlternates {
  return { canonical: "", languages: {} };
}

export function alternatesMetadata(page: PublicPage, locale: SiteLocale): NonNullable<Metadata["alternates"]> {
  return {};
}
