/**
 * 궁합 종합.
 *
 * 궁합을 보러 온 사람이 제일 먼저 찾는 것은 점수와 한 줄 총평이다. 축을
 * 여섯 개 늘어놓기 전에 그것부터 줘야 한다. 어느 체계가 뭐라고 했는지는
 * 개인 결과와 마찬가지로 접힘 안으로 내린다.
 *
 * 문장 틀은 언어별 locales/<언어>/match.json 에 있다.
 */

import type { MatchReading, MatchVerdict } from "@crossfate/match";

import { fmt } from "./format";
import type { Locale } from "./locale";
import { matchTier, narrateMatch, type MatchNarrative } from "./matchCopy";
import { pack } from "./packs";
import type { Profile } from "./profile";

/**
 * 닉네임을 비워 둔 사람에게 쓰는 이름.
 *
 * 궁합 화면, 공유 이미지, 유료 리포트가 모두 이 값을 쓴다. 한곳에 두어야
 * `honor` 가 기본 이름을 알아보고 "님"을 붙이지 않는다.
 */
export function fallbackNames(locale: Locale): { first: string; second: string } {
  return pack(locale).match.fallbackNames;
}

/**
 * 닉네임에는 높임을 붙이고(한국어는 "님"), 기본 이름에는 붙이지 않는다.
 *
 * "먼저 본 사람님은"은 사람이 쓰지 않는 말이다.
 */
export function honor(name: string, locale: Locale): string {
  const { first, second } = fallbackNames(locale);
  return name === first || name === second
    ? name
    : fmt(pack(locale).match.honor, { name });
}

export interface MatchProfile {
  /** 0에서 100. 화면 맨 위에 크게 놓는다. */
  score: number;
  grade: string;
  /** 두 사람의 결을 묶은 이름. */
  title: string;
  /** 총평 한 문단. */
  summary: string;
  /** 잘 맞는 자리. */
  strengths: MatchNarrative[];
  /** 크게 걸리지 않는 자리. */
  ordinary: MatchNarrative[];
  /** 부딪히는 자리. */
  frictions: MatchNarrative[];
  /** 좋고 나쁨을 말하지 않는 자리. */
  neutral: MatchNarrative[];
  /** 관계를 오래 끌고 가기 위한 조언. */
  advice: string[];
  /** 두 사람 각각을 한 줄로. */
  people: Array<{ name: string; typeName: string; line: string }>;
}

/**
 * 평균 점수를 100점 만점으로 옮긴다.
 *
 * 원점수는 -2에서 2 사이인데 그대로 환산하면 대부분 50점 근처에 몰려
 * 변별이 안 된다. 실제 분포가 0 위쪽에 쏠려 있어 중심을 올려 잡는다.
 */
function toScore(average: number): number {
  return Math.max(12, Math.min(96, Math.round(55 + average * 18)));
}

function gradeOf(score: number, locale: Locale): string {
  const g = pack(locale).match.grades;
  if (score >= 85) return g.best;
  if (score >= 72) return g.good;
  if (score >= 58) return g.fair;
  if (score >= 44) return g.work;
  return g.careful;
}

/**
 * 두 사람의 유형 이름에서 동물을 뽑아 묶는다.
 *
 * "구름을 딛는 매"와 "금빛 사자"라면 "매와 사자"가 된다. 한국어 틀은 앞말의
 * 받침을 보고 조사를 고른다. 유형 이름 서른두 개 가운데 스물한 개가 받침
 * 없이 끝나서 "과"로 고정하면 "매과 사자"가 흔하게 나온다. 같은 동물이면
 * "매 둘"은 말이 되지 않아 "닮은 매"로 쓴다.
 *
 * 동물 이름이 이름 맨 끝 낱말이라는 가정은 한국어 이름 짓기에서 나온다.
 * 다른 언어 이름은 어순이 달라서 그 언어의 이름을 지을 때 함께 맞춘다.
 */
/**
 * 궁합 제목에 유형 이름의 어디를 쓰는지. 한국어·영어·아랍어는 마지막 낱말이
 * 동물이라 '매와 사자'가 된다(아랍어 이름은 'عين الصقر'처럼 동물이 끝에 오게 지었다).
 * 인도네시아어·베트남어는 명사가 앞에 와서 마지막 낱말이 꾸밈말이거나('Elang Awan')
 * 동물 이름의 한 음절이다('Chim Khách'). 그래서 이름 전체를 쓴다. 띄어 쓰지 않는
 * 일본어·중국어·태국어는 어느 쪽이든 이름 전체가 된다.
 */
