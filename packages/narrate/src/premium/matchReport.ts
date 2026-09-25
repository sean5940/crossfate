/**
 * 연인 궁합 상세 리포트.
 *
 * 무료 화면은 축마다 결론과 조언 한 줄을 준다. 여기서는 두 사람이 각각
 * 어느 쪽에 서 있는지, 그 차이가 일상에서 어떻게 드러나는지, 다툼이 났을
 * 때 무슨 말을 해야 하는지까지 적는다.
 */

import { AXIS_BY_ID, type AxisId, type CrossReading } from "@crossfate/axes";
import type { AllReadings } from "@crossfate/engines";

import { COPY_BOOK } from "../copy";
import { withJosa } from "../josa";
import { matchTier, type MatchNarrative } from "../matchCopy";
import { honor } from "../matchProfile";

export interface MatchAxisDetail {
  label: string;
  kind: string;
  /** 두 사람이 각각 어느 쪽인지. */
  stance: Array<{ name: string; side: string }>;
  /** 그 차이가 일상에서 어떻게 나타나는지. */
  daily: string;
  /** 다툼이 났을 때 할 말. */
  words: string;
  tier: "high" | "mid" | "low";
}

export interface MatchReport {
  axes: MatchAxisDetail[];
  /** 두 사람의 시기가 어떻게 맞물리는지. */
  timing: string | null;
  /** 두 사람에게 함께 맞는 것. */
  shared: { color: string; direction: string; note: string } | null;
}

/** 두 사람이 한 축에서 서 있는 자리가 어떤 관계인지. */
type Relation = "same" | "lean" | "opposite";

export interface AxisScene {
  /** 궁합 축마다 두 사람의 자리를 보여 줄 근거 축. */
  source: AxisId;
  /** 칩에 쓰는 양끝 이름. 축 정의의 이름("축적", "내재")은 내부 용어다. */
  positive: string;
  negative: string;
  /** 같은 쪽일 때, 한 사람만 가운데일 때, 반대쪽일 때 일상에서 보이는 모습. */
  daily: Record<Relation, string>;
  /** 이럴 때 할 말. 같은 쪽이면 같은 쪽끼리 놓치는 것을, 다르면 차이를 다룬다. */
  words: Record<Relation, string>;
}

/**
 * 궁합 축별 상세.
 *
 * 예전에는 축마다 "두 사람이 갈린다"는 문장 하나만 있었다. 무료 카드에
 * "돈을 보는 눈이 같아요"가 나온 두 사람에게도 리포트에서는 "씀씀이 기준이
 * 다릅니다"가 나왔다. 이제는 두 사람의 자리를 보고 문장을 고른다.
 *
 * 근거 축은 궁합 축의 근거 가운데 카드 제목과 가장 가까운 것을 고른다.
 * 무료 카드(matchCopy.ts)와 같은 장면이나 조언을 되풀이하지 않는다.
 *
 * 다를수록 좋은 자리(M1)는 같은 쪽이 아쉬운 쪽이고 반대쪽이 좋은 쪽이다.
 * 무료 카드의 판정과 방향이 어긋나지 않게 쓴다.
 */
