/**
 * 서양 점성술 엔진.
 *
 * 태양궁 하나로는 재물이나 직업을 독립 판정할 근거가 없다. 그래서 태양,
 * 달, 상승궁 세 요소를 쓴다. 이것이 서양 점성술의 실무 표준이기도 하다.
 * 출생 시각이나 좌표가 없으면 상승궁은 계산하지 않고, 그 축에서는 이
 * 체계가 빠진다.
 */

import { ALL_CORRECTIONS, type Corrections } from "../corrections";
import { julianDayUtc } from "../julian";
import { birthInstantWith } from "../time/clock";
import {
  DEFAULT_LAT,
  DEFAULT_LON,
  type BirthInput,
  type SystemReading,
} from "../types";
import { ascendant, moonLongitude, sunLongitude } from "./astro";

export type ZodiacElement = "불" | "흙" | "공기" | "물";
export type ZodiacMode = "활동" | "고정" | "변통";

export interface Sign {
  index: number;
  ko: string;
  element: ZodiacElement;
  mode: ZodiacMode;
  ruler: string;
}

export const SIGNS: Sign[] = [
  { index: 0, ko: "양자리", element: "불", mode: "활동", ruler: "화성" },
  { index: 1, ko: "황소자리", element: "흙", mode: "고정", ruler: "금성" },
  { index: 2, ko: "쌍둥이자리", element: "공기", mode: "변통", ruler: "수성" },
  { index: 3, ko: "게자리", element: "물", mode: "활동", ruler: "달" },
  { index: 4, ko: "사자자리", element: "불", mode: "고정", ruler: "태양" },
  { index: 5, ko: "처녀자리", element: "흙", mode: "변통", ruler: "수성" },
  { index: 6, ko: "천칭자리", element: "공기", mode: "활동", ruler: "금성" },
  { index: 7, ko: "전갈자리", element: "물", mode: "고정", ruler: "화성" },
  { index: 8, ko: "사수자리", element: "불", mode: "변통", ruler: "목성" },
  { index: 9, ko: "염소자리", element: "흙", mode: "활동", ruler: "토성" },
  { index: 10, ko: "물병자리", element: "공기", mode: "고정", ruler: "토성" },
  { index: 11, ko: "물고기자리", element: "물", mode: "변통", ruler: "목성" },
];

export function signFromLongitude(deg: number): Sign {
  return SIGNS[Math.floor(deg / 30) % 12]!;
}

export interface WesternRaw {
  sun: { longitude: number; sign: Sign };
  moon: { longitude: number; sign: Sign };
  /** 출생 시각과 좌표가 있을 때만 채워진다. */
  asc: { longitude: number; sign: Sign } | null;
  /** 세 요소의 원소 분포. 기질 축이 이 값을 본다. */
  elements: Record<ZodiacElement, number>;
  /** 세 요소의 모드 분포. 변화 태도와 성장 방식 축이 본다. */
  modes: Record<ZodiacMode, number>;
  hasAsc: boolean;
}

function tally(signs: Sign[]): {
  elements: Record<ZodiacElement, number>;
  modes: Record<ZodiacMode, number>;
} {
  const elements: Record<ZodiacElement, number> = { 불: 0, 흙: 0, 공기: 0, 물: 0 };
  const modes: Record<ZodiacMode, number> = { 활동: 0, 고정: 0, 변통: 0 };
  for (const s of signs) {
    elements[s.element] += 1;
    modes[s.mode] += 1;
  }
  return { elements, modes };
}

export function computeWestern(input: BirthInput): SystemReading<WesternRaw> {
  return computeWesternWith(input, ALL_CORRECTIONS);
}

export function computeWesternWith(input: BirthInput, corrections: Corrections): SystemReading<WesternRaw> {
  // 출생 순간의 시차로 세계시를 낸다. 시각을 모르면 입력이 담은 시차를 쓴다.
  const instant = birthInstantWith(input, corrections);
  const jd = julianDayUtc(
    instant === null ? input : { ...input, tzOffsetMinutes: instant.utcOffsetMinutes },
  );

  const sunLon = sunLongitude(jd);
  const moonLon = moonLongitude(jd);
  const sunSign = signFromLongitude(sunLon);
  const moonSign = signFromLongitude(moonLon);

  // 상승궁은 시각이 있어야 의미가 있다. 시각을 모르면 아예 내지 않는다.
  const hasAsc = Boolean(input.time);
  let asc: WesternRaw["asc"] = null;
  if (hasAsc) {
    const lon = ascendant(
      jd,
      input.lat ?? DEFAULT_LAT,
      input.lon ?? DEFAULT_LON,
    );
    asc = { longitude: lon, sign: signFromLongitude(lon) };
  }

  const signs = asc ? [sunSign, moonSign, asc.sign] : [sunSign, moonSign];
  const { elements, modes } = tally(signs);

  const raw: WesternRaw = {
    sun: { longitude: sunLon, sign: sunSign },
    moon: { longitude: moonLon, sign: moonSign },
    asc,
    elements,
    modes,
    hasAsc,
  };

  const ascText = asc ? ` · 상승 ${asc.sign.ko}` : "";
  return {
    system: "western",
    raw,
    summary: `태양 ${sunSign.ko} · 달 ${moonSign.ko}${ascText}`,
  };
}

export * from "./astro";
