/**
 * 광고로 열기 저장소의 모양이다 (ADR-0037 2.3·6절).
 *
 * `getAdUnlockStore` 는 `getDrawStore`(`apps/web/server/omikuji/draw-store.ts`)와 같은 기준으로 D1·파일 구현을 고르고
 * 한 번 만든 저장소를 재사용한다. 메모리 구현(`memory-store.ts`)은 시험이 직접 만든다.
 * 이 파일과 `memory-store.ts`·`d1-store.ts`·`file-store.ts` 가 서로 import 하므로 상수는 함수 본문 안에서만 읽는다.
 */

import { d1Binding } from "@/lib/db";
import { DATA_DIR } from "@/lib/db/file";
import type { DateKey } from "@/server/fortune-calendar/kst-period";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { createD1AdUnlockStore } from "./d1-store";
import { createFileAdUnlockStore } from "./file-store";

export const AD_REQUEST_GRANT_WINDOW_MINUTES = 60;
export const AD_REQUEST_RETENTION_HOURS = 24;
export const AD_REWARD_COUNT_RETENTION_DAYS = 240;

/** `ad_reward_counts` 표의 칸 전부다. 결과 ID·토큰 칸이 없다. */
export const AD_REWARD_COUNT_COLUMNS = ["kst_day", "product", "locale", "reward_count"] as const;

/** `ad_unit_mismatch_counts` 표의 칸 전부다(ADR-0062 6절). 표를 만드는 이관은 TASK-1 몫이다. */
export const AD_UNIT_MISMATCH_COUNT_COLUMNS = ["kst_day", "mismatch_count"] as const;

export type AdLocale = "ko" | "en";

export interface AdUnlockRequestRow {
  requestId: string;
  token: string;
  product: PremiumProduct;
  subjectId: string;
  locale: AdLocale;
  createdAt: Date;
  grantedAt: Date | null;
  transactionId: string | null;
}

export interface AdUnlockRecord {
  token: string;
  product: PremiumProduct;
  subjectId: string;
  unlockedAt: Date;
  expiresAt: Date;
}

export interface RewardCountRow {
  kstDay: DateKey;
  product: PremiumProduct;
  locale: AdLocale;
  count: number;
}

export type AdRequestStatus = "pending" | "granted" | "expired" | "not_found";

export type GrantResult = "granted" | "duplicate" | "expired_request" | "unknown_request";

export interface AdUnlockStore {
  createRequest(input: {
    requestId: string;
    token: string;
    product: PremiumProduct;
    subjectId: string;
    locale: AdLocale;
    createdAt: Date;
  }): Promise<void>;
  /** 토큰이 다르면 not_found. 창(60분)이 지난 미확정은 expired. */
  requestStatus(requestId: string, token: string, now: Date): Promise<AdRequestStatus>;
  /** 확정 한 번과 다시 읽기. 실패하면 던진다. */
  grant(input: { requestId: string; transactionId: string; grantId: string; now: Date }): Promise<GrantResult>;
  /** `expiresAt > now` 인 기록만 낸다. */
  findActiveUnlock(token: string, product: PremiumProduct, subjectId: string, now: Date): Promise<AdUnlockRecord | null>;
  purgeRequestsCreatedBefore(cutoff: Date): Promise<number>;
  purgeUnlocksExpiredBefore(cutoff: Date): Promise<number>;
  purgeCountsBefore(kstDay: DateKey): Promise<number>;
  /** 시험·운영 확인용 */
  listRequestRows(): Promise<AdUnlockRequestRow[]>;
  listUnlockRows(): Promise<AdUnlockRecord[]>;
  listRewardCounts(): Promise<RewardCountRow[]>;
  /**
   * SSV `ad_unit` 이 기대값과 다른 콜백을 그 KST 날짜에 한 건 센다(ADR-0062 6절).
   * 지금 세 구현은 스텁이라 세지 않고 읽기는 0 이다. 표와 세기는 TASK-1 몫이다.
   */
  countAdUnitMismatch(kstDay: string): Promise<void>;
  readAdUnitMismatchCount(kstDay: string): Promise<number>;
}

let cached: AdUnlockStore | null = null;

/** D1 바인딩이 있으면 D1, 없으면(로컬 `next dev`) 파일에 둔다. 뽑기 저장소와 같은 기준이다. */
export function getAdUnlockStore(): AdUnlockStore {
  if (cached) return cached;
  const db = d1Binding();
  cached = db ? createD1AdUnlockStore(db) : createFileAdUnlockStore(DATA_DIR);
  return cached;
}
