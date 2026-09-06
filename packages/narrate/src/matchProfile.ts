/**
 * 궁합 종합.
 *
 * 궁합을 보러 온 사람이 제일 먼저 찾는 것은 점수와 한 줄 총평이다. 축을
 * 여섯 개 늘어놓기 전에 그것부터 줘야 한다. 어느 체계가 뭐라고 했는지는
 * 개인 결과와 마찬가지로 접힘 안으로 내린다.
 */

import type { MatchReading, MatchVerdict } from "@crossfate/match";

import { matchTier, narrateMatch, type MatchNarrative } from "./matchCopy";
import type { Profile } from "./profile";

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
 * 두 사람의 결 이름을 묶는다.
 *
 * "번지는 바람"과 "깊어지는 바위"라면 "바람과 바위"가 된다. 이름씨가
 * 네 가지뿐이라 겹치는 일이 흔한데, "바람 둘"이라고 쓰면 말이 되지 않아
 * 겹칠 때는 다른 표현을 쓴다.
 */
function combineTitle(a: string, b: string): string {
  const nounA = a.split(/\s+/).at(-1) ?? a;
  const nounB = b.split(/\s+/).at(-1) ?? b;
  return nounA === nounB ? `닮은 ${nounA}` : `${nounA}과 ${nounB}`;
}

/** 점수와 자리 수에 맞춰 총평을 짓는다. */
function summarize(
  score: number,
  strengths: number,
  frictions: number,
  title: string,
): string {
  const head = `${title}의 만남입니다.`;

  if (frictions === 0) {
    return `${head} 부딪히는 자리가 거의 없어 편하게 흘러가는 조합이에요. 다만 편한 만큼 서로에게 무뎌지기도 쉬우니, 챙기는 일을 미루지 않는 편이 좋습니다.`;
  }
  if (strengths === 0) {
    return `${head} 맞춰야 할 자리가 여러 곳이라 초반에 품이 듭니다. 대신 한 번 규칙을 정해두면 그 뒤로는 크게 흔들리지 않는 관계예요.`;
  }
  if (score >= 72) {
    return `${head} 맞는 자리가 ${strengths}곳, 손봐야 할 자리가 ${frictions}곳입니다. 큰 틀에서 잘 맞으니 어긋나는 지점만 미리 정리해두면 오래 갑니다.`;
  }
  if (score >= 58) {
    return `${head} 맞는 자리와 어긋나는 자리가 비슷하게 섞여 있어요. 어느 쪽으로 갈지는 타고난 것보다 서로 어떻게 맞춰가느냐에 달렸습니다.`;
  }
  return `${head} 손봐야 할 자리가 ${frictions}곳으로 적지 않습니다. 다만 어긋난다는 게 안 맞는다는 뜻은 아니에요. 어디가 어긋나는지 알고 있으면 대부분 넘어갑니다.`;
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
    summary: summarize(score, strengths.length, frictions.length, title),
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
