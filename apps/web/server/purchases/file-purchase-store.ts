/**
 * 로컬 파일 위의 `PurchaseStore` 구현이다 (ADR-0001 6절 `createFilePurchaseStore`).
 *
 * 로컬 `next dev` 의 파일 저장소(`lib/db/file.ts`)가 쓰는 `<dir>/store.json` 의 `purchases` 객체를 읽고 쓴다.
 * 키는 `${productId}:${targetId}` 이고 새 시각 칸 셋(`openedAt`·`refundClaimedAt`·`refundInquiryAt`)은
 * 같은 객체에 ISO 문자열로 더한다. 칸이 없거나 null 이면 null 로 읽는다. 옛 행에는 새 칸이 없다.
 *
 * 기간 상품(week-deep·year-deep·group-deep) 행은 한 상품·대상에 기간·멤버마다 여러 행(환불된 행 포함)이 들 수 있어
 * 키가 `period:<구매 id>` 이고 같은 `purchases` 객체에 담는다. 칸 `periodKey`·`viewerResultId` 가 더 있고
 * 결제 확인 전 행은 `settled` false, `paymentId` null, `paidAt` 이 시작 시각이다(결제를 확인할 때 확인 시각으로 덮는다).
 * luck-deep·match-deep 행의 키와 `lib/db/file.ts` 의 읽기는 바꾸지 않는다. 그쪽은 읽고 되쓸 때 `...p` 로 모르는 칸을 남긴다.
 * 해설 스냅숏은 `store.json` 최상위에 두지 않고 `<dir>/period-deep-snapshots.json` 에 따로 둔다.
 * `lib/db/file.ts` 가 되쓸 때 최상위는 `readings`·`matches`·`purchases` 만 남기기 때문이다.
 * 파일이 없으면 구매가 없는 것으로 읽는다. JSON 이 깨졌으면 던진다. 빈 저장소로 읽고 덮어쓰면 기록이 사라진다.
 *
 * 읽기·판정·쓰기는 동기 `node:fs` 로 `await` 없이 한 번에 끝낸다. 같은 프로세스에서 두 호출이 겹쳐도 먼저 부른 쪽이
 * 쓰고 난 뒤에 다음 호출이 읽는다. 쓸 때는 같은 폴더의 임시 파일에 쓰고 이름을 바꿔 붙인다.
 * 파일이 반쯤 쓰인 순간이 없어야 해서다. `lib/db/file.ts` 의 `load()` 는 파싱에 실패하면 빈 저장소를 돌려주고,
 * 다음 저장에서 그 빈 저장소가 파일에 쓰인다.
 * 파싱한 객체 전체를 되쓰고 구매 객체 하나만 바꾼다. `readings`·`matches` 와 모르는 칸은 그대로 남는다.
 *
 * `lib/db/file.ts` 의 비동기 쓰기와 같은 순간에 겹치면 한쪽 쓰기가 사라질 수 있다. 로컬 개발 전용이다.
 * 운영 서버 코드는 `node:fs` 를 쓰지 않으므로 D1 바인딩이 없을 때만 이 구현을 고른다.
 */

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";

import {
  comparePeriodRows,
  explainClaimMiss,
  explainOpenMiss,
  explainSettleMiss,
  isBackfillTarget,
  isLivePeriodRow,
  isPeriodProductValue,
  isPremiumProduct,
  isStoredProduct,
  newPurchaseId,
  periodUniqueKey,
  pickPeriodPurchase,
  readStoredTime,
} from "./purchase-rules";
import type { Currency, PayChannel } from "@/server/payment/channel";

import type { ClaimRefundResult, MarkOpenedResult, PurchaseRecord, PurchaseStore, SettleFailure } from "./purchase-store";

const STORE_FILE_NAME = "store.json";
const SNAPSHOT_FILE_NAME = "period-deep-snapshots.json";
const PERIOD_KEY_PREFIX = "period:";

/** 별도 파일 `period-deep-snapshots.json` 의 모양이다. 구매 행 id 가 키다. */
type Snapshots = Record<string, { content: string; createdAt: string }>;

/** `store.json` 의 구매 객체다. 새 칸 셋과 금액·결제 아이디·환불 시각은 옛 행에 없을 수 있다. 기간 칸 둘은 기간 상품 행에만 있다. */
interface StoredPurchase {
  id: string;
  productId: string;
  targetId: string;
  paidAt: string;
  settled: boolean;
  amount?: number | null;
  paymentId?: string | null;
  refundedAt?: string | null;
  openedAt?: string | null;
  refundClaimedAt?: string | null;
  refundInquiryAt?: string | null;
  periodKey?: string | null;
  viewerResultId?: string | null;
  currency?: Currency;
  payChannel?: PayChannel;
  settleFailure?: SettleFailure | null;
  settleCheckedAt?: string | null;
}

