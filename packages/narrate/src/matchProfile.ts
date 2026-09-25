/**
 * 궁합 종합.
 *
 * 궁합을 보러 온 사람이 제일 먼저 찾는 것은 점수와 한 줄 총평이다. 축을
 * 여섯 개 늘어놓기 전에 그것부터 줘야 한다. 어느 체계가 뭐라고 했는지는
 * 개인 결과와 마찬가지로 접힘 안으로 내린다.
 */

import type { MatchReading, MatchVerdict } from "@crossfate/match";

import { withJosa } from "./josa";
import {
  MATCH_TOPIC,
  matchTier,
  narrateMatch,
  type MatchNarrative,
} from "./matchCopy";
import type { Profile } from "./profile";

/**
 * 닉네임을 비워 둔 사람에게 쓰는 이름.
 *
 * 궁합 화면, 공유 이미지, 유료 리포트가 모두 이 값을 쓴다. 한곳에 두어야
 * `honor` 가 기본 이름을 알아보고 "님"을 붙이지 않는다.
 */
export const FALLBACK_NAMES = {
  first: "먼저 본 사람",
  second: "나중에 본 사람",
} as const;

/**
 * 닉네임에는 "님"을 붙이고, 기본 이름에는 붙이지 않는다.
 *
 * "먼저 본 사람님은"은 사람이 쓰지 않는 말이다.
 */
export function honor(name: string): string {
  return name === FALLBACK_NAMES.first || name === FALLBACK_NAMES.second
    ? name
    : `${name}님`;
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

function gradeOf(score: number): string {
  if (score >= 85) return "더없이 잘 맞는 사이";
  if (score >= 72) return "잘 맞는 사이";
  if (score >= 58) return "무난한 사이";
  if (score >= 44) return "손이 가는 사이";
  return "조심해야 할 사이";
}

/**
 * 두 사람의 유형 이름에서 동물을 뽑아 묶는다.
 *
 * "구름을 딛는 매"와 "금빛 사자"라면 "매와 사자"가 된다. 조사는 앞말의
 * 받침을 보고 고른다. 유형 이름 서른두 개 가운데 스물한 개가 받침 없이
 * 끝나서, "과"로 고정하면 "매과 사자"가 흔하게 나온다. 같은 동물이면
 * "매 둘"은 말이 되지 않아 "닮은 매"로 쓴다.
 */
export function combineTitle(a: string, b: string): string {
  const nounA = a.split(/\s+/).at(-1) ?? a;
  const nounB = b.split(/\s+/).at(-1) ?? b;
  return nounA === nounB ? `닮은 ${nounA}` : `${withJosa(nounA, "과")} ${nounB}`;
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
): string {
  const topic = (topFriction && MATCH_TOPIC[topFriction]) || "사는 방식";

  if (frictions === 0) {
    return `${title}, 싸울 거리가 별로 없는 사이예요. 너무 편해서 기념일 선물을 전날 밤에 고르게 되는 것만 조심하면 돼요.`;
  }
  if (strengths === 0) {
    return `${title}, 처음엔 맞춰야 할 게 많은 사이예요. ${topic}부터 하나씩 정해 두면 그다음부터는 잘 안 흔들려요.`;
  }
  if (score >= 72) {
    return `${title}, 큰 틀에서 잘 맞는 사이예요. 제일 걸리는 건 ${topic}인데 그것만 미리 얘기해 두면 오래 가요.`;
  }
  if (score >= 58) {
    return `${title}, 잘 맞는 데와 부딪히는 데가 반반인 사이예요. 특히 ${topic}에서 자주 부딪힐 테니 그것부터 둘이 정해 두세요.`;
  }
  return `${title}, 부딪힐 데가 ${frictions}군데인 사이예요. 처음 몇 달은 자주 다투게 될 거예요. ${topic}에서 제일 크게 갈리니 그것부터 규칙을 정해 두세요.`;
}

export function buildMatchProfile(
  reading: MatchReading,
  a: { name: string; profile: Profile },
  b: { name: string; profile: Profile },
): MatchProfile {
  const narratives = reading.verdicts.map(narrateMatch);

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
  const title = combineTitle(a.profile.typeName, b.profile.typeName);

  return {
    score,
    grade: gradeOf(score),
    title,
    // frictions 는 가장 크게 부딪히는 것부터 늘어서 있다.
    summary: summarize(
      score,
      strengths.length,
      frictions.length,
      title,
      frictions[0]?.item.def.id,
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
