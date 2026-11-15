import type { TypeKey } from "@crossfate/axes";
import { typeNames } from "@crossfate/narrate";

import type { TypePageCopy } from "@/content/type-pages/type-pages.ko";
import { publicPath } from "@/i18n/public-path";
import { fromSlug, toSlug } from "@/lib/typeSlug";
import type { CopyCheck } from "@/server/guides/guide-copy";
import type { FaqItem } from "@/server/seo/json-ld";

import type { SystemId } from "./system-values";
import type { TypeProfilesFile } from "./type-profiles";

const KEY_BY_SLUG: ReadonlyMap<string, TypeKey> = new Map(
  Object.entries(typeNames("ko")).map(([typeKey, type]) => [toSlug(type.name), typeKey]),
);

/** 한국어 유형 slug 로 유형 키를 찾는다. 인코딩 형과 디코딩 형 slug 를 모두 받는다. */
export function typeKeyForSlug(slug: string): TypeKey | null {
  const direct = KEY_BY_SLUG.get(slug);
  if (direct !== undefined) return direct;
  try {
    return KEY_BY_SLUG.get(toSlug(fromSlug(slug))) ?? null;
  } catch {
    // 깨진 퍼센트 인코딩(예: `%E0%A4%A`)은 decodeURIComponent 가 던진다. 없는 slug 로 본다.
    return null;
  }
}

export function typePageHeading(typeKey: TypeKey): string {
  return typeNames("ko")[typeKey]?.name ?? "";
}

export function typeTagline(typeKey: TypeKey, locale: "ko"): string {
  return typeNames(locale)[typeKey]?.blurb ?? "";
}

export function typePageSlug(typeKey: TypeKey): string {
  return toSlug(typePageHeading(typeKey));
}

export function typePagePath(typeKey: TypeKey): string {
  return publicPath("ko", `/type/${typePageSlug(typeKey)}`);
}

export function typeIndexPath(): string {
  return publicPath("ko", "/type");
}

export interface TypeSystemRow {
  system: SystemId;
  name: string;
  valueLabels: readonly string[];
  body: string;
}

// TASK-1 이 채운다. 아래 함수는 모두 타입 기본값을 돌려주는 스텁이다.

export function typeSystemRows(typeKey: TypeKey): readonly TypeSystemRow[] {
  void typeKey;
  return [];
}

export function typeSystemValueLine(row: TypeSystemRow): string {
  void row;
  return "";
}

export function typeFaqItems(typeKey: TypeKey): readonly FaqItem[] {
  void typeKey;
  return [];
}

export function typePageTitle(typeKey: TypeKey): string {
  void typeKey;
  return "";
}

export function typePageDescription(typeKey: TypeKey): string {
  void typeKey;
  return "";
}

export function validateTypePageCopy(
  copy?: Readonly<Record<TypeKey, TypePageCopy>>,
  profiles?: TypeProfilesFile,
): readonly string[] {
  void copy;
  void profiles;
  return [];
}

export function typePageCopyViolations(
  copy?: Readonly<Record<TypeKey, TypePageCopy>>,
  check?: CopyCheck,
): readonly { typeKey: TypeKey | null; field: string; rule: string; detail: string }[] {
  void copy;
  void check;
  return [];
}
