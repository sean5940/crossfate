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
import type { GuideCompareRow } from "@/server/guides/guide-types";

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
  /** 아래는 찾는 말로 들어오는 페이지만 따로 적는다. 비면 `ui.comparePage` 의 틀을 채운다. */
  metaTitle?: string;
  heading?: CompareHeading;
  description?: string;
  /** 해설 글 목록에 보이는 한 줄 답. */
  shortAnswer?: string;
  /** 네 체계를 나란히 놓은 표. */
  systems?: { lead: string; rows: GuideCompareRow[] };
}

/** h1 의 두 줄이다. */
export interface CompareHeading {
  pair: string;
  question: string;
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

/** 탭 제목. 한국어 틀은 "태국 점성술와", "수비학가"가 나오지 않게 받침을 보고 조사를 고른다. */
export function compareMetaTitle(locale: Locale, guide: CompareGuide): string {
  return guide.metaTitle ?? fmt(getMessages(locale).ui.comparePage.metaTitle, compareNames(locale, guide));
}

export function compareHeading(locale: Locale, guide: CompareGuide): CompareHeading {
  const { titlePair, titleQuestion } = getMessages(locale).ui.comparePage;
  return guide.heading ?? { pair: fmt(titlePair, compareNames(locale, guide)), question: titleQuestion };
}

/** 링크에 쓰는 한 줄 제목. 일본어·중국어 쉼표는 스스로 자리를 띄우므로 빈칸을 넣지 않는다. */
export function compareHeadingLine(locale: Locale, guide: CompareGuide): string {
  const { pair, question } = compareHeading(locale, guide);
  return /[\u3001\uff0c]$/.test(pair) ? pair + question : `${pair} ${question}`;
}

/** 메타 설명. 다른 페이지가 이 페이지를 소개하는 한 줄로도 쓴다. */
export function compareDescription(locale: Locale, guide: CompareGuide): string {
  if (guide.description !== undefined) return guide.description;
  const { metaDescription } = getMessages(locale).ui.comparePage;
  return fmt(metaDescription, { ...compareNames(locale, guide), tagline: guide.tagline });
}
