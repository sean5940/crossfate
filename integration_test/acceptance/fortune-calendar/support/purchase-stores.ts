/**
 * 같은 seed 로 세 구현(메모리·D1·파일)의 구매 저장소를 세우고 같은 단언을 돌리는 도우미다.
 *
 * - `createPurchaseWorlds(seed, options)`: 세 구현을 만든다. 같은 기간(·멤버)에 환불 안 된 행이 둘인 seed 는
 *   어느 저장소도 만들기 전에 던진다(`assertNoLiveDuplicate`).
 * - `eachStore(seed, run, options)`: 구현마다 `run` 을 돌리고 끝나면 정리한다. 실패 메시지에 구현 이름(memory·d1·file)을 앞에 붙인다.
 * - `seedPeriodRowsThroughStore(store, rows)`: 기간 행을 저장소의 공개 메서드로만 만든다. 만들어진 행의 id 를 seed id 에 대응시킨다.
 *
 * 구현마다 seed 를 넣는 길이 다르다.
 *   메모리  `createMemoryPurchaseStore(seed)` 에 그대로 준다.
 *   D1      감싸지 않은 시험 DB(`raw`)에 `purchases` 행으로 직접 넣고 `?NNN` 을 받는 `db` 를 `createD1PurchaseStore` 에 준다.
 *           결제 확인 전 행의 `payment_id` 는 null 이다. 빈 문자열을 넣으면 부분 유일 색인 `purchases_payment_id_unique` 에 걸린다.
 *   파일    luck-deep·match-deep 행은 `<dir>/store.json` 의 `purchases["상품:대상"]` 에 직접 쓴다. 기간 행은 키 형식이
 *           저장소 구현의 몫이라 공개 메서드(`createPendingPeriodPurchase`·`settlePeriodPurchase`·`markOpened`·`claimRefund`·
 *           `completeRefund`)로만 만든다. 저장소가 기간 행을 저장하지 않으면 사유를 밝힌 오류로 실패한다.
 *           저장 확인은 만든 직후 `findById` 로 한다. `findPeriodPurchase` 는 결제 확인 전 행에 null 을 내므로
 *           `settlePeriodPurchase` 뒤에만 부른다(ADR-0006).
 *           환불됨 행을 먼저 만들어 같은 기간의 살아 있는 행이 새 행으로 서게 한다. 열람한 뒤 환불된 행은 공개 메서드로 만들 수 없어 던진다.
 *
 * 파일 구현의 행 id 는 저장소가 정한다. 시험은 `world.idOf(seed 행 id)` 로 그 저장소 안의 id 를 얻는다. 메모리·D1 은 그대로다.
 * `dispose()` 가 파일 구현의 임시 디렉터리를 지운다. 시험이 끝나면 부른다(`eachStore` 는 알아서 부른다).
 *
 * apps/web 의 런타임 import 는 저장소 생성자 셋이다. 나머지는 `import type` 으로만 가져온다.
 */

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import type { D1Database } from "@/lib/db/d1";
import { createD1PurchaseStore } from "@/server/purchases/d1-purchase-store";
import { createFilePurchaseStore } from "@/server/purchases/file-purchase-store";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseRecord, PurchaseStore } from "@/server/purchases/purchase-store";

import { createRecordingD1, insertPurchaseRow } from "../../open-to-unlock/support/sqlite";

import { kstAt } from "./dates";
import { assertNoLiveDuplicate } from "./purchases";

export type StoreKind = "memory" | "d1" | "file";

export const ALL_STORE_KINDS: readonly StoreKind[] = ["memory", "d1", "file"];

/** 결제 확인 전 행이 시작된 시각이다. 결제 확인 시각이 없는 행의 `paid_at` 에 쓴다. */
export const PENDING_STARTED_AT = kstAt("2026-10-14", "10:00:00");

export const TEMP_DIR_PREFIX = "crossfate-fc-";

