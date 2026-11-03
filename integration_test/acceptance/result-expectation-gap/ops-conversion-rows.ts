/**
 * TC-result-expectation-gap-020·022 가 쓰는 전환 대조 픽스처 도우미다.
 *
 * 개인 결과 c00~c11 은 `readings` 표에 SQL 로 직접 넣는다(`saveReading` 은 지금 시각만 쓴다).
 * 구매는 기존 `d1Store(db).recordPurchase` 와 `markPurchaseRefunded` 로 만든다.
 * 기간 S·E 는 TC-019 와 같고 `shiftDays` 만큼 앞으로 옮기면 TC-022 의 S′·E′ 가 된다.
 */

import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

// 루트에서는 워크스페이스 패키지 이름이 풀리지 않아 소스 파일 경로로 부른다.
import { products } from "../../../packages/narrate/src/products";

import type { D1Database } from "@/lib/db/d1";
import { d1Store } from "@/lib/db/d1";

export const PERIOD_FROM = "2026-11-02T00:00:00+09:00";
export const PERIOD_TO = "2026-11-09T00:00:00+09:00";
export const PERIOD_FROM_BEFORE = "2026-10-12T00:00:00+09:00";
export const PERIOD_TO_BEFORE = "2026-10-19T00:00:00+09:00";

/** 기존 luck-deep 실판매가다. 상수가 코드에 없어 상품 정의에서 읽는다. */
export const LUCK_DEEP_AMOUNT: number = products("ko")["luck-deep"].price;

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const REFUNDED_AT = "2026-11-10T00:00:00.000Z";
const INPUT_JSON = JSON.stringify({ date: "1990-05-15", gender: "female" });

/** 이 에픽 이관(`*_result_reactions.sql`)의 번호다. 파일이 없으면 null 이다. */
export function reactionMigrationNumber(): number | null {
  const dir = fileURLToPath(new URL("../../../apps/web/migrations", import.meta.url));
  for (const file of readdirSync(dir)) {
    const digits = /^(\d+)_result_reactions\.sql$/.exec(file)?.[1];
    if (digits !== undefined) return Number(digits);
  }
  return null;
}

async function insertReading(db: D1Database, id: string, createdAt: Date): Promise<void> {
  await db
    .prepare("insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)")
    .bind(id, null, INPUT_JSON, createdAt.toISOString())
    .run();
}

/**
 * 결과 c00~c11 과 luck-deep 구매를 넣는다. 기간 안 결과는 c01~c10(한 시간 간격)이다.
 * c00 은 기간 시작 1초 전, c11 은 기간 끝과 같은 순간에 만든다.
 * 구매: c00·c01·c02 결제 확인(실판매가), c03 결제 확인 전, c04 결제 확인 뒤 환불, c05 소액 100(테스트 결제).
 */
export async function seedConversionFixture(db: D1Database, shiftDays: number): Promise<void> {
  const shift = shiftDays * DAY_MS;
  const base = new Date("2026-11-03T12:00:00+09:00").getTime() - shift;
  await insertReading(db, "c00", new Date(new Date("2026-11-01T23:59:59+09:00").getTime() - shift));
  for (let n = 1; n <= 10; n += 1) {
    await insertReading(db, `c${String(n).padStart(2, "0")}`, new Date(base + (n - 1) * HOUR_MS));
  }
  await insertReading(db, "c11", new Date(new Date("2026-11-09T00:00:00+09:00").getTime() - shift));

  const store = d1Store(db);
  const buy = (targetId: string, settled: boolean, amount: number) =>
    store.recordPurchase("luck-deep", targetId, `tx-${targetId}`, settled, { amount, paymentId: `pay-${targetId}` });
  await buy("c00", true, LUCK_DEEP_AMOUNT);
  await buy("c01", true, LUCK_DEEP_AMOUNT);
  await buy("c02", true, LUCK_DEEP_AMOUNT);
  await buy("c03", false, LUCK_DEEP_AMOUNT);
  await buy("c04", true, LUCK_DEEP_AMOUNT);
  await store.markPurchaseRefunded("pay-c04", REFUNDED_AT);
  await buy("c05", true, 100);
}
