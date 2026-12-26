/**
 * 궁합 점수와 다섯 등급과 세 단계다. 저장된 궁합 화면, 리포트, `/match` 첫 쪽이 함께 쓴다.
 * 문장이 없는 계산이라 서술 레이어가 아니라 여기에 둔다. 서술 레이어를 부르면 모든 언어의 글이 브라우저까지 딸려 온다.
 */
import type { MatchVerdict } from "./index";

export type MatchTier = "high" | "mid" | "low";
export type MatchGrade = "best" | "good" | "fair" | "work" | "careful";

/**
 * 다섯 갈래의 `fit` 평균을 점수로 옮긴다. 보통인 두 사람이 70점이고 평균이 0.1 오르면 6점이 오른다.
 * 40점 아래와 99점 위는 없다. 지어낸 4만 짝 가운데 40점에 닿는 짝은 100에 하나쯤이다.
 */
export function toScore(overall: number): number {
  return Math.max(40, Math.min(99, Math.round(70 + overall * 60)));
}

/** 등급은 화면에 보이는 점수에서 정한다. 같은 점수에 다른 이름이 붙지 않는다. */
export function matchGrade(score: number): MatchGrade {
  if (score >= 85) return "best";
  if (score >= 72) return "good";
  if (score >= 60) return "fair";
  if (score >= 50) return "work";
  return "careful";
}

/** `fit` 이 이만큼 0 에서 떨어져야 잘 맞는다거나 부딪힌다고 말한다. 눈금 11/48 과 12/48 사이라 반올림에 흔들리지 않는다. */
const TIER_FROM = 0.235;
/** 한 사람이 가운데일 때 두 사람이 다르다고 말할 수 있는 거리다. */
const APART_FROM = 0.75;

/** 두 사람이 서로 다른 쪽에 섰다고 글로 말해도 되는지. */
function standApart({ sides: [a, b], gap }: MatchVerdict): boolean {
  if (a === b) return false;
  return (a !== "middle" && b !== "middle") || gap >= APART_FROM;
}

/**
 * 이 조합을 어느 단계로 볼지 정한다. 카드 글과 묶음과 친구 궁합판이 함께 쓴다.
 *
 * `fit` 이 넘어도 글이 말하는 장면이 두 사람에게 맞지 않으면 가운데로 둔다.
 * 「한 사람은 나가고 싶고 한 사람은 쉬고 싶어요」 는 두 사람이 다른 쪽일 때만 참이다.
 */
export function matchTier(item: MatchVerdict): MatchTier {
  // 맥락형은 좋고 나쁨을 말하지 않으므로 가운데로 둔다.
  if (!item.scored || Math.abs(item.fit) < TIER_FROM) return "mid";
  const apart = standApart(item);
  const good = item.fit > 0;
  if (item.def.kind === "complementary") {
    if (good) return apart ? "high" : "mid";
    // 둘 다 가운데면 「둘 다 나서거나 둘 다 지켜본다」 가 거짓이다.
    return item.sides[0] === item.sides[1] && item.sides[0] !== "middle" ? "low" : "mid";
  }
  return good === apart ? "mid" : good ? "high" : "low";
}
