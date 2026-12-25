/**
 * 체계 해설.
 *
 * 랜딩에 다 넣으면 읽히지 않고, 넣지 않으면 무엇을 근거로 말하는지 알 수
 * 없다. 깊은 내용은 별도 페이지로 빼서 궁금한 사람만 들어오게 한다.
 * 검색에서 체계 이름으로 들어오는 사람도 여기로 받는다.
 *
 * 본문은 언어별 i18n/<언어>/systems.json 에 있다. 한국어는 해요체로 쓴다.
 * 여럿을 늘어놓을 때 "A와 B와 C"로 잇지 않고 가운뎃점이나 쉼표로 나눈다.
 * "축"은 내부 용어라 겉에는 "항목"이라고 쓴다.
 */

import type { Locale } from "@crossfate/narrate";

import { fmt } from "@/i18n/format";
import { getMessages } from "@/i18n/messages";

export interface SystemGuide {
  slug: string;
  name: string;
  origin: string;
  /** 한 줄 요약. 목록과 메타 설명에 쓴다. */
  tagline: string;
  /** 이게 무엇인가. */
  intro: string[];
  /** 어떻게 계산하는가. */
  how: Array<{ step: string; detail: string }>;
  /** 이 체계가 잘 보는 것. */
  strengths: string[];
  /** 이 체계가 못 보는 것. 밝히지 않으면 과장이 된다. */
  limits: string[];
  /** 교차운세에서 어떤 항목에 쓰는가. */
  usage: string;
  /** 아래는 찾는 말로 들어오는 페이지만 따로 적는다. 비면 `ui.systemPage` 의 틀을 채운다. */
  metaTitle?: string;
  heading?: string;
  description?: string;
  /** 해설 글 목록에 보이는 한 줄 답. */
  shortAnswer?: string;
  /** 만세력으로 가는 안내. */
  calculator?: { lead: string; cta: string };
}

/** 주소에 쓰는 체계 이름. 언어와 상관없이 같다. */
export const SYSTEM_SLUGS = ["saju", "thai", "western", "numerology"] as const;

export function systemGuides(locale: Locale): SystemGuide[] {
  return getMessages(locale).systems;
}

export function findGuide(locale: Locale, slug: string): SystemGuide | undefined {
  return systemGuides(locale).find((g) => g.slug === slug);
}

/** 탭 제목. 한국어 틀은 "사주이란", "사주을"이 나오지 않게 받침을 보고 조사를 고른다. */
export function systemMetaTitle(locale: Locale, guide: SystemGuide): string {
  return guide.metaTitle ?? fmt(getMessages(locale).ui.systemPage.metaTitle, { name: guide.name });
}

export function systemHeading(locale: Locale, guide: SystemGuide): string {
  return guide.heading ?? fmt(getMessages(locale).ui.systemPage.title, { name: guide.name });
}

/** 메타 설명. 다른 페이지가 이 페이지를 소개하는 한 줄로도 쓴다. */
export function systemDescription(locale: Locale, guide: SystemGuide): string {
  if (guide.description !== undefined) return guide.description;
  return fmt(getMessages(locale).ui.systemPage.metaDescription, { name: guide.name, tagline: guide.tagline });
}
