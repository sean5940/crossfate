/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */
// TASK-0a 스텁, 몸체는 TASK-7 이 채운다.
import type { SupportedLocale } from "@/i18n/config";

export type SiteLocale = SupportedLocale;

export const SITE_LOCALES: readonly SiteLocale[] = [];

export const X_DEFAULT_LOCALE: SiteLocale = "ko";

export function isSiteLocale(raw: string): raw is SiteLocale {
  return false;
}

export function hreflangOf(locale: SiteLocale): string {
  return "";
}
