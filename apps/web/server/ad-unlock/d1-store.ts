/**
 * D1 광고로 열기 저장소다 (ADR-0037 2.3·6절). 이 모듈의 SQL 은 여기에만 둔다.
 *
 * `grant` 는 `db.batch` 한 번과 다시 읽기 한 번이다. 첫 문장이 요청 행에 이번 `grant_id` 를 쓴 경우에만
 * 뒤 두 문장(열기 기록·건수)이 그 행을 골라 쓰므로, 틀린 요청·이미 확정·창이 지난 요청·같은 `transaction_id`
 * 재사용은 열기 기록도 건수도 늘리지 못한다. 다시 읽기가 어느 경우인지 구분한다. `meta.changes` 에는 기대지 않는다.
 * 자리표시는 익명 `?` 다. Node 판에 따라 `node:sqlite` 가 `?1` 꼴을 묶지 못한 이력이 있다(2026-11-04 CI 실패).
 * 날짜 칸은 모두 `toISOString()` 의 같은 길이 UTC 글이라 글자 비교가 시각 비교와 같다.
 * 이 파일과 `store.ts` 가 서로 import 하므로 상수는 함수 본문 안에서만 읽는다.
 */

import type { D1Database } from "@/lib/db/d1";
import { kstDateKey, type DateKey } from "@/server/fortune-calendar/kst-period";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { unlockExpiresAt } from "./slot";
import {
  AD_REQUEST_GRANT_WINDOW_MINUTES,
  type AdLocale,
  type AdUnlockRecord,
  type AdUnlockRequestRow,
  type AdUnlockStore,
  type RewardCountRow,
} from "./store";

interface RequestRow {
  request_id: string;
  browser_token: string;
  product: PremiumProduct;
  subject_id: string;
  locale: AdLocale;
  created_at: string;
  granted_at: string | null;
  transaction_id: string | null;
}

interface UnlockRow {
  browser_token: string;
  product: PremiumProduct;
  subject_id: string;
  unlocked_at: string;
  expires_at: string;
}

interface CountRow {
  kst_day: DateKey;
  product: PremiumProduct;
  locale: AdLocale;
  reward_count: number;
}

const MS_PER_MINUTE = 60_000;

const REQUEST_COLUMNS =
  "request_id, browser_token, product, subject_id, locale, created_at, granted_at, transaction_id";
const UNLOCK_COLUMNS = "browser_token, product, subject_id, unlocked_at, expires_at";

const toRequest = (row: RequestRow): AdUnlockRequestRow => ({
  requestId: row.request_id,
  token: row.browser_token,
  product: row.product,
  subjectId: row.subject_id,
  locale: row.locale,
  createdAt: new Date(row.created_at),
  grantedAt: row.granted_at === null ? null : new Date(row.granted_at),
  transactionId: row.transaction_id,
});

const toUnlock = (row: UnlockRow): AdUnlockRecord => ({
  token: row.browser_token,
  product: row.product,
  subjectId: row.subject_id,
  unlockedAt: new Date(row.unlocked_at),
  expiresAt: new Date(row.expires_at),
});

const toCount = (row: CountRow): RewardCountRow => ({
  kstDay: row.kst_day,
  product: row.product,
  locale: row.locale,
  count: row.reward_count,
});

const windowStart = (now: Date): Date =>
  new Date(now.getTime() - AD_REQUEST_GRANT_WINDOW_MINUTES * MS_PER_MINUTE);

