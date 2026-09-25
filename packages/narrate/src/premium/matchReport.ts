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

/** 축이 갈릴 때 일상에서 어떻게 드러나는지. */
const DAILY: Partial<Record<AxisId, string>> = {
  A1: "한 사람이 사람을 만나 기운을 채우는 동안 다른 한 사람은 그 자리에서 기운을 씁니다. 약속이 끝난 뒤 온도 차가 가장 크게 드러나요.",
  A2: "결정이 필요한 자리에서 한 사람은 이미 움직였고 다른 한 사람은 아직 보고 있습니다. 여행 계획이나 큰 지출에서 자주 부딪힙니다.",
  A3: "주말을 어떻게 쓸지에서 매주 갈립니다. 한 사람은 나가고 싶고 한 사람은 머물고 싶어요.",
  A4: "한 사람은 그 자리에서 말하고 다른 한 사람은 정리한 뒤에 말합니다. 말하지 않은 쪽이 참았다는 것을 상대는 대체로 모릅니다.",
  B1: "돈이 들어오는 모양이 달라 씀씀이의 기준도 다릅니다. 한 사람에게는 당연한 지출이 다른 사람에게는 불안입니다.",
  B2: "모으는 쪽과 쓰는 쪽이 갈립니다. 큰 지출 앞에서 매번 같은 대화를 반복하게 돼요.",
  B3: "투자나 이직처럼 위험이 걸린 판단에서 정반대로 갑니다. 한쪽이 밀면 다른 쪽이 버티는 형태가 굳습니다.",
  C1: "관계의 속도가 다릅니다. 한 사람이 이미 많은 것을 내준 뒤에 다른 한 사람이 마음을 열기 시작해요.",
  C2: "다툼이 났을 때 한 사람은 지금 풀자고 하고 다른 한 사람은 시간을 달라고 합니다. 이 어긋남이 다툼 자체보다 오래 갑니다.",
  C3: "관계에 들이는 온도가 다릅니다. 한쪽이 식었다고 느낄 때 다른 쪽은 자리를 잡았다고 느껴요.",
  C4: "연락의 빈도에서 매번 갈립니다. 한 사람에게는 애정의 크기이고 다른 사람에게는 부담입니다.",
  D1: "일을 대하는 방식이 달라 서로의 선택을 이해하기 어렵습니다. 안정과 도전 중 무엇이 옳은지를 두고 반복해 부딪혀요.",
  D2: "한 사람은 넓히려 하고 한 사람은 파고들려 합니다. 상대의 선택이 낭비로 보일 때가 있습니다.",
  D3: "인정받는 방식이 달라 서로의 노력을 알아보지 못합니다. 티 내지 않는 쪽이 저평가됩니다.",
  D4: "압박을 견디는 힘이 달라 바쁜 시기에 온도가 갈립니다. 한 사람이 몰아칠 때 다른 사람은 지칩니다.",
};

/** 그 자리에서 할 말. */
const WORDS: Partial<Record<AxisId, string>> = {
  A1: "\"오늘은 기운이 없어서 쉬고 싶어\"를 거절로 듣지 않기로 서로 정해두세요.",
  A2: "\"결정하기 전에 하루만 보자\"를 규칙으로 만들면 한쪽이 끌려가는 느낌이 줄어듭니다.",
  A3: "\"이번 주는 네 방식대로, 다음 주는 내 방식대로\"처럼 번갈아 정하는 편이 편합니다.",
  A4: "\"지금 말하기 어려우면 언제 말할지만 정해줘\"가 회피와 추궁 사이를 메웁니다.",
  B1: "\"이 돈은 어디서 온 거야\"를 따지기보다 각자 쓸 몫을 먼저 나눠두세요.",
  B2: "금액 기준을 정해두고 그 이상만 함께 결정하면 매번 다투지 않습니다.",
  B3: "\"잃어도 되는 만큼\"의 선을 서로 숫자로 말해두세요. 느낌으로는 합의가 안 됩니다.",
  C1: "\"나는 아직 거기까지 안 왔어\"를 솔직히 말하는 편이 서로에게 낫습니다.",
  C2: "다투는 자리에서 결론을 내려 하지 마세요. 시간을 정해놓고 다시 얘기하는 규칙이 필요합니다.",
  C3: "\"식은 게 아니라 자리를 잡은 거야\"를 말로 확인해 주세요. 상대는 모릅니다.",
  C4: "연락의 횟수를 애정의 크기로 읽지 않기로 서로 확인해 두세요.",
  D1: "상대의 선택을 평가하지 말고 무엇을 걱정하는지만 물어보세요.",
  D2: "\"네 방식이 틀린 게 아니라 나랑 다른 거야\"를 먼저 말하는 편이 낫습니다.",
  D3: "상대가 티 내지 않는 노력을 대신 알아주고 말해주세요.",
  D4: "바쁜 시기에는 서로에게 기대하는 정도를 낮춰 잡기로 미리 정해두세요.",
};

