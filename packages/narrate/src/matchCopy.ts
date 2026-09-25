/**
 * 궁합 서술.
 *
 * 개인 결과와 달리 궁합은 "잘 맞는다"와 "안 맞는다"의 이유를 말해야 한다.
 * 같아야 좋은 축과 달라야 좋은 축이 섞여 있어서 점수만으로는 읽히지 않는다.
 *
 * 결과 쪽과 같은 원칙으로 쓴다. 두 사람이 실제로 어떤 장면에서 부딪히거나
 * 편한지 적는다. 나쁜 말 뒤에 곧바로 달래는 말을 붙이지 않는다.
 */

import type { MatchVerdict } from "@crossfate/match";
import { SYSTEM_LABELS, type SystemId } from "@crossfate/engines";

import { withJosa } from "./josa";

export interface MatchNarrative {
  item: MatchVerdict;
  /** 카드 제목. 축 이름 대신 생활어로 쓴다. */
  title: string;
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

/**
 * 궁합 카드 제목.
 *
 * 축 이름("기질 결합", "성장 궤도")은 심리검사 문항처럼 읽혀서 화면에는
 * 생활어를 쓴다. 축 이름은 계산하는 쪽(@crossfate/match)의 이름으로 남긴다.
 */
export const MATCH_TITLE: Record<string, string> = {
  M1: "누가 앞에 서는지",
  M2: "쉬는 날 보내는 법",
  M3: "속마음 꺼내는 법",
  M4: "연락과 거리",
  M5: "돈 쓰는 기준",
  M6: "각자 바쁜 시기",
};

/** 총평에서 가장 크게 부딪히는 자리를 부를 때 쓰는 말. */
export const MATCH_TOPIC: Record<string, string> = {
  M1: "누가 앞에 설지",
  M2: "주말 보내는 방식",
  M3: "다툰 뒤 말 꺼내는 방식",
  M4: "연락 빈도",
  M5: "돈 쓰는 기준",
  M6: "바쁜 시기",
};

export const MATCH_COPY: Record<string, CopySet> = {
  M1: {
    high: {
      headline: "서로 없는 걸 채워 주는 사이예요.",
      body: "한 사람이 앞에서 끌면 한 사람이 뒤를 받쳐요. 식당을 고를 때도 한 사람이 정하고 한 사람이 따라가서 금방 정해지죠.",
      advice: "역할을 억지로 똑같이 나누지 마세요. 지금처럼 다른 채로 두는 게 편해요.",
    },
    mid: {
      headline: "누가 앞에 설지가 그때그때 달라요.",
      body: "어떤 날은 서로 앞에 서려 하고 어떤 날은 서로 미뤄요.",
      advice: "큰일 앞에서는 누가 정할지부터 먼저 정해 두세요.",
    },
    low: {
      headline: "둘이 너무 닮았어요.",
      body: "둘 다 앞에 나서거나 둘 다 뒤로 빠지는 사이예요. 편하긴 한데 여행지 하나 정하는 데 한 시간이 걸려요.",
      advice: "정해야 하는 일은 한 사람이 맡기로 아예 못 박아 두세요.",
    },
  },
  M2: {
    high: {
      headline: "사는 리듬이 잘 맞아요.",
      body: "쉬고 싶은 때와 나가고 싶은 때가 비슷해서 주말 계획으로 싸울 일이 드물어요.",
      advice: "여기는 손댈 게 없어요. 다른 데 힘을 쓰세요.",
    },
    mid: {
      headline: "리듬이 조금 엇갈려요.",
      body: "토요일 아침에 한 사람은 늦잠을, 한 사람은 브런치를 원하는 식이에요.",
      advice: "같이 보낼 시간과 따로 보낼 시간을 미리 나눠 두면 대부분 풀려요.",
    },
    low: {
      headline: "사는 리듬이 크게 엇갈려요.",
      body: "한 사람은 나가고 싶고 한 사람은 집에 있고 싶어요. 주말마다 부딪히는 문제예요.",
      advice: "취향 싸움으로 두면 계속 싸워요. 달력에 둘이 같이 쓸 날부터 적어 두세요.",
    },
  },
  M3: {
    high: {
      headline: "말이 통하는 사이예요.",
      body: "속마음을 꺼내는 방식이 비슷해서 오해가 쌓일 틈이 없어요.",
      advice: "지금처럼 하면 돼요.",
    },
    mid: {
      headline: "말 꺼내는 속도가 조금 달라요.",
      body: "한 사람이 얘기할 준비가 됐을 때 다른 사람은 아직 속으로 정리하는 중이에요.",
      advice: "바로 답을 달라고 하지 말고 하루쯤 기다려 주면 대부분 풀려요.",
    },
    low: {
      headline: "다툰 뒤가 제일 오래 가는 사이예요.",
      body: "한 사람은 그 자리에서 풀고 싶고 한 사람은 일단 피하고 싶어요. 한쪽이 쫓아가고 한쪽이 도망가는 모양이 되기 쉬워요.",
      advice: "다툰 자리에서 결론을 내려 하지 마세요. '내일 저녁에 다시 얘기하자'처럼 시간을 정해 두세요.",
    },
  },
  M4: {
    high: {
      headline: "원하는 거리가 비슷해요.",
      body: "붙어 있고 싶은 만큼이 맞아서 연락 때문에 서운할 일이 잘 없어요.",
      advice: "여기는 걱정 안 해도 돼요.",
    },
    mid: {
      headline: "필요한 거리가 조금 달라요.",
      body: "한쪽이 연락을 조금 더 원해요. 당장은 괜찮은데 쌓이면 서운함이 돼요.",
      advice: "답장 속도를 애정의 크기로 읽지 않기로 둘이 한 번 말해 두세요.",
    },
    low: {
      headline: "연락 문제로 계속 부딪힐 사이예요.",
      body: "한 사람은 하루 종일 연락하고 싶고 한 사람은 퇴근하면 혼자 있고 싶어요. 매일 저녁 부딪히는 문제예요.",
      advice: "혼자 있을 시간을 미리 정해 두면 그 시간이 거절로 느껴지지 않아요.",
    },
  },
  M5: {
    high: {
      headline: "돈을 보는 눈이 같아요.",
      body: "쓰는 기준과 모으는 기준이 비슷해서 큰돈 쓸 때 싸울 일이 적어요.",
      advice: "집이나 차처럼 긴 계획을 같이 세워도 되는 사이예요.",
    },
    mid: {
      headline: "돈 문제로 크게 부딪히진 않아요.",
      body: "평소 쓰는 기준은 대체로 비슷해요. 큰돈이 걸리면 한 번씩 의견이 갈려요.",
      advice: "얼마 이상은 둘이 같이 정한다는 기준을 하나 세워 두세요.",
    },
    low: {
      headline: "돈 얘기에서 제일 크게 갈려요.",
      body: "한 사람은 적금 넣자는데 한 사람은 주식 얘기를 꺼내는 사이예요. 이 얘기로 크게 싸우기 쉬워요.",
      advice: "돈을 다 합치지 마세요. 같이 쓰는 통장과 각자 쓰는 통장만 나눠도 대부분 막혀요.",
    },
  },
  M6: {
    high: {
      headline: "바쁜 시기가 겹쳐요.",
      body: "비슷한 때에 비슷한 쪽으로 움직여요. 같이 뭘 준비하기 좋은 때예요.",
      advice: "같은 목표 하나를 세워 보세요.",
    },
    mid: {
      headline: "각자 바쁜 때가 달라요.",
      body: "한 사람이 이직을 준비할 때 다른 사람은 쉬고 싶은 식으로 때가 엇갈려요.",
      advice: "상대가 지금 어느 시기인지 알고 있으면 조급함이 줄어요.",
    },
    low: {
      headline: "움직이는 때가 크게 엇갈려요.",
      body: "한 사람이 넓힐 때 한 사람은 다지는 시기라 서로 이해가 안 되는 때가 생겨요.",
      advice: "요즘 어느 쪽으로 가는 중인지 서로 물어보기만 해도 오해가 줄어요.",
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

  return {
    item,
    title: MATCH_TITLE[item.def.id] ?? item.def.label,
    ...copy,
    systemLines,
  };
}