export interface PurchaseWorld {
  kind: StoreKind;
  store: PurchaseStore;
  /** seed 행 id 를 이 저장소 안의 행 id 로 바꾼다. */
  idOf(seedId: string): string;
  /** D1 구현일 때만 있다. `raw` 는 시험이 직접 행을 읽고 쓰는 길이고 `writes` 는 `db` 로 나간 쓰기 문장이다. */
  d1?: { raw: D1Database; writes: string[] };
  /** 파일 구현일 때만 있다. */
  dir?: string;
  dispose(): void;
}

export interface WorldOptions {
  kinds?: readonly StoreKind[];
}

const isPeriodProduct = (product: string): boolean => product === "week-deep" || product === "year-deep" || product === "group-deep";

const isoOrNull = (date: Date | null): string | null => (date === null ? null : date.toISOString());

function d1RowOf(record: PurchaseRecord): Record<string, string | number | null> {
  return {
    id: record.id,
    product_id: record.product,
    target_id: record.subjectId,
    settled: record.paymentConfirmedAt === null ? 0 : 1,
    paid_at: (record.paymentConfirmedAt ?? PENDING_STARTED_AT).toISOString(),
    amount: record.amount,
    payment_id: record.paymentKey === "" ? null : record.paymentKey,
    refunded_at: isoOrNull(record.refundedAt),
    opened_at: isoOrNull(record.openedAt),
    refund_inquiry_at: isoOrNull(record.refundInquiryAt),
    refund_claimed_at: isoOrNull(record.refundClaimedAt),
    period_key: record.periodKey ?? null,
    viewer_result_id: record.viewerResultId ?? null,
  };
}

function fileRowOf(record: PurchaseRecord) {
  return {
    id: record.id,
    productId: record.product,
    targetId: record.subjectId,
    transactionId: null,
    paidAt: (record.paymentConfirmedAt ?? PENDING_STARTED_AT).toISOString(),
    settled: record.paymentConfirmedAt !== null,
    amount: record.amount,
    paymentId: record.paymentKey === "" ? null : record.paymentKey,
    refundedAt: isoOrNull(record.refundedAt),
    consentedAt: null,
    openedAt: isoOrNull(record.openedAt),
    refundClaimedAt: isoOrNull(record.refundClaimedAt),
    refundInquiryAt: isoOrNull(record.refundInquiryAt),
  };
}

export async function seedPeriodRowsThroughStore(store: PurchaseStore, rows: readonly PurchaseRecord[]): Promise<Map<string, string>> {
  const ids = new Map<string, string>();
  const refundedFirst = [...rows].sort((left, right) => Number(right.refundedAt !== null) - Number(left.refundedAt !== null));
  for (const row of refundedFirst) {
    const label = `${row.product} ${row.subjectId} ${row.periodKey ?? "-"} ${row.viewerResultId ?? "-"} (${row.id})`;
    if (!isPeriodProduct(row.product) || row.periodKey == null) throw new Error(`기간 행이 아니다: ${label}`);
    const query = {
      product: row.product as "week-deep" | "year-deep" | "group-deep",
      subjectId: row.subjectId,
      periodKey: row.periodKey,
      ...(row.viewerResultId == null ? {} : { viewerResultId: row.viewerResultId }),
    };
    const created = await store.createPendingPeriodPurchase({
      product: query.product,
      subjectId: row.subjectId,
      periodKey: row.periodKey,
      viewerResultId: row.viewerResultId ?? null,
      amount: row.amount,
      startedAt: row.paymentConfirmedAt ?? PENDING_STARTED_AT,
    });
    const notStored = (readBack: string) =>
      new Error(
        `저장소가 기간 행을 저장하지 않았다: ${label}. 기간 행 저장은 구매 저장소 구현(TASK-3)이 채운 뒤에 seed 할 수 있다 ` +
          `(만들기 결과 ${created.status}, 다시 읽기 ${readBack})`,
      );
    // 결제 확인 전 행은 findPeriodPurchase 가 null 을 내므로 id 로 읽는다.
    const stored = created.status === "created" ? await store.findById(created.purchase.id) : null;
    if (created.status !== "created" || stored === null) throw notStored(stored === null ? "없음" : stored.id);
    const id = created.purchase.id;
    if (row.paymentConfirmedAt !== null) {
      const settled = await store.settlePeriodPurchase({ purchaseId: id, paymentKey: row.paymentKey, paidAt: row.paymentConfirmedAt });
      if (!settled.settled) throw new Error(`결제 확인 처리가 되지 않았다: ${label}`);
      const found = await store.findPeriodPurchase(query);
      if (found === null || found.id !== id) throw notStored(found === null ? "없음" : found.id);
    }
    if (row.openedAt !== null) {
      const opened = await store.markOpened(id, row.openedAt);
      if (opened.result !== "opened") throw new Error(`열람 처리가 되지 않았다: ${label} (${JSON.stringify(opened)})`);
    }
    if (row.refundedAt !== null) {
      const claimed = await store.claimRefund(id, row.refundedAt);
      if (claimed !== "claimed") {
        throw new Error(`환불 처리 선점이 되지 않았다: ${label} (${claimed}). 열람한 구매는 공개 메서드로 환불 행을 만들 수 없다`);
      }
      await store.completeRefund(id, row.refundedAt, row.refundInquiryAt ?? row.refundedAt);
    }
    ids.set(row.id, id);
  }
  return ids;
}

