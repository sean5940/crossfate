/**
 * 태국 점성술 엔진.
 *
 * 태어난 요일이 출발점이고, 거기서 타크사 여덟 궁이 배치된다. 어떤 궁에
 * 어떤 요일이 앉느냐가 그 영역의 성격을 정한다. 예를 들어 재물을 뜻하는
 * 시(Sri) 궁에 토성이 앉으면 느리게 모으는 재물이고, 화성이 앉으면 빠르게
 * 들어오고 빠르게 나가는 재물로 읽는다.
 */

import { ALL_CORRECTIONS, type Corrections } from "../corrections";
import { julianDayNumber, parseBirth } from "../julian";
import type { BirthInput, SystemReading } from "../types";
import {
  TAKSA_CYCLE,
  TAKSA_HOUSES,
  THAI_DAYS,
  THAI_ZODIAC,
  type PlanetTraits,
  type ThaiDay,
  type ThaiDayKey,
  type TaksaHouseKey,
} from "./data";
import { THAI_DAY_SOURCE_TABLE, type ThaiSourcedDay } from "./source-table";

/** 요일 계산용. 율리우스일을 7로 나눈 나머지가 일요일부터 시작하도록 맞춘다. */
const WEEKDAY_ORDER: ThaiDayKey[] = [
  "sun", "mon", "tue", "wed", "thu", "fri", "sat",
];

/** 태국식 하루가 시작하는 시각(시). 밤 수요일이 끝나는 시각이기도 하다. */
export const THAI_DAY_START_HOUR = 6;

/**
 * 날짜(`YYYY-MM-DD`)와 시각(`HH:MM`)으로 태국식 요일을 정한다.
 *
 * 6시 이전에 태어났으면 아직 전날이다. 수요일 18시부터 목요일 6시 이전까지는 밤 수요일이다.
 * 시각을 모르면 달력 요일을 쓰고 수요일은 낮 수요일로 둔다.
 */
export function thaiDayKeyOf(date: string, time?: string): ThaiDayKey {
  const civil = parseBirth({ date, time });
  const beforeDayStart = Boolean(time) && civil.hour < THAI_DAY_START_HOUR;
  const jdn = julianDayNumber(civil.year, civil.month, civil.day) - (beforeDayStart ? 1 : 0);
  // JDN 0은 월요일이다. 일요일이 0이 되도록 1을 더한다.
  const key = WEEKDAY_ORDER[(jdn + 1) % 7]!;

  if (key === "wed" && time && (beforeDayStart || civil.hour >= 18)) return "wedNight";
  return key;
}

/** 출생 입력의 태국식 요일. */
export function thaiBirthDay(input: BirthInput): ThaiDayKey {
  return thaiDayKeyOf(input.date, input.time);
}

export interface TaksaPlacement {
  house: TaksaHouseKey;
  houseKo: string;
  meaning: string;
  day: ThaiDay;
}

const isSourcedDay = (key: ThaiDayKey): key is ThaiSourcedDay => key in THAI_DAY_SOURCE_TABLE;

/** 요일 값. 화요일·수요일·수요일 밤의 방향과 피할 색은 출처 표에서 읽는다. */
function thaiDayWith(key: ThaiDayKey, corrections: Corrections): ThaiDay {
  const day = THAI_DAYS[key];
  if (!corrections.has("thai_source") || !isSourcedDay(key)) return day;
  const { direction, avoidColor } = THAI_DAY_SOURCE_TABLE[key];
  return { ...day, direction: direction.value, avoidColor: avoidColor.value };
}

/** 태어난 요일을 보리완 자리에 두고 여덟 궁을 순서대로 채운다. */
export function taksaChart(
  birthDay: ThaiDayKey,
  corrections: Corrections = ALL_CORRECTIONS,
): TaksaPlacement[] {
  const start = TAKSA_CYCLE.indexOf(birthDay);
  return TAKSA_HOUSES.map((house, i) => {
    const dayKey = TAKSA_CYCLE[(start + i) % TAKSA_CYCLE.length]!;
    return {
      house: house.key,
      houseKo: house.ko,
      meaning: house.meaning,
      day: thaiDayWith(dayKey, corrections),
    };
  });
}

export interface ThaiRaw {
  day: ThaiDay;
  traits: PlanetTraits;
  chart: TaksaPlacement[];
  /** 궁 이름으로 바로 찾을 수 있게 만든 색인. 축 매핑이 이걸 쓴다. */
  byHouse: Record<TaksaHouseKey, TaksaPlacement>;
  zodiac: { index: number; ko: string; copy: string };
  /** 불기 연도. */
  buddhistYear: number;
  hasTime: boolean;
}

export function computeThai(input: BirthInput): SystemReading<ThaiRaw> {
  return computeThaiWith(input, ALL_CORRECTIONS);
}

export function computeThaiWith(input: BirthInput, corrections: Corrections): SystemReading<ThaiRaw> {
  const civil = parseBirth(input);
  const dayKey = thaiBirthDay(input);
  const day = thaiDayWith(dayKey, corrections);
  const chart = taksaChart(dayKey, corrections);

  const byHouse = Object.fromEntries(
    chart.map((p) => [p.house, p]),
  ) as Record<TaksaHouseKey, TaksaPlacement>;

  const zIndex = (((civil.year - 2020) % 12) + 12) % 12;

  const raw: ThaiRaw = {
    day,
    traits: day.traits,
    chart,
    byHouse,
    zodiac: { index: zIndex, ...THAI_ZODIAC[zIndex]! },
    buddhistYear: civil.year + 543,
    hasTime: Boolean(input.time),
  };

  return {
    system: "thai",
    raw,
    summary: `${day.ko}생 · ${day.planetKo} · ${day.keyword}`,
  };
}

export * from "./data";
