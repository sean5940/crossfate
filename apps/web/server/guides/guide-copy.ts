/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */
// TASK-0a 스텁, 몸체는 TASK-4 가 채운다. CopyUnit 등 보조 타입 칸은 추정이다.
import type { GuideArticle, GuideLang } from "./guide-types";

export interface CopyUnit {
  id: string;
  text: string;
}

export interface CopyViolation {
  unit: CopyUnit;
  reason: string;
}

export type CopyCheck = (unit: CopyUnit) => readonly string[];

export function guideCopyUnits(article: GuideArticle): readonly CopyUnit[] {
  return [];
}

export function uiCopyUnits(lang: GuideLang): readonly CopyUnit[] {
  return [];
}

export function guideCopyViolations(articles: readonly GuideArticle[], check?: CopyCheck): readonly CopyViolation[] {
  return [];
}

export function conventionsCopyCheck(): CopyCheck {
  return () => [];
}
