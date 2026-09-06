/**
 * 궁합 서술.
 *
 * 개인 결과와 달리 궁합은 "잘 맞는다"와 "안 맞는다"의 이유를 말해야 한다.
 * 같아야 좋은 축과 달라야 좋은 축이 섞여 있어서 점수만으로는 읽히지 않는다.
 */

import type { MatchVerdict } from "@crossfate/match";
import { SYSTEM_LABELS, type SystemId } from "@crossfate/engines";

import { withJosa } from "./josa";

export interface MatchNarrative {
  item: MatchVerdict;
  /** 결론 한 줄. */
  headline: string;
  /** 왜 그런지. */
  body: string;
  /** 실제로 어떻게 하라는 말. */
  advice: string;
  systemLines: string[];
}

interface CopySet {
  high: { headline: string; body: string; advice: string };
  mid: { headline: string; body: string; advice: string };
  low: { headline: string; body: string; advice: string };
}

const MATCH_COPY: Record<string, CopySet> = {
  M1: {
    high: {
      headline: "서로 없는 걸 채워주는 조합입니다.",
      body: "한 사람이 앞에서 끌고 한 사람이 뒤를 받치는 형태예요. 기질이 다르다는 게 이 축에서는 장점입니다.",
      advice: "역할을 굳이 맞추려 하지 마세요. 다른 채로 두는 게 이 조합의 강점입니다.",
    },
    mid: {
      headline: "기질이 어느 정도 갈립니다.",
      body: "완전히 같지도 완전히 다르지도 않아서, 잘 맞는 순간과 답답한 순간이 번갈아 옵니다.",
      advice: "누가 먼저 움직일지를 미리 정해두면 부딪히는 횟수가 줄어듭니다.",
    },
    low: {
      headline: "기질이 너무 닮았습니다.",
      body: "둘 다 앞에 나서거나 둘 다 뒤로 물러서는 형태예요. 편하긴 한데 판이 안 굴러갑니다.",
      advice: "결정이 필요한 일에서는 한 사람이 맡기로 아예 정해두는 편이 낫습니다.",
    },
  },
  M2: {
    high: {
      headline: "사는 리듬이 잘 맞습니다.",
      body: "쉬고 싶은 때와 움직이고 싶은 때가 비슷해서 일상에서 마찰이 적습니다.",
      advice: "이 부분은 손댈 게 없습니다. 다른 데 힘을 쓰세요.",
    },
    mid: {
      headline: "리듬이 조금 어긋납니다.",
      body: "큰 문제는 아닌데, 주말을 어떻게 쓸지에서 자주 갈릴 겁니다.",
      advice: "같이 보낼 시간과 각자 보낼 시간을 나눠두면 대부분 해결됩니다.",
    },
    low: {
      headline: "생활 리듬이 크게 어긋납니다.",
      body: "한 사람은 나가고 싶고 한 사람은 머물고 싶은 형태예요. 매주 부딪히는 종류의 차이입니다.",
      advice: "취향 문제로 다루면 계속 싸웁니다. 일정으로 다루세요.",
    },
  },
  M3: {
    high: {
      headline: "말이 통하는 조합입니다.",
      body: "감정을 꺼내는 방식이 비슷해서 오해가 쌓이지 않습니다.",
      advice: "지금 방식을 유지하면 됩니다.",
    },
    mid: {
      headline: "소통 방식이 조금 다릅니다.",
      body: "한쪽이 말할 준비가 됐을 때 다른 쪽은 아직 정리 중인 경우가 있습니다.",
      advice: "바로 답을 요구하지 말고 하루쯤 시간을 주면 대부분 풀립니다.",
    },
    low: {
      headline: "가장 오래 곪을 수 있는 자리입니다.",
      body: "한 사람은 그 자리에서 꺼내고 싶고 한 사람은 피하고 싶습니다. 직설과 회피가 만나는 조합이 제일 위험합니다.",
      advice: "다투는 자리에서 결론을 내려 하지 마세요. 시간을 정해놓고 다시 얘기하는 규칙이 필요합니다.",
    },
  },
  M4: {
    high: {
      headline: "원하는 거리가 비슷합니다.",
      body: "붙어 있고 싶은 정도가 맞아서 서운함이 잘 안 생깁니다.",
      advice: "이 부분은 걱정하지 않아도 됩니다.",
    },
    mid: {
      headline: "필요한 거리가 조금 다릅니다.",
      body: "한쪽이 연락을 더 원하는 형태예요. 큰 문제는 아니지만 쌓이면 서운함이 됩니다.",
      advice: "연락의 빈도를 애정의 크기로 읽지 않기로 서로 확인해 두세요.",
    },
    low: {
      headline: "거리에서 계속 부딪힐 조합입니다.",
      body: "한 사람은 밀착을, 한 사람은 독립을 원합니다. 상시 갈등원이 되는 종류의 차이예요.",
      advice: "혼자 있는 시간을 미리 합의해 두면 그 시간이 거절로 읽히지 않습니다.",
    },
  },
  M5: {
    high: {
      headline: "돈을 보는 눈이 같습니다.",
      body: "쓰는 기준과 모으는 기준이 비슷해서 큰 결정에서 갈릴 일이 적습니다.",
      advice: "장기 계획을 같이 세워도 되는 조합입니다.",
    },
    mid: {
      headline: "돈 문제로 크게 부딪히지는 않습니다.",
      body: "쓰는 기준이 대체로 비슷합니다. 다만 큰 지출이 걸리면 한 번씩 의견이 갈릴 수 있어요.",
      advice: "금액 기준을 정해두고 그 이상은 함께 결정하는 규칙이 편합니다.",
    },
    low: {
      headline: "장기적으로 가장 위험한 자리입니다.",
      body: "한 사람은 모으려 하고 한 사람은 굴리려 합니다. 재물관 차이는 관계가 깨지는 첫 번째 원인이에요.",
      advice: "돈을 완전히 합치지 마세요. 공동 지출과 개인 지출을 나누는 것만으로 대부분 막힙니다.",
    },
  },
  M6: {
    high: {
      headline: "성장 궤도가 겹칩니다.",
      body: "비슷한 시기에 비슷한 방향으로 움직이는 형태예요.",
      advice: "같은 목표를 세우기 좋은 조합입니다.",
    },
    mid: {
      headline: "각자의 궤도가 다릅니다.",
      body: "좋고 나쁨의 문제가 아니라 서로 다른 시기에 다른 방향으로 움직인다는 뜻입니다.",
      advice: "상대의 시기가 자기와 다르다는 걸 알고 있으면 조급함이 줄어듭니다.",
    },
    low: {
      headline: "궤도가 크게 엇갈립니다.",
      body: "한 사람이 넓힐 때 한 사람은 다지는 시기입니다. 서로를 이해 못 하는 구간이 생깁니다.",
      advice: "지금 상대가 어느 국면인지 물어보는 것만으로 오해가 줄어듭니다.",
    },
  },
};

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

export function narrateMatch(item: MatchVerdict): MatchNarrative {
  const set = MATCH_COPY[item.def.id] ?? MATCH_COPY.M6!;
  const copy = set[matchTier(item)];

  const systemLines = item.verdict.scores
    .filter((s) => s.score !== 0)
    .map((s) => {
      const name = withJosa(SYSTEM_LABELS[s.system as SystemId], "는");
      const verdict = s.score > 0 ? "잘 맞는다고" : "부딪힌다고";
      const strength = Math.abs(s.score) === 2 ? "뚜렷하게" : "약하게";
      return `${name} ${strength} ${verdict} 봅니다.`;
    });

  return { item, ...copy, systemLines };
}
