/**
 * 언어마다의 띠 이름이다. 괘 글을 모르는 모듈로 둔다.
 * 검색 정보처럼 이름만 쓰는 곳이 `texts.ts` 를 가져오면 괘 글이 그 라우트 묶음마다 한 벌씩 더 실린다.
 */
import { DDI_NAMES } from "@crossfate/engines";

import type { NewyearLocale } from "@/i18n/newyear-locales";

import { DDI_NAMES_EN } from "./constants";
import { newyearPack } from "./locale-packs";

/** 한국어는 `DDI_NAMES`, 영어는 `DDI_NAMES_EN`, 그 밖은 언어 묶음의 `signs` 다. */
export function newyearDdiName(locale: NewyearLocale, branch: number): string {
  const names = newyearPack(locale)?.signs ?? (locale === "ko" ? DDI_NAMES : DDI_NAMES_EN);
  return names[branch] ?? "";
}
