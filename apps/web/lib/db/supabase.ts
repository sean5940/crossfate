/**
 * Supabase 저장소.
 *
 * 서버에서만 쓴다. 쓰기 열쇠는 브라우저로 나가면 안 되므로 서버 전용 환경
 * 변수에 둔다. 이 파일이 클라이언트 번들에 섞이면 열쇠가 새므로 부르는
 * 쪽은 서버 컴포넌트나 서버 액션이어야 한다.
 */

import { randomBytes } from "node:crypto";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { BirthInput } from "@crossfate/engines";
import type { ProductId } from "@crossfate/narrate";

import type { Purchase, Store, StoredMatch, StoredReading } from "./types";
import { newId } from "./types";

/**
 * 서버에서 쓸 열쇠를 찾는다.
 *
 * Supabase 가 열쇠 이름을 바꾸는 중이다. 새로 만든 프로젝트는 `sb_secret_`
 * 로 시작하는 비밀 열쇠를 주고, 예전 프로젝트는 `service_role` 이라는 이름의
 * JWT 를 준다. 옛 이름은 2026년 말에 사라진다고 공지됐다.
 *
 * 둘 다 받아들이되 새 이름을 먼저 본다. 어느 쪽이든 행 수준 보안을 넘어서는
 * 열쇠라 서버에서만 쓴다.
 */
function secretKey(): string | undefined {
  return (
    process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

/** 설정이 다 갖춰졌을 때만 Supabase 를 쓴다. */
export function supabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && secretKey());
}

function client(): SupabaseClient {
  return createClient(process.env.SUPABASE_URL!, secretKey()!, {
    auth: { persistSession: false },
  });
}

interface ReadingRow {
  id: string;
  nickname: string | null;
  input: BirthInput;
  created_at: string;
}

interface MatchRow {
  id: string;
  reading_a: string;
  reading_b: string;
  created_at: string;
}

interface PurchaseRow {
  id: string;
  product_id: string;
  target_id: string;
  transaction_id: string | null;
  settled: boolean;
  paid_at: string;
}

function toReading(row: ReadingRow): StoredReading {
  return {
    id: row.id,
    ...(row.nickname ? { nickname: row.nickname } : {}),
    input: row.input,
    createdAt: row.created_at,
  };
}

export function supabaseStore(): Store {
  const db = client();

  return {
    kind: "supabase",

    async saveReading(input: BirthInput, nickname?: string) {
      const row = {
        id: newId(randomBytes(6)),
        nickname: nickname ?? null,
        input,
      };
      const { data, error } = await db
        .from("readings")
        .insert(row)
        .select()
        .single();

      if (error) throw new Error(`결과를 저장하지 못했습니다: ${error.message}`);
      return toReading(data as ReadingRow);
    },

    async getReading(id: string) {
      const { data, error } = await db
        .from("readings")
        .select()
        .eq("id", id)
        .maybeSingle();

      if (error) throw new Error(`결과를 읽지 못했습니다: ${error.message}`);
      return data ? toReading(data as ReadingRow) : null;
    },

    async deleteReading(id: string) {
      const { error, count } = await db
        .from("readings")
        .delete({ count: "exact" })
        .eq("id", id);

      if (error) throw new Error(`결과를 지우지 못했습니다: ${error.message}`);
      return (count ?? 0) > 0;
    },

    async saveMatch(a: string, b: string) {
      const row = { id: newId(randomBytes(6)), reading_a: a, reading_b: b };
      const { data, error } = await db
        .from("matches")
        .insert(row)
        .select()
        .single();

      if (error) throw new Error(`궁합을 저장하지 못했습니다: ${error.message}`);
      const m = data as MatchRow;
      return { id: m.id, a: m.reading_a, b: m.reading_b, createdAt: m.created_at };
    },

    async getMatch(id: string) {
      const { data, error } = await db
        .from("matches")
        .select()
        .eq("id", id)
        .maybeSingle();

      if (error) throw new Error(`궁합을 읽지 못했습니다: ${error.message}`);
      if (!data) return null;

      const m = data as MatchRow;
      return { id: m.id, a: m.reading_a, b: m.reading_b, createdAt: m.created_at };
    },

    async findPurchase(productId: ProductId, targetId: string) {
      const { data, error } = await db
        .from("purchases")
        .select()
        .eq("product_id", productId)
        .eq("target_id", targetId)
        .maybeSingle();

      if (error) throw new Error(`구매 기록을 읽지 못했습니다: ${error.message}`);
      if (!data) return null;

      const p = data as PurchaseRow;
      return {
        id: p.id,
        productId: p.product_id as ProductId,
        targetId: p.target_id,
        transactionId: p.transaction_id,
        paidAt: p.paid_at,
        settled: p.settled,
      };
    },

    async recordPurchase(
      productId: ProductId,
      targetId: string,
      transactionId: string | null,
      settled: boolean,
    ): Promise<Purchase> {
      const row = {
        id: newId(randomBytes(6)),
        product_id: productId,
        target_id: targetId,
        transaction_id: transactionId,
        settled,
      };
      // 같은 것을 두 번 사도 기록은 하나만 남는다.
      const { data, error } = await db
        .from("purchases")
        .upsert(row, { onConflict: "product_id,target_id" })
        .select()
        .single();

      if (error) throw new Error(`구매를 기록하지 못했습니다: ${error.message}`);
      const p = data as PurchaseRow;
      return {
        id: p.id,
        productId: p.product_id as ProductId,
        targetId: p.target_id,
        transactionId: p.transaction_id,
        paidAt: p.paid_at,
        settled: p.settled,
      };
    },
  };
}
