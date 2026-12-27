/**
 * 사주 계산 방법 쪽(`/method`)이 보이는 값이다. 화면에 적어 두지 않고 그릴 때마다 엔진에서 얻는다.
 * 생일은 지어낸 것이다. 도시 좌표는 입력 화면이 쓰는 목록(`public/geo/base`)의 값과 같다.
 */
import { AXES, axesOfReadings, crossRead, DOMAINS, domainValuesOf, TYPE_DOMAIN_CUTS } from "@crossfate/axes";
import { computeBirthReadings, computePillars, pillarClock, type BirthInput } from "@crossfate/engines";

import { BRANCHES, type Branch, type Stem } from "@/content/date-tools/codes";
import type { AppLocale } from "@/i18n/config";

export interface GanjiPillar {
  stem: Stem;
  branch: Branch;
}

export const PILLAR_ORDER = ["hour", "day", "month", "year"] as const;
export type PillarName = (typeof PILLAR_ORDER)[number];

type Place = Pick<BirthInput, "lat" | "lon" | "tzOffsetMinutes" | "dstMinutes" | "place">;

/** 1990년 5월에는 아래 도시 가운데 뉴욕만 서머타임이었다. */
export const PLACES = {
  seoul: { lat: 37.5665, lon: 126.978, place: { country: "KR", city: 1835848, name: "Seoul", tz: "Asia/Seoul" } },
  busan: { lat: 35.102, lon: 129.03, place: { country: "KR", city: 1838524, name: "Busan", tz: "Asia/Seoul" } },
  tokyo: { lat: 35.69, lon: 139.692, tzOffsetMinutes: 540, dstMinutes: 0, place: { country: "JP", city: 1850147, name: "Tokyo", tz: "Asia/Tokyo" } },
  newyork: { lat: 40.714, lon: -74.006, tzOffsetMinutes: -240, dstMinutes: 60, place: { country: "US", city: 5128581, name: "New York", tz: "America/New_York" } },
  taipei: { lat: 25.053, lon: 121.526, tzOffsetMinutes: 480, dstMinutes: 0, place: { country: "TW", city: 1668341, name: "Taipei", tz: "Asia/Taipei" } },
  bangkok: { lat: 13.754, lon: 100.501, tzOffsetMinutes: 420, dstMinutes: 0, place: { country: "TH", city: 1609350, name: "Bangkok", tz: "Asia/Bangkok" } },
} as const satisfies Record<string, Place>;
export type PlaceName = keyof typeof PLACES;

export const METHOD_BIRTH = { date: "1990-05-17", time: "15:20" } as const;

/** 입춘이 드는 분과 그 앞 1분이다. */
export const IPCHUN_BIRTHS = [
  { date: "1990-02-04", time: "11:13" },
  { date: "1990-02-04", time: "11:14" },
] as const;

/** 태어난 곳을 비우면 고치지 않은 시각이 그대로 쓰인다. 고친 시각 밤 11시 20분을 이렇게 만든다. */
export const LATE_NIGHT_BIRTH = { date: "1990-05-17", time: "23:20" } as const;

function pillarOf(text: string): GanjiPillar {
  return { stem: text.charAt(0) as Stem, branch: text.charAt(1) as Branch };
}

export function pillarsOf(input: BirthInput): Record<PillarName, GanjiPillar> {
  const { hour, day, month, year } = computePillars(input);
  if (!hour) throw new Error(`${input.date} 의 시주가 없다`);
  return { hour: pillarOf(hour), day: pillarOf(day), month: pillarOf(month), year: pillarOf(year) };
}

export function solarClockOf(input: BirthInput): { time: string; seconds: number; correctionMinutes: number } {
  const clock = pillarClock(input);
  if (clock === null) throw new Error(`${input.date} 의 시각이 없다`);
  return clock;
}

const SKY_BODIES = ["sun", "moon", "asc"] as const;

export function methodExample(place: PlaceName) {
  const input: BirthInput = { ...METHOD_BIRTH, ...PLACES[place] };
  const readings = computeBirthReadings(input);
  const { sun, moon, asc } = readings.western.raw;
  if (!asc) throw new Error("상승궁이 없다");
  const sky = { sun, moon, asc };
  const { verdicts, splits } = crossRead(readings);
  const { subAxes, typeKey } = axesOfReadings(readings);
  const averages = domainValuesOf(subAxes);
  return {
    clock: solarClockOf(input),
    pillars: pillarsOf(input),
    sky: SKY_BODIES.map((body) => ({ body, degree: sky[body].longitude, sign: sky[body].sign.index })),
    typeKey,
    /** 접힘 안에서 보기로 드는 질문 하나의 방식별 점수다. */
    question: verdicts.find(({ axis }) => axis.id === "A1")?.scores.map(({ system, score }) => ({ system, score })) ?? [],
    splitCount: splits.length,
    domains: DOMAINS.map(({ id }) => ({ id, average: averages[id], cut: TYPE_DOMAIN_CUTS[id].cut })),
  };
}

/** 네 방식이 모두 답하는 질문, 셋만 답하는 질문, 따로 계산하는 질문의 수다. */
export function questionCounts(): { all: number; three: number; apart: number } {
  const count = (systems: number) => AXES.filter(({ participants }) => participants.length === systems).length;
  return { all: count(4), three: count(3), apart: count(0) };
}

const DAY_MINUTES = 1440;

/** 시간표에 나란히 놓는 두 도시다. 읽는 사람이 태어났을 만한 곳을 언어마다 골랐다. 베트남어에는 이 쪽이 없다. */
export const HOUR_CITIES: Readonly<Record<Exclude<AppLocale, "vi">, readonly [PlaceName, PlaceName]>> = {
  ko: ["seoul", "busan"],
  en: ["seoul", "newyork"],
  ja: ["tokyo", "seoul"],
  "zh-hant": ["taipei", "seoul"],
  th: ["bangkok", "seoul"],
};

/** 그 도시의 시계로 `solar` 분에 닿는 첫 분이다. 서머타임이 없는 때의 표준시로 센다. */
function wallMinute(place: PlaceName, solar: number): number {
  const { correctionMinutes } = solarClockOf({ ...METHOD_BIRTH, ...PLACES[place] });
  return (Math.ceil(solar - correctionMinutes) + DAY_MINUTES) % DAY_MINUTES;
}

export interface HourRow {
  branch: Branch;
  /** 고친 시각으로 시작하는 분과 끝나는 분이다. */
  from: number;
  to: number;
  /** 도시마다 시계가 가리키는 시작 분이다. */
  walls: readonly number[];
}

export function hourTable(cities: readonly PlaceName[]): readonly HourRow[] {
  return BRANCHES.map((branch, index) => {
    const from = (23 * 60 + index * 120) % DAY_MINUTES;
    return { branch, from, to: (from + 120) % DAY_MINUTES, walls: cities.map((city) => wallMinute(city, from)) };
  });
}