async function memoryWorld(seed: readonly PurchaseRecord[]): Promise<PurchaseWorld> {
  return { kind: "memory", store: createMemoryPurchaseStore(seed), idOf: (seedId) => seedId, dispose: () => undefined };
}

async function d1World(seed: readonly PurchaseRecord[]): Promise<PurchaseWorld> {
  const { raw, db, writes } = createRecordingD1();
  for (const record of seed) await insertPurchaseRow(raw, d1RowOf(record));
  return { kind: "d1", store: createD1PurchaseStore(db), idOf: (seedId) => seedId, d1: { raw, writes }, dispose: () => undefined };
}

async function fileWorld(seed: readonly PurchaseRecord[]): Promise<PurchaseWorld> {
  const dir = mkdtempSync(path.join(tmpdir(), TEMP_DIR_PREFIX));
  const dispose = () => rmSync(dir, { recursive: true, force: true });
  try {
    const purchases: Record<string, ReturnType<typeof fileRowOf>> = {};
    for (const record of seed.filter((row) => !isPeriodProduct(row.product))) {
      purchases[`${record.product}:${record.subjectId}`] = fileRowOf(record);
    }
    writeFileSync(path.join(dir, "store.json"), JSON.stringify({ readings: {}, matches: {}, purchases }, null, 2), "utf8");
    const store = createFilePurchaseStore(dir);
    const periodIds = await seedPeriodRowsThroughStore(
      store,
      seed.filter((row) => isPeriodProduct(row.product)),
    );
    return { kind: "file", store, idOf: (seedId) => periodIds.get(seedId) ?? seedId, dir, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}

const BUILDERS: Record<StoreKind, (seed: readonly PurchaseRecord[]) => Promise<PurchaseWorld>> = {
  memory: memoryWorld,
  d1: d1World,
  file: fileWorld,
};

export async function createPurchaseWorlds(seed: readonly PurchaseRecord[], options: WorldOptions = {}): Promise<PurchaseWorld[]> {
  assertNoLiveDuplicate(seed);
  const worlds: PurchaseWorld[] = [];
  try {
    for (const kind of options.kinds ?? ALL_STORE_KINDS) worlds.push(await BUILDERS[kind](seed));
  } catch (error) {
    for (const world of worlds) world.dispose();
    throw error;
  }
  return worlds;
}

export async function eachStore(
  seed: readonly PurchaseRecord[],
  run: (world: PurchaseWorld) => Promise<void>,
  options: WorldOptions = {},
): Promise<void> {
  const worlds = await createPurchaseWorlds(seed, options);
  try {
    for (const world of worlds) {
      try {
        await run(world);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw new Error(`[${world.kind}] ${message}`, { cause: error });
      }
    }
  } finally {
    for (const world of worlds) world.dispose();
  }
}
