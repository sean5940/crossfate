/**
 * 두 사람 생일로 궁합을 셈한다. 서버가 그리는 보기와 브라우저의 답이 이 함수 하나를 쓴다.
 * 점수는 저장된 궁합 화면(`/match/<아이디>`)과 같은 길로 구한다. 시계도 저장소도 읽지 않는다.
 */
import { crossRead } from "@crossfate/axes";
import { BRANCHES, computeAll, computeDdi, isStemUnion, lunarCalendarOffset, solarToLunar as readLunar, type Branch, type Element, type Stem, type BirthInput, type LunarCalendar } from "@crossfate/engines";
import { solarToLunar } from "@crossfate/engines/date-tools";
import { tiesOf, verdictOf, type ZodiacTie, type ZodiacVerdict } from "@crossfate/engines/zodiac-match";
import { matchRead, matchTier, toScore, type MatchTier } from "@crossfate/match";
import type { Locale } from "@crossfate/narrate";

import { lunarCalendarFor, offersLunar } from "@/lib/geo/place";
import { FIXED_READING_REFERENCE_TIME } from "@/server/reading-reference-time";

/** 음력 생일을 바꾸는 셈이다. 같은 묶음으로 받으려고 함께 내보낸다. */
export { toSolarDate } from "@/lib/lunar-birth";

/** 화면에 보이는 다섯 칸이다. 이 차례로 늘어놓는다. 좋고 나쁨을 말하지 않는 M6 은 보이지 않는다. */
export const PAIR_AXES = ["M1", "M2", "M3", "M4", "M5"] as const;
export type PairAxisId = (typeof PAIR_AXES)[number];

export interface PairAxis {
  id: PairAxisId;
  tier: MatchTier;
  /** 두 사람이 이 칸에서 얼마나 맞는지다. 0 이 보통이고 클수록 잘 맞는다. */
  fit: number;
}

export interface PairPerson {
  day: { stem: Stem; branch: Branch };
  elements: Readonly<Record<Element, number>>;
  /** 설에 바뀌는 띠다. 0 이 쥐다. */
  sign: number;
  /** 사주가 입춘에 바꾸는 띠다. 대개 `sign` 과 같다. */
  sajuSign: number;
  hasTime: boolean;
}

export interface PairReading {
  score: number;
  axes: readonly PairAxis[];
  people: readonly [PairPerson, PairPerson];
  day: { stemUnion: boolean; verdict: ZodiacVerdict; ties: readonly ZodiacTie[] };
  sign: { verdict: ZodiacVerdict; ties: readonly ZodiacTie[] };
}

/** 서기 4년이 쥐띠 해다. */
const signOfYear = (year: number): number => (((year - 4) % 12) + 12) % 12;

/** 삼재를 보는 해라 띠에는 영향이 없다. `computeDdi` 가 받는 마지막 해를 둔다. */
const DDI_TARGET_YEAR = 2030;

/**
 * 설을 가르는 음력이다. 음력 생일을 받는 언어는 받은 날짜와 같은 달력으로 센다.
 * 1997년 2월 7일은 대만의 새해 첫날이고 한국의 섣달그믐이라 이 둘이 다르면 음력 1월 1일에 태어난 사람이 지난해 띠가 된다.
 */
const calendarOf = (locale: Locale, country: string | undefined): LunarCalendar => (offersLunar(locale) ? lunarCalendarFor(country, locale) : "korean");

/** 설 기준의 띠다. `computeDdi` 가 받지 않는 1940년 앞은 더 넓은 음력 표로 그해를 찾는다. */
function newYearSign(date: string, calendar: LunarCalendar): number {
  const [year = 0, month = 0, day = 0] = date.split("-").map(Number);
  if (calendar !== "korean") return signOfYear(readLunar({ year, month, day }, lunarCalendarOffset(calendar, year)).year);
  const ddi = computeDdi({ birth: { year, month, day }, targetYear: DDI_TARGET_YEAR });
  if (ddi.ok) return ddi.seol.ddi.branch;
  // 음력 표는 1900년 설(1월 31일)에 시작한다. 그 앞의 서른 날은 1899년이다.
  return signOfYear(solarToLunar(date)?.year ?? year - 1);
}

function readPerson(input: BirthInput, locale: Locale) {
  const readings = computeAll(input, FIXED_READING_REFERENCE_TIME);
  const { day, year, elements, hasHour } = readings.saju.raw;
  const person: PairPerson = {
    day: { stem: day.stem, branch: day.branch },
    elements,
    sign: newYearSign(input.date, calendarOf(locale, input.place?.country)),
    sajuSign: BRANCHES.indexOf(year.branch),
    hasTime: hasHour,
  };
  return { cross: crossRead(readings), person };
}

/** `locale` 은 설 기준의 띠를 가르는 데만 쓴다. 점수는 언어와 상관없이 같다. */
export function readPair(a: BirthInput, b: BirthInput, locale: Locale = "ko"): PairReading {
  const [first, second] = [readPerson(a, locale), readPerson(b, locale)];
  const { verdicts, overall } = matchRead(first.cross, second.cross);
  const axes = PAIR_AXES.map((id): PairAxis => {
    const item = verdicts.find(({ def }) => def.id === id);
    if (item === undefined) throw new Error(`궁합 칸 ${id} 가 없습니다`);
    return { id, tier: matchTier(item), fit: item.fit };
  });
  const [one, two] = [first.person, second.person];
  const [left, right] = [BRANCHES.indexOf(one.day.branch), BRANCHES.indexOf(two.day.branch)];
  return {
    score: toScore(overall),
    axes,
    people: [one, two],
    day: { stemUnion: isStemUnion(one.day.stem, two.day.stem), verdict: verdictOf(left, right), ties: tiesOf(left, right) },
    sign: { verdict: verdictOf(one.sign, two.sign), ties: tiesOf(one.sign, two.sign) },
  };
}
