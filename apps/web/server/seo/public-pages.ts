/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */
// TASK-0a 스텁, 몸체는 TASK-7 이 채운다.
import type { SiteLocale } from "./locales";

export type PublicPageKind = "home" | "system" | "compare" | "type" | "legal" | "guide_index" | "guide";

export interface PublicPage {
  key: string;
  kind: PublicPageKind;
  slug: string | null;
  paths: ReadonlyMap<SiteLocale, string>;
  lastModified: string | null;
}

export function listPublicPages(env?: Readonly<Record<string, string | undefined>>): readonly PublicPage[] {
  return [];
}

export function findPublicPage(key: string, env?: Readonly<Record<string, string | undefined>>): PublicPage | null {
  return null;
}

export const PRIVATE_PATH_SEGMENTS: readonly ["result", "match", "invite"] = ["result", "match", "invite"];

export function isPrivatePath(pathname: string): boolean {
  return false;
}
