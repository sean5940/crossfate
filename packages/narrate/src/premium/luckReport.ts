/**
 * 인생 흐름 상세 리포트.
 *
 * 무료 화면은 구간마다 한 줄만 준다. 값을 받으려면 그보다 확실히 깊어야
 * 한다. 구간마다 재물과 관계와 일이 각각 어떻게 움직이는지, 무엇을 하고
 * 무엇을 미뤄야 하는지까지 적는다.
 *
 * 문장은 언어별 locales/<언어>/luckReport.json 에 있다. 십신마다 그 구간이
 * 어떤 모양인지 적어 둔다. 쓰는 원칙은 이렇다.
 * - 용어는 밖으로 내보내지 않는다. 읽는 사람에게 필요한 것은 이름이 아니라
 *   그 구간에 무슨 일이 생기느냐다.
 * - 무료 화면의 인생 흐름(fortune.ts)과 같은 문장을 쓰지 않는다. 같은 말을
 *   한 번 더 보여 주면 값을 받고 줄 것이 없다. 주어는 사람으로 둔다. 나쁜
 *   말 뒤에 "다만", "대신"으로 달래는 말을 붙이지 않는다.
 * - 구간의 끝 나이가 13 미만이면(3~12세 구간) 학교와 가족과 친구 장면으로
 *   쓴 child 접두 문장을 고른다. 13세 이상 구간은 기존 문장을 그대로 쓴다.
 */

import type { AllReadings, TenGod } from "@crossfate/engines";

import { fmt } from "../format";
import { isChildChapter } from "../fortune";
import type { Locale } from "../locale";
import { pack } from "../packs";

export interface LuckChapterDetail {
  fromAge: number;
  toAge: number;
  current: boolean;
  headline: string;
  /** 그 구간의 성격. */
  overview: string;
  /** 영역별로 어떻게 움직이는지. */
  wealth: string;
  relation: string;
  work: string;
  /** 그 구간에 할 것. */
  todo: string;
  /** 그 구간에 미룰 것. */
  avoid: string;
}

export interface LuckReport {
  chapters: LuckChapterDetail[];
  /** 흐름이 크게 바뀌는 자리. */
  turningPoints: Array<{ age: number; note: string }>;
  /** 지금 구간에 대한 요약. */
  now: string | null;
}

interface Detail {
  overview: string;
  wealth: string;
  relation: string;
  work: string;
  todo: string;
  avoid: string;
  childOverview: string;
  childWealth: string;
  childRelation: string;
  childWork: string;
  childTodo: string;
  childAvoid: string;
}

/** 첫 문장. 한국어와 영어는 마침표, 중국어와 일본어는 고리점으로 끊는다. */
function firstSentence(text: string): string {
  return text.match(/^[^.。]*[.。]/)?.[0] ?? text;
}

/** 흐름이 크게 바뀌는 자리를 짚는다. */
function findTurningPoints(
  raw: NonNullable<AllReadings["saju"]["raw"]["luck"]>,
  locale: Locale,
): Array<{ age: number; note: string }> {
  const t = pack(locale).luckReport;
  const shifts: Array<{ age: number; note: string }> = [];

  // 쌓는 기운에서 펼치는 기운으로, 또는 그 반대로 넘어가는 자리를 본다.
  const outward = new Set<TenGod>(["식신", "상관", "편재", "겁재"]);
  const inward = new Set<TenGod>(["정인", "편인", "정관", "편관"]);

  for (let i = 1; i < raw.length; i += 1) {
    const before = raw[i - 1]!.tenGod;
    const after = raw[i]!.tenGod;

    if (outward.has(before) && inward.has(after)) {
      shifts.push({ age: raw[i]!.fromAge, note: t.turnOutIn });
    } else if (inward.has(before) && outward.has(after)) {
      shifts.push({ age: raw[i]!.fromAge, note: t.turnInOut });
    }
  }

  return shifts.slice(0, 3);
}

export function buildLuckReport(readings: AllReadings, locale: Locale): LuckReport | null {
  const t = pack(locale).luckReport;
  const details = t.details as Record<TenGod, Detail>;
  const luck = readings.saju.raw.luck;
  if (!luck) return null;

  const nowFrom = readings.saju.raw.currentLuck?.fromAge;

  const chapters: LuckChapterDetail[] = luck.map((p) => {
    const d = details[p.tenGod];
    const text = isChildChapter(p.toAge)
      ? {
          overview: d.childOverview,
          wealth: d.childWealth,
          relation: d.childRelation,
          work: d.childWork,
          todo: d.childTodo,
          avoid: d.childAvoid,
        }
      : d;
    return {
      fromAge: p.fromAge,
      toAge: p.toAge,
      current: p.fromAge === nowFrom,
      headline: firstSentence(text.overview),
      overview: text.overview,
      wealth: text.wealth,
      relation: text.relation,
      work: text.work,
      todo: text.todo,
      avoid: text.avoid,
    };
  });

  const current = chapters.find((c) => c.current) ?? null;

  return {
    chapters,
    turningPoints: findTurningPoints(luck, locale),
    now: current ? fmt(t.now, { from: current.fromAge, to: current.toAge }) : null,
  };
}