export const MATCH_SCENES: Record<string, AxisScene> = {
  M1: {
    source: "A2",
    positive: "먼저 움직이는 쪽",
    negative: "보고 움직이는 쪽",
    daily: {
      same: "움직이는 속도가 같아서 서로 재촉할 일은 없어요. 서두를 땐 둘이 같이 서두르고 미룰 땐 같이 미뤄서 브레이크를 걸어 줄 사람이 없어요.",
      lean: "한 사람은 상황에 따라 먼저 나서기도 하고 기다리기도 해요. 대개 이 사람이 상대 속도에 맞춰 줘요.",
      opposite: "한 사람이 먼저 예약을 끝내 두면 다른 사람이 후기를 꼼꼼히 읽고 빠진 걸 챙겨요. 둘이 같이 움직이면 실수가 확 줄어요.",
    },
    words: {
      same: "큰일을 정하기 전에 \"반대로 생각하면 어때?\"라고 한 번씩 서로 물어보세요. 같은 쪽끼리는 같은 실수를 같이 해요.",
      lean: "\"너는 어떻게 하고 싶어?\"라고 서로 한 번씩 물어보세요. 늘 맞춰 주던 쪽도 자기 생각을 꺼낼 틈이 생겨요.",
      opposite: "\"결정하기 전에 하루만 더 보자\"를 둘의 규칙으로 정해 두세요. 빠른 쪽은 하루만 참고 느린 쪽은 하루 안에 답하면 돼요.",
    },
  },
  M2: {
    source: "A3",
    positive: "새로운 데 가고 싶은 쪽",
    negative: "익숙한 게 편한 쪽",
    daily: {
      same: "쉬는 날 가고 싶은 곳이 비슷해요. 어디 갈지 정하는 데 오래 안 걸려요.",
      lean: "한 사람은 새로운 곳도 익숙한 곳도 다 괜찮아해요. 그래서 계획은 대개 상대 취향대로 흘러가요.",
      opposite: "한 사람은 안 가 본 동네를 찾아보고 한 사람은 늘 가던 식당이 좋아요. 한쪽이 매번 양보하면 나중에 서운함이 한꺼번에 터져요.",
    },
    words: {
      same: "좋아하는 게 같아서 비슷한 주말이 반복되기 쉬워요. 한 달에 한 번은 한 사람이 상대를 놀라게 할 계획을 짜 보세요.",
      lean: "계획을 짤 때 늘 따라오던 쪽에게 먼저 고를 기회를 주세요. 어디든 괜찮다던 사람도 가고 싶은 곳이 있어요.",
      opposite: "\"이번엔 네가 고르고 다음엔 내가 고를게\"처럼 번갈아 정하세요. 누가 몇 번 양보했는지 세지 않아도 돼요.",
    },
  },
  M3: {
    source: "A4",
    positive: "바로 말하는 쪽",
    negative: "속에 담아 두는 쪽",
    daily: {
      same: "속마음을 꺼내는 때가 비슷해요. 한쪽만 속앓이하는 일이 드물어요.",
      lean: "한 사람은 할 말을 바로 하기도 하고 묵혀 두기도 해요. 상대가 어떻게 받아 줄지 보고 정하는 편이에요.",
      opposite: "한 사람은 서운하면 바로 티가 나고 한 사람은 며칠 곱씹은 뒤에야 꺼내요. 늦게 꺼내는 쪽이 그동안 참고 있었다는 걸 상대는 거의 몰라요.",
    },
    words: {
      same: "말하는 방식이 같아서 서로의 버릇을 못 알아채요. 한 달에 한 번 \"요즘 나한테 서운한 거 없어?\"라고 먼저 물어보세요.",
      lean: "상대가 말을 고르는 게 보이면 재촉하지 말고 끝까지 들어 주세요. 편하게 꺼내도 된다는 걸 알면 다음엔 더 빨리 말해요.",
      opposite: "바로 말하는 쪽은 목소리를 한 톤 낮추고 담아 두는 쪽은 사흘 안에 꺼내기로 정해 두세요.",
    },
  },
  M4: {
    source: "C4",
    positive: "혼자 시간이 필요한 쪽",
    negative: "자주 붙어 있고 싶은 쪽",
    daily: {
      same: "둘이 편한 거리가 비슷해요. 주말을 같이 보낼지 따로 보낼지 정하는 게 어렵지 않아요.",
      lean: "한 사람은 붙어 있어도 떨어져 있어도 괜찮은 편이에요. 상대가 필요한 만큼 맞춰 주는데 그게 당연해지면 서운해해요.",
      opposite: "한 사람은 점심에 뭘 먹었는지까지 나누고 싶고 한 사람은 할 얘기가 있을 때만 연락해요. 연락이 뜸한 쪽도 마음은 그대로예요. 원래 그렇게 지내는 사람이에요.",
    },
    words: {
      same: "편한 거리가 같으니 지금 방식을 굳이 바꾸지 마세요. 다른 사람 연애와 비교하는 말만 조심하면 돼요.",
      lean: "맞춰 주는 쪽에게 원하는 거리를 가끔 물어봐 주세요. 괜찮다는 말만 믿고 있으면 서운함이 모르게 쌓여요.",
      opposite: "하루에 한 번은 꼭 연락하기처럼 최소한만 정해 두세요. 그 이상은 각자 편한 대로 해도 서운해하지 않기로 하고요.",
    },
  },
  M5: {
    source: "B2",
    positive: "쓰면서 돌리는 쪽",
    negative: "모아 두는 쪽",
    daily: {
      same: "돈을 모으고 쓰는 기준이 비슷해요. 카드 명세서를 같이 봐도 얼굴 붉힐 일이 적어요.",
      lean: "한 사람은 모을 땐 모으고 쓸 땐 쓰는 편이에요. 큰돈이 걸리면 이 사람이 어느 쪽으로 기우느냐에 따라 결정이 갈려요.",
      opposite: "한 사람은 통장 잔고가 늘어야 마음이 놓이고 한 사람은 돈이 돌아야 기회가 생긴다고 봐요. 한쪽은 상대가 불안하고 한쪽은 상대가 답답해요.",
    },
    words: {
      same: "1년에 한 번은 둘의 통장을 같이 열어 보세요. 같은 쪽끼리는 같이 새는 걸 못 봐요.",
      lean: "큰돈 앞에서는 둘 다 이유를 한마디씩 말하고 정하세요. 누가 먼저 우기느냐로 정해지면 나중에 서운함이 남아요.",
      opposite: "모으는 쪽이 안심할 만큼만 먼저 떼어 두고 나머지는 쓰는 쪽이 자유롭게 쓰게 해 보세요. 비율만 정해도 싸울 일이 확 줄어요.",
    },
  },
  M6: {
    source: "D2",
    positive: "넓혀 가는 쪽",
    negative: "깊이 파는 쪽",
    daily: {
      same: "일을 키워 가는 방향이 같아요. 서로 하는 일을 길게 설명하지 않아도 알아들어요.",
      lean: "한 사람은 넓히기도 하고 파고들기도 해요. 상대가 어느 쪽으로 가든 크게 이상하게 보지 않아요.",
      opposite: "한 사람은 새 모임과 새 일을 계속 늘리고 한 사람은 하던 일 하나를 끝까지 파요. 서로의 방식이 산만하거나 답답해 보일 때가 있어요.",
    },
    words: {
      same: "같은 쪽으로 달리는 만큼 둘이 같이 지치기 쉬워요. 바쁜 달에는 서로 기대하는 걸 미리 줄여 두세요.",
      lean: "둘 중 하나가 새 일을 시작하면 한 달쯤은 말없이 지켜봐 주세요. 금방 그만둘지 오래 갈지는 그때쯤 보여요.",
      opposite: "상대가 하는 일에 점수를 매기지 마세요. 산만해 보여도 답답해 보여도 그 사람한테는 맞는 방식이에요.",
    },
  },
};

