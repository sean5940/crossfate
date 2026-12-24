/**
 * 실용 정보.
 *
 * 운세를 보러 온 사람이 실제로 가져가는 것은 판정 구조가 아니라 이런
 * 것들이다. 행운의 색, 방향, 숫자, 그리고 인생의 어느 구간에 무엇이
 * 오는지. 이미 엔진이 계산해 둔 값이라 새로 만들 것이 없다.
 */

import type { AllReadings } from "@crossfate/engines";

import { fmt } from "./format";
import type { Locale } from "./locale";
import { stageName, thaiDayNames, thaiZodiac } from "./names";
import { pack } from "./packs";
import { decadeLead } from "./variety";

export interface LuckyItems {
  color: string;
  colorHex: string;
  avoidColor: string;
  direction: string;
  number: number;
  /** 태어난 요일과 그 요일을 지키는 행성. */
  dayLabel: string;
  planet: string;
  keyword: string;
  /** 태국 12지. */
  zodiac: string;
  zodiacCopy: string;
  buddhistYear: number;
}

/** 태국 점성술이 주는 행운 요소. 이름은 화면 언어로 옮긴다. */
export function luckyItems(readings: AllReadings, locale: Locale): LuckyItems {
  const t = readings.thai.raw;
  const day = thaiDayNames(t.day.key, locale);
  const zodiac = thaiZodiac(t.zodiac.index, locale);
  return {
    color: day.color,
    colorHex: t.day.colorHex,
    avoidColor: day.avoidColor,
    direction: day.direction,
    number: t.day.luckyNumber,
    dayLabel: day.name,
    planet: day.planet,
    keyword: day.keyword,
    zodiac: zodiac.name,
    zodiacCopy: zodiac.copy,
    buddhistYear: t.buddhistYear,
  };
}

export interface LifeChapter {
  stage: string;
  years: string;
  headline: string;
  copy: string;
}

/**
 * 십신을 인생 구간의 성격으로 옮긴다. 용어는 밖으로 내보내지 않는다.
 *
 * 제목은 그 시기에 그 사람에게 무슨 일이 생기는지 한 줄로 말한다. 예전처럼
 * 모두 "~구간"으로 끝내면 열 줄 가까이 같은 틀이 늘어서 찍어낸 티가 난다.
 *
 * 설명은 쓰는 곳마다 따로 둔다. 인생의 네 구간, 열 해 단위 흐름, 올해가
 * 한 화면에 이어서 나오는데 같은 십신이 자주 겹친다. 같은 문단이 두세 번
 * 나오지 않게 한다. 네 구간은 숫자 나이 없이 단계 이름만 쓰고 어린 시절에도
 * 걸리므로 월급이나 회의처럼 어른에게만 맞는 장면을 쓰지 않는다. 열 해 단위는
 * 구간의 끝 나이가 13 미만이면 학교·가족·친구 장면의 어린 구간 제목과 설명을
 * 따로 쓴다.
 *
 * 문장은 언어별 locales/<언어>/fortune.json 에 있다.
 */
interface StageMeaning {
  headline: string;
  /** 인생의 네 구간에 쓰는 설명. */
  life: string;
  /** 열 해 단위 흐름에 쓰는 설명. */
  decade: string;
  /** 올해에 쓰는 설명. 제목 뒤에 이어 붙는다. */
  year: string;
  /** 어린 구간의 열 해 단위 제목. 없으면 headline. */
  childHeadline?: string;
  /** 어린 구간의 열 해 단위 설명. 없으면 decade. */
  childCopy?: string;
}

function meaningOf(tenGod: string, locale: Locale): StageMeaning {
  const t = pack(locale).fortune;
  return (t.stages as Record<string, StageMeaning>)[tenGod] ?? t.plain;
}

/**
 * 같은 십신이 앞에서 이미 나왔으면 설명을 되풀이하지 않고 그 구간을 가리킨다.
 * 대운 여덟아홉 개에 십신은 열 개라 겹치는 일이 흔하다. 같은 문단이 한 화면에
 * 두 번 나오면 기계가 찍어낸 것처럼 읽힌다.
 *
 * 가장 가까운 앞 구간을 가리킨다. 세 번 나올 때 둘 다 첫 구간을 가리키면
 * 두 문장이 똑같아진다.
 */