const WHOLE_NAME_TITLE = new Set<Locale>(["id", "vi"]);

export function combineTitle(a: string, b: string, locale: Locale): string {
  const t = pack(locale).match;
  const whole = WHOLE_NAME_TITLE.has(locale);
  const nounA = whole ? a : (a.split(/\s+/).at(-1) ?? a);
  const nounB = whole ? b : (b.split(/\s+/).at(-1) ?? b);
  if (nounA !== nounB) return fmt(t.combinePair, { a: nounA, b: nounB });
  // 동물이 같아도 유형이 다르면 "닮은 다람쥐"는 틀린 말이라 이름을 다 쓴다.
  // 섞인 유형은 이름 앞에 꾸밈말만 붙으므로 한쪽이 다른 쪽으로 끝나면 같은 유형이다.
  const sameType = a === b || a.endsWith(` ${b}`) || b.endsWith(` ${a}`);
  return sameType ? fmt(t.combineSame, { a: nounA }) : fmt(t.combinePair, { a, b });
}

/**
 * 점수와 부딪히는 자리에 맞춰 총평을 짓는다.
 *
 * 예전 총평은 모두 "~의 만남입니다"로 시작해 "다만", "~에 달렸습니다"로
 * 끝났다. 궁합을 보러 온 사람에게 답을 주지 않는 말투였다. 이제는 두 사람이
 * 어떤 사이인지 한 줄로 말한다. 그리고 가장 크게 부딪히는 자리를 짚어
 * 무엇부터 하면 되는지 적는다.
 */
function summarize(
  score: number,
  strengths: number,
  frictions: number,
  title: string,
  topFriction: string | undefined,
  locale: Locale,
): string {
  const t = pack(locale).match;
  const topics = t.topics as Record<string, string>;
  const topic = (topFriction && topics[topFriction]) || t.topicDefault;
  const vars = { title, topic, frictions };

  if (frictions === 0) return fmt(t.summaryNoFriction, vars);
  if (strengths === 0) return fmt(t.summaryNoStrength, vars);
  if (score >= 72) return fmt(t.summaryHigh, vars);
  if (score >= 58) return fmt(t.summaryMid, vars);
  return fmt(t.summaryLow, vars);
}

export function buildMatchProfile(
  reading: MatchReading,
  a: { name: string; profile: Profile },
  b: { name: string; profile: Profile },
  locale: Locale,
): MatchProfile {
  const narratives = reading.verdicts.map((v) => narrateMatch(v, locale));

  // 문장을 고른 기준과 같은 기준으로 묶는다. 여기가 어긋나면 "잘 맞는
  // 자리" 안에 "조금 어긋납니다" 같은 문장이 들어간다.
  const strengths = narratives
    .filter((n) => n.item.scored && matchTier(n.item) === "high")
    .sort((x, y) => y.item.verdict.average - x.item.verdict.average);
  const frictions = narratives
    .filter((n) => n.item.scored && matchTier(n.item) === "low")
    .sort((x, y) => x.item.verdict.average - y.item.verdict.average);
  const ordinary = narratives.filter(
    (n) => n.item.scored && matchTier(n.item) === "mid",
  );
  const neutral = narratives.filter((n) => !n.item.scored);

  const score = toScore(reading.overall);
  const title = combineTitle(a.profile.typeName, b.profile.typeName, locale);

  return {
    score,
    grade: gradeOf(score, locale),
    title,
    // frictions 는 가장 크게 부딪히는 것부터 늘어서 있다.
    summary: summarize(
      score,
      strengths.length,
      frictions.length,
      title,
      frictions[0]?.item.def.id,
      locale,
    ),
    strengths,
    ordinary,
    frictions,
    neutral,
    // 조언은 손봐야 할 자리에서 뽑는다. 잘 맞는 자리에는 할 말이 없다.
    advice: [...frictions, ...ordinary].slice(0, 3).map((n) => n.advice),
    people: [
      { name: a.name, typeName: a.profile.typeName, line: a.profile.seen },
      { name: b.name, typeName: b.profile.typeName, line: b.profile.seen },
    ],
  };
}

export type { MatchVerdict };
