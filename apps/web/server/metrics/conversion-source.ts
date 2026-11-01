// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0018 6절).
import type { D1Database } from "@/lib/db/d1";

export const CONVERSION_READ_COLUMNS = {
  results: ["id", "created_at"],
  purchases: ["id", "product_id", "target_id", "settled", "refunded_at", "amount", "currency"],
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

function emptySource(): ConversionSource {
  return { listPersonalResults: async () => [], listLuckDeepPurchases: async () => [] };
}

export function getConversionSource(): ConversionSource {
  return emptySource();
}

export function createD1ConversionSource(_db: D1Database): ConversionSource {
  return emptySource();
}

export function createFileConversionSource(_dir: string): ConversionSource {
  return emptySource();
}
