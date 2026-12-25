/**
 * 보관 기간이 지난 뽑기 기록을 D1 에서 지운다. 새 뽑기를 발급한 뒤(`handle-draw.ts`)와 매일 도는 예약 작업이 함께 쓴다.
 * 예약 작업은 worker.ts 가 부르므로 `@/` 별칭으로 값을 가져오지 않는다.
 */

import type { D1Database } from "@/lib/db/d1";

export const RETENTION_DAYS = 130;

const MS_PER_DAY = 86_400_000;

/** 이 시각보다 먼저 발급한 기록이 지울 대상이다. */
export function omikujiRetentionCutoff(now: Date): Date {
  return new Date(now.getTime() - RETENTION_DAYS * MS_PER_DAY);
}

/** 지운 뽑기와 쪽지의 수를 낸다. 공유 행은 세지 않는다. */
export async function purgeD1DrawsIssuedBefore(db: D1Database, cutoff: Date): Promise<number> {
  // issued_at 은 늘 toISOString() 의 같은 길이 UTC 글이라 글자 비교가 시각 비교와 같다.
  // 함수로 감싸지 않아야 omikuji_draws_issued_idx 를 타 발급마다 표 전체를 훑지 않는다.
  // 공유 행을 먼저 지워야 지울 뽑기를 찾을 수 있다. 한 batch 라 둘 중 하나만 지워지지 않는다.
  // 쪽지 표의 issued_at 도 같은 꼴의 ISO 글이다(handle-draw 가 toISOString() 으로 넣는다).
  const cutoffText = cutoff.toISOString();
  const [, , draws, slips] = await db.batch([
    db
      .prepare("delete from omikuji_draw_shares where draw_id in (select draw_id from omikuji_draws where issued_at < ?)")
      .bind(cutoffText),
    db
      .prepare("delete from omikuji_draw_shares where draw_id in (select draw_id from omikuji_slips where issued_at < ?)")
      .bind(cutoffText),
    db.prepare("delete from omikuji_draws where issued_at < ?").bind(cutoffText),
    db.prepare("delete from omikuji_slips where issued_at < ?").bind(cutoffText),
  ]);
  return (draws?.meta.changes ?? 0) + (slips?.meta.changes ?? 0);
}
