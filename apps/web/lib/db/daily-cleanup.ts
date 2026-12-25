/**
 * 매일 한 번 도는 정리다. worker.ts 의 예약 작업이 부른다.
 *
 * 결과·구매 기록 정리와 뽑기 기록 정리를 따로 돌린다. 하나가 실패해도 다른 하나는 끝까지 돈다.
 * 실패가 있으면 둘 다 돌린 뒤에 던져 예약 작업이 실패로 남게 한다.
 * worker.ts 가 부르므로 `@/` 별칭 없이 상대 경로로만 가져온다.
 */

import { omikujiRetentionCutoff, purgeD1DrawsIssuedBefore } from "../../server/omikuji/purge-issued";

import { d1Store, type D1Database } from "./d1";
import { purgeExpired } from "./retention";

export async function runDailyCleanup(db: D1Database, now: Date = new Date()): Promise<void> {
  const jobs = [
    async () => {
      const removed = await purgeExpired(d1Store(db), now);
      console.log(`보관 기간 정리: 결과 ${removed.readings}건, 구매 기록 ${removed.purchases}건`);
    },
    async () => {
      console.log(`보관 기간 정리: 뽑기 기록 ${await purgeD1DrawsIssuedBefore(db, omikujiRetentionCutoff(now))}건`);
    },
  ];
  const failures: unknown[] = [];
  for (const job of jobs) {
    try {
      await job();
    } catch (error) {
      console.error("보관 기간 정리에 실패했다", error);
      failures.push(error);
    }
  }
  if (failures.length > 0) throw new AggregateError(failures, `보관 기간 정리 ${failures.length}건이 실패했다`);
}
