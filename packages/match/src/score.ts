/**
 * 궁합 점수와 세 단계다. 저장된 궁합 화면, 리포트, `/match` 첫 쪽이 함께 쓴다.
 * 문장이 없는 계산이라 서술 레이어가 아니라 여기에 둔다. 서술 레이어를 부르면 모든 언어의 글이 브라우저까지 딸려 온다.
 */
import type { MatchVerdict } from "./index";

export type MatchTier = "high" | "mid" | "low";

/**
 * 평균 점수를 100점 만점으로 옮긴다.
 *
 * 원점수는 -2에서 2 사이인데 그대로 환산하면 대부분 50점 근처에 몰려
 * 변별이 안 된다. 실제 분포가 0 위쪽에 쏠려 있어 중심을 올려 잡는다.
 */
export function toScore(average: number): number {
  return Math.max(12, Math.min(96, Math.round(55 + average * 18)));
}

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
