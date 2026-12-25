/**
 * 이번 주 한 줄 운세와 상세 풀이 조립이다 (ADR-0005 6절 `weekly-content.ts`).
 * 모든 선택은 입력 값에서 정수 산술로만 고른다. 시계와 난수를 읽지 않는다.
 * `weeklyDeepSections` 는 ADR-0006 `deep-content.ts` 만 부른다.
 */

import { fillTemplate } from "@/lib/fill-template";

import { groupIndex, reduceDigits, stemElement } from "./calendar-math";
import { weekDays, weekOrdinal } from "./kst-period";
import type { WeekKey } from "./kst-period";
import { fortuneLines } from "./lines";
import { lottoLines } from "./lotto";
import type { LottoLine } from "./lotto";
import type { FortunePair } from "./person-source";
import { computeWeeklyBasis } from "./weekly-basis";
import type { WeeklyBasis } from "./weekly-basis";
import {
  DATE_COURSE_ACTIVITIES,
  DATE_COURSE_DAYS,
  DATE_COURSE_PARTS,
  DATE_COURSE_PLACE_KINDS,
  WEEKLY_LINE_POOLS,
  WEEKLY_READING_BEST_DAY_TEMPLATE,
  WEEKLY_READING_FRAMES,
  WEEKLY_READING_GROUP_PHRASES,
  WEEKLY_READING_NUMBER_LINES,
} from "./weekly-dictionary";

export const WEEK_DEEP_SECTION_TITLES = ["상세 풀이", "데이트 코스", "로또 번호 5게임"] as const;

/** 두 사람의 주된 무리 25가지와 개인 주 수 81가지를 합친 번호가 한 판 안 순번을 정한다. */
const PERSONAL_WEEK_COMBINATIONS = 81;

/** 판은 `WEEKLY_LINE_POOLS[weekOrdinal(basis.week) % 2]` 다. */
export function weeklyLine(basis: WeeklyBasis, locale = "ko"): string {
  const pools = fortuneLines(locale)?.week.pools ?? WEEKLY_LINE_POOLS;
  const pool = pools[weekOrdinal(basis.week) % 2] ?? [];
  const groups = groupIndex(basis.dominantA) * 5 + groupIndex(basis.dominantB);
  const personal = (basis.personalWeekA - 1) * 9 + (basis.personalWeekB - 1);
  return pool[(groups * PERSONAL_WEEK_COMBINATIONS + personal) % pool.length] ?? "";
}

/** 월요일을 0 으로 센 좋은 날의 요일 번호다. 시간 API 없이 그 주 날짜 목록에서 찾는다. */
function bestDayIndex(basis: WeeklyBasis): number {
  return weekDays(basis.week).indexOf(basis.bestDay);
}

export function weeklyDeepReading(basis: WeeklyBasis, locale = "ko"): string {
  const lines = fortuneLines(locale);
  if (lines !== null) {
    const { week } = lines;
    return [
      week.first[basis.dominantA],
      week.second[basis.dominantB],
      week.numbers[reduceDigits(basis.personalWeekA + basis.personalWeekB) - 1] ?? "",
      fillTemplate(week.bestDay, { day: week.days[bestDayIndex(basis)] ?? "" }),
    ].join(lines.join);
  }
  const [firstFrame, secondFrame] = WEEKLY_READING_FRAMES;
  const bestDayName = DATE_COURSE_DAYS[bestDayIndex(basis)] ?? "";
  return [
    `${firstFrame}${WEEKLY_READING_GROUP_PHRASES[basis.dominantA]}`,
    `${secondFrame}${WEEKLY_READING_GROUP_PHRASES[basis.dominantB]}`,
    WEEKLY_READING_NUMBER_LINES[reduceDigits(basis.personalWeekA + basis.personalWeekB) - 1] ?? "",
    WEEKLY_READING_BEST_DAY_TEMPLATE.replace("<요일>", bestDayName),
  ].join(" ");
}

/** `timeSlot` = '<요일> <때>', `text` = '<timeSlot> · <placeKind> · <activity>' */
export interface DateCourse {
  timeSlot: string;
  placeKind: string;
  activity: string;
  text: string;
}

export function buildDateCourse(basis: WeeklyBasis, locale = "ko"): DateCourse {
  const personalSum = basis.personalWeekA + basis.personalWeekB;
  const bestDay = basis.days.find((day) => day.date === basis.bestDay);
  if (bestDay === undefined) throw new Error(`좋은 날이 그 주 날짜에 없다: ${basis.bestDay}`);

  const lines = fortuneLines(locale);
  if (lines !== null) {
    const { week } = lines;
    const place = week.places[stemElement(bestDay.pillar.stem)][personalSum % 2];
    const activity = place?.activities[groupIndex(basis.dominantA) % 3];
    if (place === undefined || activity === undefined) throw new Error(`데이트 코스 문장이 모자라다: ${locale}`);
    const timeSlot = fillTemplate(week.slot, {
      day: week.days[bestDayIndex(basis)] ?? "",
      part: week.parts[personalSum % 3] ?? "",
    });
    return {
      timeSlot,
      placeKind: place.name,
      activity,
      text: fillTemplate(week.course, { slot: timeSlot, place: place.name, activity }),
    };
  }

  const timeSlot = `${DATE_COURSE_DAYS[bestDayIndex(basis)] ?? ""} ${DATE_COURSE_PARTS[personalSum % 3] ?? ""}`;
  const placeKind = DATE_COURSE_PLACE_KINDS[stemElement(bestDay.pillar.stem)][(personalSum % 2) as 0 | 1];
  const activities = DATE_COURSE_ACTIVITIES[placeKind];
  if (activities === undefined) throw new Error(`활동 사전에 없는 장소 종류다: ${placeKind}`);
  const activity = activities[groupIndex(basis.dominantA) % 3] ?? "";
  return { timeSlot, placeKind, activity, text: `${timeSlot} · ${placeKind} · ${activity}` };
}

export interface WeeklyDeepSections {
  reading: string;
  dateCourse: DateCourse;
  lotto: readonly LottoLine[];
}

export function weeklyDeepSections(pair: FortunePair, matchId: string, week: WeekKey, locale = "ko"): WeeklyDeepSections {
  const basis = computeWeeklyBasis(pair, week);
  return { reading: weeklyDeepReading(basis, locale), dateCourse: buildDateCourse(basis, locale), lotto: lottoLines(matchId, week) };
}