export function createD1AdUnlockStore(db: D1Database): AdUnlockStore {
  return {
    async createRequest(input) {
      await db
        .prepare(
          `insert into ad_unlock_requests (request_id, browser_token, product, subject_id, locale, created_at)
           values (?, ?, ?, ?, ?, ?)`,
        )
        .bind(input.requestId, input.token, input.product, input.subjectId, input.locale, input.createdAt.toISOString())
        .run();
    },

    async requestStatus(requestId, token, now) {
      const row = await db
        .prepare("select browser_token, granted_at, created_at from ad_unlock_requests where request_id = ?")
        .bind(requestId)
        .first<Pick<RequestRow, "browser_token" | "granted_at" | "created_at">>();
      if (row === null || row.browser_token !== token) return "not_found";
      if (row.granted_at !== null) return "granted";
      return new Date(row.created_at).getTime() < windowStart(now).getTime() ? "expired" : "pending";
    },

    async grant({ requestId, transactionId, grantId, now }) {
      const nowIso = now.toISOString();
      await db.batch([
        db
          .prepare(
            `update or ignore ad_unlock_requests
             set granted_at = ?, grant_id = ?, transaction_id = ?
             where request_id = ? and granted_at is null and julianday(created_at) >= julianday(?)`,
          )
          .bind(nowIso, grantId, transactionId, requestId, windowStart(now).toISOString()),
        db
          .prepare(
            `insert into ad_unlocks (browser_token, product, subject_id, unlocked_at, expires_at)
             select browser_token, product, subject_id, ?, ? from ad_unlock_requests where grant_id = ?
             on conflict (browser_token, product, subject_id)
             do update set unlocked_at = excluded.unlocked_at, expires_at = excluded.expires_at`,
          )
          .bind(nowIso, unlockExpiresAt(now).toISOString(), grantId),
        db
          .prepare(
            `insert into ad_reward_counts (kst_day, product, locale, reward_count)
             select ?, product, locale, 1 from ad_unlock_requests where grant_id = ?
             on conflict (kst_day, product, locale)
             do update set reward_count = reward_count + 1`,
          )
          .bind(kstDateKey(now), grantId),
      ]);
      const row = await db
        .prepare("select granted_at, grant_id, created_at from ad_unlock_requests where request_id = ?")
        .bind(requestId)
        .first<{ granted_at: string | null; grant_id: string | null; created_at: string }>();
      if (row === null) return "unknown_request";
      if (row.grant_id === grantId) return "granted";
      if (row.granted_at !== null) return "duplicate";
      if (new Date(row.created_at).getTime() < windowStart(now).getTime()) return "expired_request";
      return "duplicate";
    },

    async findActiveUnlock(token, product, subjectId, now) {
      const row = await db
        .prepare(
          `select ${UNLOCK_COLUMNS} from ad_unlocks
           where browser_token = ? and product = ? and subject_id = ? and expires_at > ?`,
        )
        .bind(token, product, subjectId, now.toISOString())
        .first<UnlockRow>();
      return row === null ? null : toUnlock(row);
    },

    async purgeRequestsCreatedBefore(cutoff) {
      const res = await db
        .prepare("delete from ad_unlock_requests where created_at < ?")
        .bind(cutoff.toISOString())
        .run();
      return res.meta.changes;
    },

    async purgeUnlocksExpiredBefore(cutoff) {
      const res = await db.prepare("delete from ad_unlocks where expires_at < ?").bind(cutoff.toISOString()).run();
      return res.meta.changes;
    },

    async purgeCountsBefore(kstDay) {
      const res = await db.prepare("delete from ad_reward_counts where kst_day < ?").bind(kstDay).run();
      return res.meta.changes;
    },

    async listRequestRows() {
      const res = await db
        .prepare(`select ${REQUEST_COLUMNS} from ad_unlock_requests order by rowid`)
        .run<RequestRow>();
      return res.results.map(toRequest);
    },

    async listUnlockRows() {
      const res = await db.prepare(`select ${UNLOCK_COLUMNS} from ad_unlocks order by rowid`).run<UnlockRow>();
      return res.results.map(toUnlock);
    },

    async listRewardCounts() {
      const res = await db
        .prepare("select kst_day, product, locale, reward_count from ad_reward_counts order by kst_day, product, locale")
        .run<CountRow>();
      return res.results.map(toCount);
    },

    // 대조 건수 표(`ad_unit_mismatch_counts`)는 아직 없다. 이관과 세기는 TASK-1 이 채운다.
    async countAdUnitMismatch() {},

    async readAdUnitMismatchCount() {
      return 0;
    },
  };
}