interface Database {
  purchases?: Record<string, StoredPurchase>;
  [other: string]: unknown;
}

function storeFile(dir: string): string {
  // 폴더 경로도 참조로 잡혀 폴더째 빌드 결과물에 들어간다. `lib/db/file.ts` 와 같은 까닭으로 막는다.
  return path.join(/*turbopackIgnore: true*/ dir, STORE_FILE_NAME);
}

function snapshotFile(dir: string): string {
  return path.join(/*turbopackIgnore: true*/ dir, SNAPSHOT_FILE_NAME);
}

function readJson<T>(file: string, empty: T): T {
  let text: string;
  try {
    text = readFileSync(/*turbopackIgnore: true*/ file, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return empty;
    }
    throw error;
  }
  return JSON.parse(text) as T;
}

function writeJson(file: string, value: unknown): void {
  // 기간 행은 `.data` 폴더가 아직 없을 때 처음 쓰일 수 있다.
  mkdirSync(/*turbopackIgnore: true*/ path.dirname(file), { recursive: true });
  const temp = `${file}.tmp`;
  writeFileSync(/*turbopackIgnore: true*/ temp, JSON.stringify(value, null, 2), "utf8");
  renameSync(/*turbopackIgnore: true*/ temp, /*turbopackIgnore: true*/ file);
}

function readDatabase(dir: string): Database {
  return readJson<Database>(storeFile(dir), {});
}

function writeDatabase(dir: string, db: Database): void {
  writeJson(storeFile(dir), db);
}

function findRowById(db: Database, purchaseId: string): StoredPurchase | null {
  return Object.values(db.purchases ?? {}).find((row) => row.id === purchaseId) ?? null;
}

interface PeriodEntry {
  row: StoredPurchase;
  record: PurchaseRecord;
}

/** 기간 상품 행만 골라 파일 행과 읽은 기록을 짝지어 준다. */
function periodEntries(db: Database): PeriodEntry[] {
  return Object.values(db.purchases ?? {}).flatMap((row) => {
    const record = toRecord(row);
    return record !== null && isPeriodProductValue(record.product) ? [{ row, record }] : [];
  });
}

/** 기간 키 내림차순, 같은 기간은 파일 행의 `paidAt` 오름차순으로 기록을 낸다. */
function sortedRecords(entries: readonly PeriodEntry[]): PurchaseRecord[] {
  return entries
    .map(({ row, record }) => ({ record, periodKey: record.periodKey ?? "", sortTime: new Date(row.paidAt) }))
    .sort(comparePeriodRows)
    .map(({ record }) => record);
}

/** 상품 칸이 다섯 상품 밖인 행은 `PurchaseRecord.product` 타입을 지킬 수 없어 null 로 읽는다. */
function toRecord(row: StoredPurchase | null): PurchaseRecord | null {
  if (row === null || !isStoredProduct(row.productId)) {
    return null;
  }
  const periodFields = isPeriodProductValue(row.productId)
    ? { periodKey: row.periodKey ?? null, viewerResultId: row.viewerResultId ?? null }
    : {};
  return {
    ...periodFields,
    id: row.id,
    product: row.productId,
    subjectId: row.targetId,
    amount: row.amount ?? 0,
    paymentKey: row.paymentId ?? "",
    paymentConfirmedAt: row.settled === true ? readStoredTime(row.paidAt) : null,
    openedAt: readStoredTime(row.openedAt),
    refundedAt: readStoredTime(row.refundedAt),
    refundInquiryAt: readStoredTime(row.refundInquiryAt),
    refundClaimedAt: readStoredTime(row.refundClaimedAt),
    // 칸이 없는 옛 행은 국내 원화 결제다. D1 의 0007 이관 기본값과 같다.
    currency: row.currency ?? "KRW",
    payChannel: row.payChannel ?? "domestic",
    settleFailure: row.settleFailure ?? null,
    settleCheckedAt: readStoredTime(row.settleCheckedAt),
  };
}

