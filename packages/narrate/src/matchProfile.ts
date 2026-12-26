/**
 * 궁합 종합.
 *
 * 궁합을 보러 온 사람이 제일 먼저 찾는 것은 점수와 한 줄 총평이다. 축을
 * 여섯 개 늘어놓기 전에 그것부터 줘야 한다. 어느 체계가 뭐라고 했는지는
 * 개인 결과와 마찬가지로 접힘 안으로 내린다.
 *
 * 문장 틀은 언어별 locales/<언어>/match.json 에 있다.
 */

import {
  matchGrade,
  matchTier,
  pickLead,
  toScore,
  type LeadFit,
  type LeadSide,
  type LeadWork,
  type MatchGrade,
  type MatchLead,
  type MatchReading,
  type MatchVerdict,
} from "@crossfate/match";

import { fmt } from "./format";
import type { Locale } from "./locale";
import jaAnimals from "./locales/ja/matchAnimals.json";
import { narrateMatch, type MatchNarrative } from "./matchCopy";
import { pack } from "./packs";
import type { Profile } from "./profile";
import { withoutPrefix } from "./typeNames";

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
  /** 40에서 99. 화면 맨 위에 크게 놓는다. */
  score: number;
  grade: string;
  /** 두 사람의 결을 묶은 이름. */
  title: string;
  /** 총평 두 문장. 잘 맞는 갈래 하나와 맞춰 볼 갈래 하나를 말한다. */
  summary: string;
  /** 대화방 카드의 한두 줄. 총평과 같은 갈래를 짧게 말한다. 맞춰 볼 갈래가 없으면 한 줄이다. */
  card: readonly string[];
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
 * 두 사람의 유형 이름에서 동물을 뽑아 묶는다.
 *
 * "구름을 딛는 매"와 "금빛 사자"라면 "매와 사자"가 된다. 한국어 틀은 앞말의
 * 받침을 보고 조사를 고른다. 유형 이름 서른두 개 가운데 스물한 개가 받침
 * 없이 끝나서 "과"로 고정하면 "매과 사자"가 흔하게 나온다. 같은 동물이면
 * "매 둘"은 말이 되지 않아 "닮은 매"로 쓴다.
 *
 * 한국어·영어·아랍어는 마지막 낱말이 동물이다(아랍어 이름은 'عين الصقر'처럼 동물이
 * 끝에 오게 지었다). 일본어는 띄어 쓰지 않아 동물 이름 목록에서 찾는다.
 * 인도네시아어·베트남어는 명사가 앞에 와서 마지막 낱말이 꾸밈말이거나('Elang Awan')
 * 동물 이름의 한 음절이다('Chim Khách'). 그래서 이름 전체를 쓴다. 띄어 쓰지 않는
 * 중국어·태국어도 이름 전체가 된다.
 */
const WHOLE_NAME_TITLE = new Set<Locale>(["id", "vi"]);

/** 유형 이름에서 제목에 쓸 동물을 뽑는다. */
function animalOf(typeName: string, locale: Locale): string {
  if (WHOLE_NAME_TITLE.has(locale)) return typeName;
  if (locale !== "ja") return typeName.split(/\s+/).at(-1) ?? typeName;
  // 다른 동물 이름으로 끝나는 동물이 있어도 그 이름을 온전히 쓰도록 가장 긴 것을 고른다.
  const [longest] = jaAnimals.filter((animal) => typeName.endsWith(animal)).sort((x, y) => y.length - x.length);
  return longest ?? typeName;
}

export function combineTitle(a: string, b: string, locale: Locale): string {
  const t = pack(locale).match;
  // 섞인 유형은 이름에 앞말만 붙으므로 앞말을 뗀 이름이 같으면 같은 유형이다.
  const [typeA, typeB] = [withoutPrefix(a, locale), withoutPrefix(b, locale)];
  if (typeA === typeB) return fmt(t.combineSame, { a: animalOf(typeA, locale) });
  const [animalA, animalB] = [animalOf(a, locale), animalOf(b, locale)];
  // 동물이 같아도 유형이 다르면 "닮은 다람쥐"는 틀린 말이라 이름을 다 쓴다.
  return fmt(t.combinePair, animalA === animalB ? { a, b } : { a: animalA, b: animalB });
}

/** 갈래 하나를 말하는 문장이다. 두 사람이 선 쪽마다 장면이 다르다. */
function leadLine(part: LeadFit | LeadWork, locale: Locale): string {
  const { lead } = pack(locale).match;
  if (part.kind === "allFit") return lead.allFit;
  if (part.kind === "best") return lead.best[part.axis];
  if (part.kind === "work") return lead.work[part.axis];
  const lines: Partial<Record<LeadSide, string>> = lead[part.kind][part.axis];
  const line = lines[part.side];
  if (line === undefined) throw new Error(`${part.axis} ${part.kind} 의 ${part.side} 문장이 없습니다`);
  return line;
}

/** 문장 사이를 띄우지 않는 언어다. */
const NO_SPACE = new Set<Locale>(["ja", "zh-hant", "zh-hans"]);

/**
 * 총평 두 문장을 짓는다. 제일 잘 맞는 갈래 하나와 맞춰 볼 갈래 하나다.
 * 점수가 낮은 두 등급은 맞춰 볼 갈래부터 말한다. 등급 이름과 첫 문장이 같은 이야기를 하게 하려는 것이다.
 * 제목은 바로 위에 크게 나오므로 되풀이하지 않는다.
 */
function summarize({ fit, work }: MatchLead, grade: MatchGrade, locale: Locale): string {
  const parts = grade === "work" || grade === "careful" ? [work, fit] : [fit, work];
  return parts.map((part) => leadLine(part, locale)).join(NO_SPACE.has(locale) ? "" : " ");
}

/** 카드의 줄이다. 총평과 달리 등급과 상관없이 잘 맞는 갈래부터 말한다. */
function cardLines({ fit, work }: MatchLead, locale: Locale): string[] {
  const { card } = pack(locale).match;
  const first = fit.kind === "fit" ? card.fit[fit.axis] : card.best[fit.axis];
  return work.kind === "allFit" ? [first] : [first, card.promise[work.axis]];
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
    .sort((x, y) => y.item.fit - x.item.fit);
  const frictions = narratives
    .filter((n) => n.item.scored && matchTier(n.item) === "low")
    .sort((x, y) => x.item.fit - y.item.fit);
  const ordinary = narratives.filter(
    (n) => n.item.scored && matchTier(n.item) === "mid",
  );
  const neutral = narratives.filter((n) => !n.item.scored);

  const score = toScore(reading.overall);
  const grade = matchGrade(score);
  const title = combineTitle(a.profile.typeName, b.profile.typeName, locale);
  const lead = pickLead(reading.verdicts);

  return {
    score,
    grade: pack(locale).match.grades[grade],
    title,
    summary: summarize(lead, grade, locale),
    card: cardLines(lead, locale),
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
