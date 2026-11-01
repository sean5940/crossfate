/**
 * 전환 대조가 읽는 개인 결과와 luck-deep 구매 목록을 D1·파일에서 꺼내는 소스다 (ADR-0018 6절).
 *
 * 읽는 칸은 이 에픽 전부터 있던 표의 칸뿐이다. 이 에픽이 만든 표는 읽지 않는다.
 * 그래서 이 에픽 이관이 닿기 전의 저장소에서도 같은 수가 나온다.
 * 운영자가 Node 로 직접 읽는 파일이라 값 import 에 `@/` 별칭을 쓰지 않는다.
 * 파일 저장소 모듈은 쓸 때 늦게 불러온다.
 */
import type { D1Database } from "@/lib/db/d1";

export const CONVERSION_READ_COLUMNS = {
  results: ["id", "created_at"],
  purchases: ["id", "product_id", "target_id", "settled", "refunded_at", "amount", "currency"],
} as const;

/**
 * D1 에서 읽는 문장이다. `purchases` 에는 `currency` 칸이 없다(이관 0001~0005).
 * 그래서 고르지 않고 행마다 `KRW` 로 채운다. 칸 이름은 `CONVERSION_READ_COLUMNS` 와 같고 시험이 두 쪽을 맞춰 본다.
 */
export const CONVERSION_SQL = {
  results: "select id, created_at from readings",
  purchases:
    "select id, product_id, target_id, settled, refunded_at, amount from purchases where product_id = 'luck-deep'",
} as const;

export interface PersonalResultRow {
  id: string;
  createdAt: Date;
}

export interface LuckDeepPurchaseRow {
  id: string;
  targetId: string;
  settled: boolean;
  refundedAt: Date | null;
  amount: number;
  currency: string;
}

export interface ConversionSource {
  listPersonalResults(): Promise<PersonalResultRow[]>;
  listLuckDeepPurchases(): Promise<LuckDeepPurchaseRow[]>;
}

interface ResultSqlRow {
  id: string;
  created_at: string;
}

interface PurchaseSqlRow {
  id: string;
  target_id: string;
  settled: number;
  refunded_at: string | null;
  amount: number | null;
}

/** 무료 기간 기록은 금액이 비어 있다. 0 으로 읽어 테스트 결제로 빠지게 한다. */
function toPurchaseRow(
  id: string,
  targetId: string,
  settled: boolean,
  refundedAt: string | null,
  amount: number | null,
): LuckDeepPurchaseRow {
  return {
    id,
    targetId,
    settled,
    refundedAt: refundedAt === null ? null : new Date(refundedAt),
    amount: amount ?? 0,
    currency: "KRW",
  };
}

export function createD1ConversionSource(db: D1Database): ConversionSource {
  return {
    async listPersonalResults() {
      const res = await db.prepare(CONVERSION_SQL.results).run<ResultSqlRow>();
      return res.results.map((row) => ({ id: row.id, createdAt: new Date(row.created_at) }));
    },
    async listLuckDeepPurchases() {
      const res = await db.prepare(CONVERSION_SQL.purchases).run<PurchaseSqlRow>();
      return res.results.map((row) =>
        toPurchaseRow(row.id, row.target_id, row.settled !== 0, row.refunded_at, row.amount),
      );
    },
  };
}

export function createFileConversionSource(dir: string): ConversionSource {
  const load = async () => (await import("../../lib/db/file.ts")).loadFileDb(dir);
  return {
    async listPersonalResults() {
      const db = await load();
      return Object.values(db.readings).map((reading) => ({ id: reading.id, createdAt: new Date(reading.createdAt) }));
    },
    async listLuckDeepPurchases() {
      const db = await load();
      return Object.values(db.purchases)
        .filter((purchase) => purchase.productId === "luck-deep")
        .map((purchase) =>
          toPurchaseRow(purchase.id, purchase.targetId, purchase.settled, purchase.refundedAt, purchase.amount),
        );
    },
  };
}

/** D1 바인딩이 있으면 D1 을 읽고 없으면 `DATA_DIR` 파일을 읽는다. 처음 읽을 때 한 번 고른다. */
export function getConversionSource(): ConversionSource {
  let chosen: Promise<ConversionSource> | null = null;
  const choose = () => {
    chosen ??= (async () => {
      const binding = (await import("../../lib/db/index.ts")).d1Binding();
      if (binding) return createD1ConversionSource(binding);
      return createFileConversionSource((await import("../../lib/db/file.ts")).DATA_DIR);
    })();
    return chosen;
  };
  return {
    listPersonalResults: async () => (await choose()).listPersonalResults(),
    listLuckDeepPurchases: async () => (await choose()).listLuckDeepPurchases(),
  };
}