export function createFilePurchaseStore(dir: string): PurchaseStore {
  return {
    findBySubject: async (product, subjectId) => {
      const row = readDatabase(dir).purchases?.[`${product}:${subjectId}`];
      return toRecord(row ?? null);
    },
    findById: async (purchaseId) => toRecord(findRowById(readDatabase(dir), purchaseId)),
    findByPaymentKey: async (paymentKey) => {
      if (paymentKey === "") return null;
      const row = Object.values(readDatabase(dir).purchases ?? {}).find((candidate) => candidate.paymentId === paymentKey);
      return toRecord(row ?? null);
    },
    markOpened: async (purchaseId, now) => {
      const db = readDatabase(dir);
      const row = findRowById(db, purchaseId);
      const miss = explainOpenMiss(toRecord(row));
      if (row === null || miss !== null) {
        // 없는 구매이면 explainOpenMiss 가 not_confirmed 를 돌려주므로 miss 는 null 이 아니다.
        return miss as MarkOpenedResult;
      }
      row.openedAt = now.toISOString();
      writeDatabase(dir, db);
      return { result: "opened", openedAt: new Date(now.getTime()) };
    },
    claimRefund: async (purchaseId, claimedAt) => {
      const db = readDatabase(dir);
      const row = findRowById(db, purchaseId);
      const miss = explainClaimMiss(toRecord(row));
      if (row === null || miss !== null) {
        // 없는 구매이면 explainClaimMiss 가 already_refunded 를 돌려주므로 miss 는 null 이 아니다.
        return miss as ClaimRefundResult;
      }
      row.refundClaimedAt = claimedAt.toISOString();
      writeDatabase(dir, db);
      return "claimed";
    },
    completeRefund: async (purchaseId, refundedAt, inquiryAt) => {
      const db = readDatabase(dir);
      const row = findRowById(db, purchaseId);
      // 처리 중 표시를 쥔 구매만 마무리한다. 조용히 넘어가면 환불 기록이 빠진다.
      if (row === null || readStoredTime(row.refundClaimedAt) === null) {
        throw new Error(`환불 처리 중 표시가 없는 구매는 환불을 마무리할 수 없습니다: ${purchaseId}`);
      }
      row.refundedAt = refundedAt.toISOString();
      row.refundInquiryAt = inquiryAt.toISOString();
      writeDatabase(dir, db);
    },
    releaseRefundClaim: async (purchaseId) => {
      const db = readDatabase(dir);
      const row = findRowById(db, purchaseId);
      if (row !== null) {
        row.refundClaimedAt = null;
        writeDatabase(dir, db);
      }
    },
    backfillOpenedAt: async (deployedAt) => {
      const db = readDatabase(dir);
      let updated = 0;
      for (const row of Object.values(db.purchases ?? {})) {
        // 상품 칸이 두 상품 밖인 행은 toRecord 결과가 null 이라 채우지 않는다. D1 구현의 상품 조건과 같다.
        const record = toRecord(row);
        if (record !== null && isPremiumProduct(record.product) && isBackfillTarget(record, deployedAt)) {
          row.openedAt = deployedAt.toISOString();
          updated += 1;
        }
      }
      if (updated > 0) {
        writeDatabase(dir, db);
      }
      return { updated };
    },
    listPurchaseTimes: async () =>
      Object.values(readDatabase(dir).purchases ?? {}).flatMap((row) => {
        const record = toRecord(row);
        if (record === null || !isPremiumProduct(record.product)) {
          return [];
        }
        return [
          {
            product: record.product,
            paymentConfirmedAt: record.paymentConfirmedAt,
            openedAt: record.openedAt,
            refundedAt: record.refundedAt,
            refundClaimedAt: record.refundClaimedAt,
          },
        ];
      }),
    createPending: async (input, now) => {
      const db = readDatabase(dir);
      const purchases = (db.purchases ??= {});
      const key = `${input.product}:${input.subjectId}`;
      const existing = purchases[key];
      if (existing === undefined) {
        const created: StoredPurchase = {
          id: crypto.randomUUID(),
          productId: input.product,
          targetId: input.subjectId,
          paidAt: now.toISOString(),
          settled: false,
          amount: input.amount,
          paymentId: input.paymentKey,
          currency: input.currency,
          payChannel: input.payChannel,
          settleFailure: null,
          settleCheckedAt: null,
        };
        purchases[key] = created;
        writeDatabase(dir, db);
        return toRecord(created) as PurchaseRecord;
      }
      // 결제 창을 닫고 다시 누르는 흐름이다. 결제 확인 전 행만 결제 키·채널·통화·금액을 새로 받는다.
      if (existing.settled === true) {
        throw new Error(`이미 결제가 확인된 구매에는 결제를 새로 시작할 수 없습니다: ${key}`);
      }
      existing.paidAt = now.toISOString();
      existing.amount = input.amount;
      existing.paymentId = input.paymentKey;
      existing.currency = input.currency;
      existing.payChannel = input.payChannel;
      existing.settleFailure = null;
      existing.settleCheckedAt = null;
      writeDatabase(dir, db);
      return toRecord(existing) as PurchaseRecord;
    },
    markSettled: async (purchaseId, paymentKey, paidAt) => {
      const db = readDatabase(dir);
      const row = findRowById(db, purchaseId);
      const miss = explainSettleMiss(toRecord(row), paymentKey);
      if (row === null || miss !== null) {
        // 없는 구매이면 explainSettleMiss 가 not_found 를 돌려주므로 miss 는 null 이 아니다.
        return { result: "not_settled", reason: miss as NonNullable<typeof miss> };
      }
      row.settled = true;
      row.paidAt = paidAt.toISOString();
      row.settleFailure = null;
      writeDatabase(dir, db);
      return { result: "settled", paidAt: new Date(paidAt.getTime()) };
    },
    markSettleFailed: async (purchaseId, paymentKey, failure, checkedAt) => {
      const db = readDatabase(dir);
      const row = findRowById(db, purchaseId);
      const miss = explainSettleMiss(toRecord(row), paymentKey);
      if (row === null || miss !== null) {
        return { result: "not_recorded", reason: miss as NonNullable<typeof miss> };
      }
      row.settleFailure = failure;
      row.settleCheckedAt = checkedAt.toISOString();
      writeDatabase(dir, db);
      return { result: "recorded" };
    },
    // 판정과 쓰기 사이에 await 가 없어서 같은 입력으로 동시에 두 번 불러도 행은 하나다.
    createPendingPeriodPurchase: async (input) => {
      const db = readDatabase(dir);
      const id = newPurchaseId();
      const row: StoredPurchase = {
        id,
        productId: input.product,
        targetId: input.subjectId,
        // 결제 확인 전 행의 paidAt 은 시작 시각이다. 결제를 확인할 때 확인 시각으로 덮는다.
        paidAt: input.startedAt.toISOString(),
        settled: false,
        amount: input.amount,
        paymentId: null,
        refundedAt: null,
        periodKey: input.periodKey,
        viewerResultId: input.viewerResultId,
      };
      // 기간 상품 행이라 toRecord 가 null 을 돌려주지 않는다.
      const wanted = periodUniqueKey(toRecord(row) as PurchaseRecord);
      const live = periodEntries(db).find(({ record }) => isLivePeriodRow(record) && periodUniqueKey(record) === wanted);
      if (live !== undefined) {
        return { status: live.record.paymentConfirmedAt === null ? "reused" : "already_bought", purchase: live.record };
      }
      (db.purchases ??= {})[`${PERIOD_KEY_PREFIX}${id}`] = row;
      writeDatabase(dir, db);
      return { status: "created", purchase: toRecord(row) as PurchaseRecord };
    },
    settlePeriodPurchase: async (input) => {
      const db = readDatabase(dir);
      const row = findRowById(db, input.purchaseId);
      if (row === null || row.settled === true) {
        return { settled: false };
      }
      row.settled = true;
      row.paymentId = input.paymentKey;
      row.paidAt = input.paidAt.toISOString();
      writeDatabase(dir, db);
      return { settled: true };
    },
    findPeriodPurchase: async (query) =>
      pickPeriodPurchase(
        periodEntries(readDatabase(dir))
          .map(({ record }) => record)
          .filter(
            (record) =>
              record.product === query.product &&
              record.subjectId === query.subjectId &&
              record.periodKey === query.periodKey &&
              (record.viewerResultId ?? "") === (query.viewerResultId ?? ""),
          ),
      ),
    listPeriodPurchases: async (query) =>
      sortedRecords(
        periodEntries(readDatabase(dir)).filter(
          ({ record }) =>
            record.product === query.product &&
            record.subjectId === query.subjectId &&
            (record.viewerResultId ?? "") === (query.viewerResultId ?? ""),
        ),
      ),
    listGroupDeepPurchases: async (groupId) =>
      sortedRecords(
        periodEntries(readDatabase(dir)).filter(({ record }) => record.product === "group-deep" && record.subjectId === groupId),
      ),
    getDeepSnapshot: async (purchaseId) => readJson<Snapshots>(snapshotFile(dir), {})[purchaseId]?.content ?? null,
    putDeepSnapshot: async (purchaseId, content, at) => {
      const snapshots = readJson<Snapshots>(snapshotFile(dir), {});
      if (snapshots[purchaseId] === undefined) {
        snapshots[purchaseId] = { content, createdAt: at.toISOString() };
        writeJson(snapshotFile(dir), snapshots);
      }
    },
  };
}
