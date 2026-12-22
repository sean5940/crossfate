/**
 * 체계 비교.
 *
 * "사주와 별자리는 뭐가 다른가" 같은 물음이 검색으로 들어온다. 한 체계만
 * 쓰는 서비스는 이런 글을 쓸 이유가 없다. 자기 방식과 남의 방식을 나란히
 * 놓고 견주는 일이 곧 우리 제품 설명이기도 하다.
 *
 * 본문은 언어별 i18n/<언어>/compares.json 에 있다. 한국어는 체계 해설과 같은
 * 해요체로 쓰고 "A와 B와 C"로 잇지 않는다.
 */

import type { Locale } from "@crossfate/narrate";

import { fmt } from "@/i18n/format";
import { getMessages } from "@/i18n/messages";

import { findGuide } from "./systemGuide";

export interface CompareGuide {
  slug: string;
  /** 비교하는 두 체계. */
  left: string;
  right: string;
  /** 한 줄 요약. */
  tagline: string;
  /** 무엇이 근본적으로 다른가. */
  difference: string[];
  /** 항목별 대조표. */
  table: Array<{ aspect: string; left: string; right: string }>;
  /** 어느 쪽을 언제 보면 좋은가. */
  whenLeft: string;
  whenRight: string;
  /** 함께 보면 무엇이 나오는가. */
  together: string;
}

export function compareGuides(locale: Locale): CompareGuide[] {
  return getMessages(locale).compares;
}

export function findCompare(locale: Locale, slug: string): CompareGuide | undefined {
  return compareGuides(locale).find((c) => c.slug === slug);
}

/** 비교 페이지 제목에 쓸 이름 쌍. */
export function compareNames(
  locale: Locale,
  guide: CompareGuide,
): { left: string; right: string } {
  return {
    left: findGuide(locale, guide.left)?.name ?? guide.left,
    right: findGuide(locale, guide.right)?.name ?? guide.right,
  };
}

/** 메타 설명. 다른 페이지가 이 페이지를 소개하는 한 줄로도 쓴다. */
export function compareDescription(locale: Locale, guide: CompareGuide): string {
  const { metaDescription } = getMessages(locale).ui.comparePage;
  return fmt(metaDescription, { ...compareNames(locale, guide), tagline: guide.tagline });
}
