/**
 * 운영 집계가 함께 쓰는 기간 해석과 비율 계산이다 (ADR-0018 6절).
 *
 * 기간은 시작 포함·끝 제외 반열린 구간이다. 시각은 오프셋이 든 ISO 8601 만 받는다.
 * 운영자가 Node 로 직접 읽는 파일이라 상대 import 에 `.ts` 확장자를 붙이고 `@/` 별칭을 쓰지 않는다.
 */

import { parseIsoWithOffset } from "../time.ts";

export interface Period {
  from: Date;
  to: Date;
}

/** 시작이 끝보다 앞서야 한다. 같거나 거꾸로면 던진다. 오프셋 없는 시각은 `parseIsoWithOffset` 이 던진다. */
export function parsePeriod(fromRaw: string, toRaw: string): Period {
  const from = parseIsoWithOffset(fromRaw);
  const to = parseIsoWithOffset(toRaw);
  if (from.getTime() >= to.getTime()) throw new Error("기간의 끝은 시작보다 늦어야 한다");
  return { from, to };
}

/** 시작 시각은 기간 안이고 끝 시각은 기간 밖이다. */
export function inPeriod(at: Date, period: Period): boolean {
  return at.getTime() >= period.from.getTime() && at.getTime() < period.to.getTime();
}

/** 소수 둘째 자리까지 반올림한 백분율이다. 분모가 0 이면 null 이다. */
export function ratePercent(numerator: number, denominator: number): number | null {
  return denominator === 0 ? null : Math.round(numerator / denominator * 10000) / 100;
}
