/**
 * 사람마다 글이 덜 겹치게 고르는 문장 자료.
 *
 * 열 해 흐름은 십신 열 개의 글을 모두가 돌려 받아 두 사람의 글이 평균 73% 겹쳤고 영역 덧붙임 한 줄은
 * 열에 여덟이 같은 글을 받았다(2026-12-24, 합성 표본 1,000명). 이미 계산해 둔 나이대와 소축 판정으로 글을 나눈다.
 *
 * 언어 묶음(`locales/`)은 아홉 언어가 같은 키를 가져야 해서 이 글은 따로 둔다. 한국어는 이 폴더에,
 * 그 밖의 언어는 `../rich/data/<언어>/` 에 있다. 글이 없는 언어는 언어 묶음의 글을 그대로 쓴다.
 */

import type { AxisId, DomainId } from "@crossfate/axes";

import type { Locale } from "../locale";
import { RICH_SENTENCES } from "../rich/sentence-packs";
import decadesKo from "./decades-ko.json";
import domainsKo from "./domains-ko.json";

/** 제목 한 줄과 설명. */
export interface Lead {
  headline: string;
  copy: string;
}

export const DECADE_BANDS = ["youth", "settle", "middle", "later", "elder"] as const;
export type DecadeBand = (typeof DECADE_BANDS)[number];

/** 구간 한가운데 나이로 나이대를 정한다. 어린 구간(`isChildChapter`)은 부르는 쪽이 먼저 가른다. */
export function decadeBandOf(fromAge: number, toAge: number): DecadeBand {
  const mid = (fromAge + toAge) / 2;
  if (mid < 25) return "youth";
  if (mid < 40) return "settle";
  if (mid < 55) return "middle";
  return mid < 70 ? "later" : "elder";
}

/** 십신 → 나이대 → 열 해 글. */
export type DecadeTable = Readonly<Record<string, Readonly<Record<DecadeBand, Lead>>>>;

/** 소축마다 덧붙임 한 줄과 영역의 첫 두 문장. */
export interface DomainVariety {
  nuance: Readonly<Partial<Record<AxisId, string>>>;
  leads: Readonly<Partial<Record<DomainId, Readonly<Record<"positive" | "negative", Readonly<Partial<Record<AxisId, Lead>>>>>>>>;
}

const VARIETY: Readonly<Partial<Record<Locale, { decades: DecadeTable; domains: DomainVariety }>>> = {
  ko: { decades: decadesKo, domains: domainsKo },
  ...RICH_SENTENCES,
};

/** 나이대에 맞춘 열 해 글. 글이 없는 언어이거나 십신을 모르면 null 이다. */
export function decadeLead(tenGod: string, fromAge: number, toAge: number, locale: Locale): Lead | null {
  return VARIETY[locale]?.decades[tenGod]?.[decadeBandOf(fromAge, toAge)] ?? null;
}

/** 갈린 소축에 맞춘 덧붙임 한 줄. 글이 없는 언어면 null 이다. */
export function axisNuance(axis: AxisId, locale: Locale): string | null {
  return VARIETY[locale]?.domains.nuance[axis] ?? null;
}

/** 영역에서 가장 뚜렷한 소축에 맞춘 첫 두 문장. 없으면 null 이고 그때는 영역 글을 쓴다. */
export function axisLead(domain: DomainId, positive: boolean, axis: AxisId, locale: Locale): Lead | null {
  return VARIETY[locale]?.domains.leads[domain]?.[positive ? "positive" : "negative"][axis] ?? null;
}