/** 한 사람만 가운데에 있을 때 칩에 쓰는 말. */
const MIDDLE = "반반";

// "판정", "축"은 내부 용어라 겉에 쓰지 않는다. 궁합 카드와 같은 말을 쓴다.
const KIND_LABEL: Record<string, string> = {
  convergent: "같을수록 좋은 것",
  complementary: "다를수록 좋은 것",
  contextual: "정답이 없는 것",
};

type Side = "positive" | "negative" | "middle";

/** 한 사람이 한 축에서 어느 쪽에 서 있는지 본다. */
function sideOf(axisId: AxisId, c: CrossReading): Side {
  const v = c.byAxis[axisId]?.average ?? 0;
  return v > 0.3 ? "positive" : v < -0.3 ? "negative" : "middle";
}

function relationOf(a: Side, b: Side): Relation {
  if (a === b) return "same";
  if (a === "middle" || b === "middle") return "lean";
  return "opposite";
}

/** 두 사람의 대운이 어떻게 맞물리는지. */
function timingNote(
  ra: AllReadings,
  rb: AllReadings,
  nameA: string,
  nameB: string,
): string | null {
  const la = ra.saju.raw.currentLuck;
  const lb = rb.saju.raw.currentLuck;
  if (!la || !lb) return null;

  const outward = new Set(["식신", "상관", "편재", "겁재", "비견"]);
  const aOut = outward.has(la.tenGod);
  const bOut = outward.has(lb.tenGod);

  if (aOut && bOut) {
    return "두 사람 다 밖으로 일을 벌이는 시기예요. 같이 뭔가 시작하기 좋은데 둘 다 바빠서 얼굴 볼 날이 줄어요. 만나는 요일을 먼저 정해 두세요.";
  }
  if (!aOut && !bOut) {
    return "두 사람 다 조용히 다지는 시기예요. 크게 벌이는 일 없이 같이 있는 시간이 늘어서 사이가 깊어지기 좋아요.";
  }

  // 닉네임이 없어 기본 이름을 쓴 사람에게는 "님"을 붙이지 않는다.
  const moving = honor(aOut ? nameA : nameB);
  const settling = honor(aOut ? nameB : nameA);
  return `${withJosa(moving, "은")} 밖으로 일을 벌이는 시기이고 ${withJosa(settling, "은")} 안으로 다지는 시기예요. 한 사람은 약속이 늘고 한 사람은 집에 일찍 들어가고 싶어져요. ${withJosa(settling, "이")} 식은 게 아니라 지금 그런 시기라는 걸 알고 있으면 덜 서운해요.`;
}

