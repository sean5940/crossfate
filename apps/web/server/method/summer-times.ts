/** 한국이 서머타임을 쓴 기간이다. 엔진이 읽는 시계 이력에서 뽑는다. */
import { KOREA_CLOCK_HISTORY } from "@crossfate/engines";

export interface SummerTime {
  /** `YYYY-MM-DD`. 시계를 앞으로 돌린 날과 되돌린 날이다. */
  from: string;
  to: string;
}

export const SUMMER_TIMES: readonly SummerTime[] = KOREA_CLOCK_HISTORY.flatMap((row, index) => {
  const next = KOREA_CLOCK_HISTORY[index + 1];
  return row.dst && next !== undefined ? [{ from: row.startsAtWall.slice(0, 10), to: next.startsAtWall.slice(0, 10) }] : [];
});