// "판정", "축"은 내부 용어라 겉에 쓰지 않는다. 궁합 카드와 같은 말을 쓴다.
const KIND_LABEL: Record<string, string> = {
  convergent: "같을수록 좋은 것",
  complementary: "다를수록 좋은 것",
  contextual: "정답이 없는 것",
};

/** 두 사람이 한 축에서 각각 어느 쪽에 서 있는지 본다. */
function stanceOf(
  axisId: AxisId,
  a: CrossReading,
  b: CrossReading,
  nameA: string,
  nameB: string,
): Array<{ name: string; side: string }> {
  const axis = AXIS_BY_ID[axisId];
  const avg = (c: CrossReading) => c.byAxis[axisId]?.average ?? 0;

  const side = (v: number) =>
    v > 0.3 ? axis.positive : v < -0.3 ? axis.negative : "가운데";

  return [
    { name: nameA, side: side(avg(a)) },
    { name: nameB, side: side(avg(b)) },
  ];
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
    return `두 사람 모두 밖으로 벌리는 구간을 지나고 있습니다. 같이 무언가를 시작하기 좋은 시기예요. 다만 둘 다 바빠서 서로를 챙길 틈이 줄어드니, 만나는 날을 미리 정해두는 편이 낫습니다.`;
  }
  if (!aOut && !bOut) {
    return `두 사람 모두 안으로 다지는 구간입니다. 크게 벌이기보다 자리를 굳히는 시기라 관계도 조용히 깊어집니다. 이 구간에 쌓아둔 것이 다음 구간에 값이 됩니다.`;
  }

  // 닉네임이 없어 기본 이름을 쓴 사람에게는 "님"을 붙이지 않는다.
  const moving = honor(aOut ? nameA : nameB);
  const settling = honor(aOut ? nameB : nameA);
  return `${withJosa(moving, "은")} 밖으로 벌리는 구간이고 ${withJosa(settling, "은")} 안으로 다지는 구간입니다. 서로의 속도가 달라 답답함을 느끼기 쉬운 시기예요. ${withJosa(settling, "이")} 미지근한 것이 아니라 지금이 그런 구간이라는 것을 알고 있으면 오해가 줄어듭니다.`;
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
      ? `한 사람의 행운 색이 다른 사람이 피할 색과 겹칩니다. 함께 쓰는 자리에서는 ${withJosa(da.color, "을")} 기준으로 잡으세요.`
      : `두 색을 같이 써도 부딪히지 않습니다. 중요한 날에 각자의 색을 하나씩 걸치면 좋습니다.`,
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
    // 궁합 축은 개인 소축에서 파생하므로 첫 번째 근거 축을 대표로 쓴다.
    const source = n.item.def.sources[0]!;
    return {
      // 무료 궁합 카드와 같은 생활어 제목을 쓴다.
      label: n.title,
      kind: KIND_LABEL[n.item.def.kind] ?? "",
      stance: stanceOf(source, crossA, crossB, nameA, nameB),
      daily: DAILY[source] ?? COPY_BOOK[source].about,
      words: WORDS[source] ?? n.advice,
      tier: matchTier(n.item),
    };
  });

  return {
    axes,
    timing: timingNote(readingsA, readingsB, nameA, nameB),
    shared: sharedItems(readingsA, readingsB),
  };
}
