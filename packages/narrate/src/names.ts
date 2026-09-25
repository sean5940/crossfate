/**
 * 엔진과 축이 쓰는 코드 값의 표시 이름.
 *
 * 엔진은 십신·요일·궁·별자리를 한국어 낱말("정재", "발산")을 코드 값으로
 * 삼아 계산한다. 그 값을 그대로 화면에 내면 다른 언어에서 한국어가 샌다.
 * 화면에는 언제나 이 사전을 거친 이름을 쓴다. 사전은 언어별
 * locales/<언어>/names.json 에 있다.
 */

import type { AxisId, DomainId } from "@crossfate/axes";
import type { SystemId, ThaiDayKey } from "@crossfate/engines";

import type { Locale } from "./locale";
import { pack } from "./packs";

export interface ThaiDayNames {
  name: string;
  planet: string;
  color: string;
  avoidColor: string;
  direction: string;
  keyword: string;
}

export interface AxisNames {
  label: string;
  negative: string;
  positive: string;
}

function names(locale: Locale) {
  return pack(locale).names;
}

/** 사전에 없는 값은 코드 값을 그대로 쓴다. 빈칸보다는 낫고 테스트가 잡는다. */
function look(dict: Record<string, string>, key: string): string {
  return dict[key] ?? key;
}

export function systemLabel(id: SystemId, locale: Locale): string {
  return look(names(locale).systems, id);
}

export function domainLabel(id: DomainId, locale: Locale): string {
  return look(names(locale).domains, id);
}

export function axisNames(id: AxisId, locale: Locale): AxisNames {
  return (names(locale).axes as Record<string, AxisNames>)[id]!;
}

/** 궁합 축의 양끝("너무 닮음", "잘 맞음" 등). 코드 값은 @crossfate/match 가 정한다. */
export function matchPole(code: string, locale: Locale): string {
  return look(names(locale).matchPoles, code);
}

export function thaiDayNames(key: ThaiDayKey, locale: Locale): ThaiDayNames {
  return (names(locale).thaiDays as Record<string, ThaiDayNames>)[key]!;
}

export function thaiHouseName(key: string, locale: Locale): string {
  return (names(locale).thaiHouses as Record<string, { name: string }>)[key]?.name ?? key;
}

export function thaiZodiac(index: number, locale: Locale): { name: string; copy: string } {
  return names(locale).thaiZodiac[index]!;
}

export function stageName(code: string, locale: Locale): string {
  return look(names(locale).stages, code);
}

export function signName(index: number, locale: Locale): string {
  return names(locale).westernSigns[index] ?? String(index);
}

export function westernElementName(code: string, locale: Locale): string {
  return look(names(locale).westernElements, code);
}

export function westernModeName(code: string, locale: Locale): string {
  return look(names(locale).westernModes, code);
}

export function bodyName(code: "sun" | "moon" | "asc", locale: Locale): string {
  return names(locale).bodies[code];
}

export function tenGodName(code: string, locale: Locale): string {
  return look(names(locale).tenGods, code);
}

export function stemName(code: string, locale: Locale): string {
  return look(names(locale).stems, code);
}

export function branchName(code: string, locale: Locale): string {
  return look(names(locale).branches, code);
}

export function sajuElementName(code: string, locale: Locale): string {
  return look(names(locale).sajuElements, code);
}

export function numberName(n: number, locale: Locale): string {
  return (names(locale).numbers as Record<string, { name: string }>)[String(n)]?.name ?? "";
}
