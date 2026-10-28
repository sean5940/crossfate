/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */
// TASK-0a 스텁, 몸체는 TASK-4 가 채운다. next.config 가 읽는 모듈이라 상대 import 만 쓴다.
import type { SupportedLocale } from "../../i18n/config";
import type { GuideArticle, GuideLang } from "./guide-types";

export function guidePath(lang: GuideLang, slug: string): string {
  return "";
}

export function guideIndexPath(lang: GuideLang): string {
  return "";
}

export function birthInputPath(lang: GuideLang): string {
  return "";
}

// 추정 꼴: slug 마다 글이 있는 언어 집합. ADR-0010 원문과 TASK-4 착수 전에 대조한다.
export type GuideAvailability = ReadonlyMap<string, ReadonlySet<GuideLang>>;

export function guideAvailability(articles: readonly GuideArticle[]): GuideAvailability {
  return new Map();
}

export function findGuide(articles: readonly GuideArticle[], lang: GuideLang, slug: string): GuideArticle | null {
  return null;
}

export function guidesOf(articles: readonly GuideArticle[], lang: GuideLang): readonly GuideArticle[] {
  return [];
}

export type GuideLocation = { kind: "render" } | { kind: "redirect"; to: string } | { kind: "not_found" };

export function resolveGuideLocation(
  locale: string,
  slug: string | null,
  availability: GuideAvailability,
  enabled: readonly SupportedLocale[],
): GuideLocation {
  return { kind: "not_found" };
}
