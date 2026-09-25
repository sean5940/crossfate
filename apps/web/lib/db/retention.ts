/**
 * 보관 기간.
 *
 * 결과는 만든 날부터 3년 두고 지운다. 개인정보처리방침에 적은 기간이다.
 * 구매 기록은 전자상거래법 시행령 제6조가 정한 5년을 두고 지운다. 구매 기록에는
 * 생년월일이 들어가지 않는다.
 *
 * Worker 진입점(worker.ts)의 예약 작업이 매일 한 번 부른다. 그래서 `@/` 별칭
 * 없이 상대 경로로만 가져온다.
 */

import type { Store } from "./types";

export const READING_RETENTION_YEARS = 3;
export const PURCHASE_RETENTION_YEARS = 5;

/** `now` 에서 `years` 해 앞선 시각. 그보다 앞선 기록이 지울 대상이다. */
export function retentionCutoff(now: Date, years: number): string {
  const d = new Date(now);
  d.setUTCFullYear(d.getUTCFullYear() - years);
  return d.toISOString();
}

export function purgeExpired(store: Store, now: Date = new Date()) {
  return store.purgeExpired(
    retentionCutoff(now, READING_RETENTION_YEARS),
    retentionCutoff(now, PURCHASE_RETENTION_YEARS),
  );
}