function lastBefore<T extends { tenGod: string }>(list: T[], i: number): number {
  for (let j = i - 1; j >= 0; j -= 1) {
    if (list[j]!.tenGod === list[i]!.tenGod) return j;
  }
  return -1;
}

function repeatCopy(
  previous: string,
  adjacent: boolean,
  span: string,
  locale: Locale,
): string {
  const t = pack(locale).fortune;
  return fmt(adjacent ? t.repeatAdjacent : t.repeatLater, { previous, span });
}

export function lifeChapters(readings: AllReadings, locale: Locale): LifeChapter[] {
  const t = pack(locale).fortune;
  const stages = readings.saju.raw.stages;
  return stages.map((s, i) => {
    const meaning = meaningOf(s.tenGod, locale);
    const prev = lastBefore(stages, i);
    return {
      stage: stageName(s.stage, locale),
      years: (t.stageYears as Record<string, string>)[s.stage] ?? "",
      headline: meaning.headline,
      copy:
        prev >= 0
          ? repeatCopy(stageName(stages[prev]!.stage, locale), prev === i - 1, t.spanLife, locale)
          : meaning.life,
    };
  });
}

export interface LuckChapter {
  fromAge: number;
  toAge: number;
  headline: string;
  copy: string;
  /** 지금 지나고 있는 구간인가. */
  current: boolean;
}

/**
 * 구간의 끝 나이가 이 값 미만이면 어린 구간이다. toAge 가 끝 나이를 포함하므로
 * 3~12세 구간까지 어린 구간이고 4~13세부터는 어른 구간이다.
 */
export const CHILD_CHAPTER_BEFORE_AGE = 13;

export function isChildChapter(toAge: number): boolean {
  return toAge < CHILD_CHAPTER_BEFORE_AGE;
}

/**
 * 대운을 읽을 수 있는 형태로 옮긴다.
 *
 * 성별을 받지 못했으면 빈 배열이다. 진행 방향을 정할 수 없어 계산 자체가
 * 성립하지 않는다.
 *
 * 어린 구간은 제목과 설명을 어린 구간용 문장으로 고른다. 같은 십신이 앞
 * 구간에 있으면 어린 구간 문장보다 반복 문장이 먼저다. 어른 구간은 나이대에
 * 맞춘 글이 있으면 그 글을 쓴다.
 */
export function luckChapters(readings: AllReadings, locale: Locale): LuckChapter[] {
  const t = pack(locale).fortune;
  const luck = readings.saju.raw.luck;
  if (!luck) return [];

  const nowFrom = readings.saju.raw.currentLuck?.fromAge;

  return luck.map((p, i) => {
    const meaning = meaningOf(p.tenGod, locale);
    const child = isChildChapter(p.toAge);
    const prev = lastBefore(luck, i);
    const earlier = luck[prev];
    const lead = child ? null : decadeLead(p.tenGod, p.fromAge, p.toAge, locale);
    return {
      fromAge: p.fromAge,
      toAge: p.toAge,
      current: p.fromAge === nowFrom,
      headline: child ? (meaning.childHeadline ?? meaning.headline) : (lead?.headline ?? meaning.headline),
      copy: earlier
        ? repeatCopy(
            fmt(t.ageRange, { from: earlier.fromAge, to: earlier.toAge }),
            prev === i - 1,
            t.spanDecade,
            locale,
          )
        : child
          ? (meaning.childCopy ?? meaning.decade)
          : (lead?.copy ?? meaning.decade),
    };
  });
}

/** 올해가 어떤 해인지 한 줄로. */
export function thisYearLine(readings: AllReadings, locale: Locale): string {
  const meaning = meaningOf(readings.saju.raw.currentYear.tenGod, locale);
  return fmt(pack(locale).fortune.thisYear, {
    year: readings.saju.raw.currentYear.year,
    headline: meaning.headline,
    body: meaning.year,
  });
}
