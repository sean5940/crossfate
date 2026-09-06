/**
 * 태국 점성술 엔진.
 *
 * 태어난 요일이 출발점이고, 거기서 타크사 여덟 궁이 배치된다. 어떤 궁에
 * 어떤 요일이 앉느냐가 그 영역의 성격을 정한다. 예를 들어 재물을 뜻하는
 * 시(Sri) 궁에 토성이 앉으면 느리게 모으는 재물이고, 화성이 앉으면 빠르게
 * 들어오고 빠르게 나가는 재물로 읽는다.
 */

import { julianDayNumber, parseBirth } from "../julian.js";
import type { BirthInput, SystemReading } from "../types.js";
import {
  TAKSA_CYCLE,
  TAKSA_HOUSES,
  THAI_DAYS,
  THAI_ZODIAC,
  type PlanetTraits,
  type ThaiDay,
  type ThaiDayKey,
  type TaksaHouseKey,
} from "./data.js";

/** 요일 계산용. 율리우스일을 7로 나눈 나머지가 일요일부터 시작하도록 맞춘다. */
const WEEKDAY_ORDER: ThaiDayKey[] = [
  "sun", "mon", "tue", "wed", "thu", "fri", "sat",
];

/**
 * 태어난 요일.
 *
 * 수요일에 태어났고 시각이 18시 이후이거나 6시 이전이면 밤 수요일로 본다.
 * 시각을 모르면 낮 수요일로 둔다.
 */
export function thaiBirthDay(input: BirthInput): ThaiDayKey {
  const civil = parseBirth(input);
  const jdn = julianDayNumber(civil.year, civil.month, civil.day);
  // JDN 0은 월요일이다. 일요일이 0이 되도록 1을 더한다.
  let key = WEEKDAY_ORDER[(jdn + 1) % 7]!;

  if (key === "wed" && input.time) {
    if (civil.hour >= 18 || civil.hour < 6) key = "wedNight";
  }
  return key;
}

export interface TaksaPlacement {
  house: TaksaHouseKey;
  houseKo: string;
  meaning: string;
  day: ThaiDay;
}

/** 태어난 요일을 보리완 자리에 두고 여덟 궁을 순서대로 채운다. */
export function taksaChart(birthDay: ThaiDayKey): TaksaPlacement[] {
  const start = TAKSA_CYCLE.indexOf(birthDay);
  return TAKSA_HOUSES.map((house, i) => {
    const dayKey = TAKSA_CYCLE[(start + i) % TAKSA_CYCLE.length]!;
    return {
      house: house.key,
      houseKo: house.ko,
      meaning: house.meaning,
      day: THAI_DAYS[dayKey],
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
  const civil = parseBirth(input);
  const dayKey = thaiBirthDay(input);
  const day = THAI_DAYS[dayKey];
  const chart = taksaChart(dayKey);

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

export * from "./data.js";