/** 두 사람에게 함께 맞는 색과 방향. */
function sharedItems(
  ra: AllReadings,
  rb: AllReadings,
): MatchReport["shared"] {
  const da = ra.thai.raw.day;
  const db = rb.thai.raw.day;

  // 한쪽이 피해야 할 색이 다른 쪽의 행운 색이면 그건 함께 쓸 수 없다.
  const conflict = da.avoidColor === db.color || db.avoidColor === da.color;

  // 조사는 앞말 받침을 보고 고른다. "보라과", "보라을"이 나오지 않게 한다.
  return {
    color:
      conflict || da.color === db.color
        ? da.color
        : `${withJosa(da.color, "과")} ${db.color}`,
    direction:
      da.direction === db.direction
        ? da.direction
        : `${withJosa(da.direction, "과")} ${db.direction}`,
    note: conflict
      ? `한 사람의 행운 색이 다른 사람에게는 피할 색이에요. 둘이 같이 나가는 날에는 ${withJosa(da.color, "을")} 기준으로 맞추세요.`
      : "두 사람 색을 같이 써도 괜찮아요. 중요한 날 각자 자기 색을 하나씩 걸치면 돼요.",
  };
}

export function buildMatchReport(
  narratives: MatchNarrative[],
  crossA: CrossReading,
  crossB: CrossReading,
  readingsA: AllReadings,
  readingsB: AllReadings,
  nameA: string,
  nameB: string,
): MatchReport {
  const axes: MatchAxisDetail[] = narratives.map((n) => {
    const scene = MATCH_SCENES[n.item.def.id];
    // 상세 문장이 없는 축이면 첫 번째 근거 축과 축 정의의 이름으로 채운다.
    const source = scene?.source ?? n.item.def.sources[0]!;
    const axis = AXIS_BY_ID[source];
    const sa = sideOf(source, crossA);
    const sb = sideOf(source, crossB);
    const chip = (s: Side) =>
      s === "middle" ? MIDDLE : (scene ?? axis)[s];
    const relation = relationOf(sa, sb);

    return {
      // 무료 궁합 카드와 같은 생활어 제목을 쓴다.
      label: n.title,
      kind: KIND_LABEL[n.item.def.kind] ?? "",
      stance: [
        { name: nameA, side: chip(sa) },
        { name: nameB, side: chip(sb) },
      ],
      daily: scene?.daily[relation] ?? COPY_BOOK[source].about,
      words: scene?.words[relation] ?? n.advice,
      tier: matchTier(n.item),
    };
  });

  return {
    axes,
    timing: timingNote(readingsA, readingsB, nameA, nameB),
    shared: sharedItems(readingsA, readingsB),
  };
}
