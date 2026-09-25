/**
 * 궁합 서술.
 *
 * 개인 결과와 달리 궁합은 "잘 맞는다"와 "안 맞는다"의 이유를 말해야 한다.
 * 같아야 좋은 축과 달라야 좋은 축이 섞여 있어서 점수만으로는 읽히지 않는다.
 *
 * 결과 쪽과 같은 원칙으로 쓴다. 두 사람이 실제로 어떤 장면에서 부딪히거나
 * 편한지 적는다. 나쁜 말 뒤에 곧바로 달래는 말을 붙이지 않는다.
 *
 * 문장은 언어별 locales/<언어>/match.json 에 있다.
 * - titles: 궁합 카드 제목. 축 이름("기질 결합", "성장 궤도")은 심리검사
 *   문항처럼 읽혀서 화면에는 생활어를 쓴다. 축 이름은 계산하는 쪽
 *   (@crossfate/match)의 이름으로 남긴다.
 * - topics: 총평에서 가장 크게 부딪히는 자리를 부를 때 쓰는 말.
 * - copy: 궁합 축마다 high·mid·low 세 단계의 결론·이유·조언.
 */

import type { MatchVerdict } from "@crossfate/match";

import { fmt } from "./format";
import type { Locale } from "./locale";
import { matchPole, systemLabel } from "./names";
import { pack } from "./packs";
import { evidenceOf, type Evidence } from "./profile";

export interface MatchNarrative {
  item: MatchVerdict;
  /** 카드 제목. 축 이름 대신 생활어로 쓴다. */
  title: string;
  /** 근거 막대 양끝 이름. 화면 언어로 옮긴 것이다. */
  poles: { negative: string; positive: string };
  /** 체계마다 낸 점수와 근거. 접힌 곳에서 보여 준다. */
  evidence: Evidence[];
  /** 결론 한 줄. */
  headline: string;
  /** 왜 그런지. */
  body: string;
  /** 실제로 어떻게 하라는 말. */
  advice: string;
  systemLines: string[];
}

export interface MatchCopyLine {
  headline: string;
  body: string;
  advice: string;
}

export type MatchTier = "high" | "mid" | "low";

/**
 * 이 조합을 어느 등급으로 볼지 정한다.
 *
 * 문장을 고르는 기준과 화면에서 묶는 기준이 달라지면, "잘 맞는 자리" 안에
 * "조금 어긋납니다"가 들어가는 일이 생긴다. 두 곳이 같은 함수를 쓴다.
 */
export function matchTier(item: MatchVerdict): MatchTier {
  // 맥락형은 좋고 나쁨을 말하지 않으므로 가운데로 둔다.
  if (!item.scored) return "mid";
  const avg = item.verdict.average;
  if (avg >= 1) return "high";
  if (avg <= -0.5) return "low";
  return "mid";
}

export function narrateMatch(item: MatchVerdict, locale: Locale): MatchNarrative {
  const t = pack(locale).match;
  const strengthWords = pack(locale).profile;
  const all = t.copy as Record<string, Record<MatchTier, MatchCopyLine>>;
  const set = all[item.def.id] ?? all.M6!;
  const copy = set[matchTier(item)];

  const systemLines = item.verdict.scores
    .filter((s) => s.score !== 0)
    .map((s) =>
      fmt(t.systemLine, {
        system: systemLabel(s.system, locale),
        strength: Math.abs(s.score) === 2 ? strengthWords.strong : strengthWords.weak,
        verdict: s.score > 0 ? t.verdictGood : t.verdictBad,
      }),
    );

  return {
    item,
    title: (t.titles as Record<string, string>)[item.def.id] ?? item.def.label,
    poles: {
      negative: matchPole(item.verdict.axis.negative, locale),
      positive: matchPole(item.verdict.axis.positive, locale),
    },
    evidence: evidenceOf(item.verdict, locale),
    ...copy,
    systemLines,
  };
}
