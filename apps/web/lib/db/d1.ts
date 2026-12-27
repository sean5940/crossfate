/**
 * Cloudflare D1 저장소.
 *
 * Workers 에 내장된 SQLite 다. 외부 DB 로 나가는 왕복이 없어 빠르고, 무료
 * 한도 안에서 돌며 방치해도 잠들지 않는다. Worker 밖(로컬 `next dev`)에서는
 * 바인딩이 없으므로 파일 저장소로 물러선다. 그 갈림은 `index.ts` 가 한다.
 *
 * D1 은 Worker 에서만 닿는다. 브라우저가 DB 에 닿을 길이 없으므로 공개
 * 열쇠도 행 수준 보안도 필요 없다.
 *
 * 아이디는 웹 표준 crypto 로 만든다. node:crypto 는 workerd 에서 미덥지
 * 않아 쓰지 않는다.
 */

import type { BirthInput } from "@crossfate/engines";
import type { ProductId } from "@crossfate/narrate";

// worker.ts 의 예약 작업도 이 파일을 쓰므로 `@/` 별칭 없이 상대 경로로 가져온다.
import { purgeExpiredGroupStatements } from "../../server/groups/d1-group-statements";
import { deleteWeeklyViewsStatement } from "../../server/metrics/weekly-view-statements";
import type { SmokeMarker } from "../../server/smoke-marker/marker";
import { smokeMarkerInsertStatement } from "../../server/smoke-marker/smoke-marker-store";

import type { MatchWithReadings, Purchase, Store, StoredMatch, StoredReading } from "./types";
import { newId } from "./types";

/** D1 바인딩에서 우리가 쓰는 부분만 추린 모양. 타입 의존성을 줄인다. */
interface D1Result<T> {
  results: T[];
  meta: { changes: number };
}
export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = unknown>(): Promise<T | null>;
  run<T = unknown>(): Promise<D1Result<T>>;
}
export interface D1Database {
  prepare(sql: string): D1PreparedStatement;
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<D1Result<T>[]>;
}

interface ReadingRow {
  id: string;
  nickname: string | null;
  input: string;
  created_at: string;
}
interface MatchRow {
  id: string;
  reading_a: string;
  reading_b: string;
  created_at: string;
}
/** 궁합 한 줄에 두 결과를 붙여 읽은 행이다. */
interface MatchWithReadingsRow {
  id: string;
  created_at: string;
  a_id: string;
  a_nickname: string | null;
  a_input: string;
  a_created_at: string;
  b_id: string;
  b_nickname: string | null;
  b_input: string;
  b_created_at: string;
}
interface PurchaseRow {
  id: string;
  product_id: string;
  target_id: string;
  transaction_id: string | null;
  settled: number;
  paid_at: string;
  amount: number | null;
  payment_id: string | null;
  refunded_at: string | null;
  consented_at: string | null;
  /** 0007 이관 전 DB 에는 칸이 없다. */
  currency?: string | null;
}

function freshId(): string {
  return newId(crypto.getRandomValues(new Uint8Array(6)));
}

function toReading(row: ReadingRow): StoredReading {
  return {
    id: row.id,
    ...(row.nickname ? { nickname: row.nickname } : {}),
    input: JSON.parse(row.input) as BirthInput,
    createdAt: row.created_at,
  };
}

function toMatch(row: MatchRow): StoredMatch {
  return { id: row.id, a: row.reading_a, b: row.reading_b, createdAt: row.created_at };
}

function toPurchase(row: PurchaseRow): Purchase {
  return {
    id: row.id,
    productId: row.product_id as ProductId,
    targetId: row.target_id,
    transactionId: row.transaction_id,
    paidAt: row.paid_at,
    settled: row.settled !== 0,
    amount: row.amount,
    currency: row.currency === "USD" ? "USD" : "KRW",
    paymentId: row.payment_id,
    refundedAt: row.refunded_at,
    consentedAt: row.consented_at,
  };
}

export function d1Store(db: D1Database): Store {
  /** 결과 하나를 쓰는 문장이다. 표지가 있으면 표지 줄도 같은 묶음에 든다. 표지가 실패하면 결과 행도 남지 않는다. */
  function readingWrite(input: BirthInput, nickname?: string, marker?: SmokeMarker | null) {
    const now = new Date();
    const reading: StoredReading = {
      id: freshId(),
      ...(nickname ? { nickname } : {}),
      input,
      createdAt: now.toISOString(),
    };
    const insert = db
      .prepare(
        "insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)",
      )
      .bind(reading.id, nickname ?? null, JSON.stringify(input), reading.createdAt);
    return { reading, insert, marks: marker ? [smokeMarkerInsertStatement(db, reading.id, marker, now)] : [] };
  }

  function matchWrite(a: string, b: string) {
    const match: StoredMatch = { id: freshId(), a, b, createdAt: new Date().toISOString() };
    const write = db
      .prepare(
        "insert into matches (id, reading_a, reading_b, created_at) values (?, ?, ?, ?)",
      )
      .bind(match.id, a, b, match.createdAt);
    return { match, write };
  }

  return {
    kind: "d1",

    async saveReading(input: BirthInput, nickname?: string, marker?: SmokeMarker | null) {
      const { reading, insert, marks } = readingWrite(input, nickname, marker);
      if (marks.length > 0) await db.batch([insert, ...marks]);
      else await insert.run();
      return reading;
    },

    async saveReadingAndMatch(inviterId: string, input: BirthInput, nickname?: string, marker?: SmokeMarker | null) {
      const { reading, insert, marks } = readingWrite(input, nickname, marker);
      const { match, write } = matchWrite(inviterId, reading.id);
      // 궁합 행의 외래키가 결과 행을 가리키므로 결과를 먼저 쓴다. D1 의 묶음은 한 트랜잭션이라 초대한 쪽 결과가 없으면 모두 없던 일이 된다.
      await db.batch([insert, ...marks, write]);
      return { reading, match };
    },

    async getReading(id: string) {
      const row = await db
        .prepare(
          "select id, nickname, input, created_at from readings where id = ?",
        )
        .bind(id)
        .first<ReadingRow>();
      return row ? toReading(row) : null;
    },

    async deleteReading(id: string) {
      // 결과를 지우면 그것을 쓴 궁합도 함께 지운다. 한쪽이 없으면 열리지 않는다.
      // 외래키 cascade 에 기대지 않고 한 묶음으로 직접 지운다. 그 결과의 반응도 같은 묶음이다.
      // 결과와 궁합의 주간 열람 줄도 함께 지운다. 궁합 행이 있어야 줄을 고를 수 있어 먼저 친다.
      const res = await db.batch([
        deleteWeeklyViewsStatement(db, "match", "select id from matches where reading_a = ? or reading_b = ?", [id, id]),
        deleteWeeklyViewsStatement(db, "result", "?", [id]),
        db.prepare("delete from result_reactions where result_id = ?").bind(id),
        db
          .prepare("delete from matches where reading_a = ? or reading_b = ?")
          .bind(id, id),
        db.prepare("delete from readings where id = ?").bind(id),
      ]);
      return (res.at(-1)?.meta.changes ?? 0) > 0;
    },

    async saveMatch(a: string, b: string) {
      const { match, write } = matchWrite(a, b);
      await write.run();
      return match;
    },

    async getMatch(id: string) {
      const row = await db
        .prepare(
          "select id, reading_a, reading_b, created_at from matches where id = ?",
        )
        .bind(id)
        .first<MatchRow>();
      return row ? toMatch(row) : null;
    },

    async listMatchesOf(readingId: string, limit: number) {
      const { results } = await db
        .prepare(
          `select m.id as id, m.created_at as created_at,
             a.id as a_id, a.nickname as a_nickname, a.input as a_input, a.created_at as a_created_at,
             b.id as b_id, b.nickname as b_nickname, b.input as b_input, b.created_at as b_created_at
           from matches m
           join readings a on a.id = m.reading_a
           join readings b on b.id = m.reading_b
           where m.reading_a = ? or m.reading_b = ?
           order by m.created_at desc, m.id desc
           limit ?`,
        )
        .bind(readingId, readingId, limit)
        .run<MatchWithReadingsRow>();
      return results.map(
        (row): MatchWithReadings => ({
          id: row.id,
          createdAt: row.created_at,
          a: toReading({ id: row.a_id, nickname: row.a_nickname, input: row.a_input, created_at: row.a_created_at }),
          b: toReading({ id: row.b_id, nickname: row.b_nickname, input: row.b_input, created_at: row.b_created_at }),
        }),
      );
    },

    async findMatchBetween(a: string, b: string) {
      const row = await db
        .prepare(
          `select id, reading_a, reading_b, created_at from matches
           where (reading_a = ? and reading_b = ?) or (reading_a = ? and reading_b = ?)
           order by created_at desc, id desc
           limit 1`,
        )
        .bind(a, b, b, a)
        .first<MatchRow>();
      return row ? toMatch(row) : null;
    },

    async deleteMatch(id: string) {
      // 결과를 지울 때처럼 열람 줄을 궁합 행보다 먼저 친다.
      await db.batch([
        deleteWeeklyViewsStatement(db, "match", "?", [id]),
        db.prepare("delete from matches where id = ?").bind(id),
      ]);
    },

    async findPurchase(productId: ProductId, targetId: string) {
      const row = await db
        .prepare(
          "select * from purchases where product_id = ? and target_id = ?",
        )
        .bind(productId, targetId)
        .first<PurchaseRow>();
      return row ? toPurchase(row) : null;
    },

    async recordPurchase(
      productId: ProductId,
      targetId: string,
      transactionId: string | null,
      settled: boolean,
      payment?: { amount?: number; paymentId?: string; consentedAt?: string },
    ): Promise<Purchase | null> {
      const id = freshId();
      const paidAt = new Date().toISOString();
      // 같은 것을 두 번 사도 기록은 하나만 남는다. 이미 결제가 붙은 행은 덮지 않는다
      // (where 가 거짓이면 갱신도 returning 도 없다). 결제 아이디가 비어 있던 무료 기간
      // 기록만 결제 기록으로 올라가며 paid_at 도 새로 쓴다.
      // 유일 제약 이름을 SQL 에 쓰지 않으려고 갱신과 삽입을 문장 둘로 나눈다.
      // 각 문장은 한 번에 끝나므로 동시에 온 두 결제도 먼저 넣은 쪽만 남는다.
      let row: PurchaseRow | null;
      try {
        row = await db
          .prepare(
            `update purchases set
               transaction_id = ?,
               settled = ?,
               paid_at = ?,
               amount = ?,
               payment_id = ?,
               consented_at = ?
             where product_id = ? and target_id = ? and payment_id is null
             returning *`,
          )
          .bind(
            transactionId,
            settled ? 1 : 0,
            paidAt,
            payment?.amount ?? null,
            payment?.paymentId ?? null,
            payment?.consentedAt ?? null,
            productId,
            targetId,
          )
          .first<PurchaseRow>();
        if (!row) {
          row = await db
            .prepare(
              `insert into purchases (id, product_id, target_id, transaction_id, settled, paid_at, amount, payment_id, consented_at)
               select ?, ?, ?, ?, ?, ?, ?, ?, ?
               where not exists (select 1 from purchases where product_id = ? and target_id = ?)
               returning *`,
            )
            .bind(
              id,
              productId,
              targetId,
              transactionId,
              settled ? 1 : 0,
              paidAt,
              payment?.amount ?? null,
              payment?.paymentId ?? null,
              payment?.consentedAt ?? null,
              productId,
              targetId,
            )
            .first<PurchaseRow>();
        }
      } catch (error) {
        // 부분 unique 인덱스: 이 결제 아이디가 다른 대상에 이미 붙어 있다.
        if (String(error).includes("UNIQUE constraint failed")) return null;
        throw error;
      }
      if (row) return toPurchase(row);

      // 다른 결제가 먼저 붙어 덮지 않았다. 실제로 남은 행을 돌려준다.
      const current = await db
        .prepare("select * from purchases where product_id = ? and target_id = ?")
        .bind(productId, targetId)
        .first<PurchaseRow>();
      return current ? toPurchase(current) : null;
    },

    async markPurchaseRefunded(paymentId: string, at: string) {
      // 환불 시각이 비어 있는 행만 바꾼다. 이미 환불됐거나 결제 아이디가 없으면
      // 갱신도 returning 도 없다.
      const row = await db
        .prepare(
          "update purchases set refunded_at = ? where payment_id = ? and refunded_at is null returning *",
        )
        .bind(at, paymentId)
        .first<PurchaseRow>();
      if (row) return toPurchase(row);

      // 덮어쓰지 않았다. 이미 환불된 행이 있으면 그 행을, 결제 아이디가 없으면 null 을 돌려준다.
      const current = await db
        .prepare("select * from purchases where payment_id = ?")
        .bind(paymentId)
        .first<PurchaseRow>();
      return current ? toPurchase(current) : null;
    },

    async purgeExpired(readingsBefore: string, purchasesBefore: string) {
      const expired = "select id from readings where created_at < ?";
      // 결과를 지울 때 지우는 그룹 흔적(멤버 자리·남은 그룹 상세·빈 그룹)도 같은 batch 에서 지운다.
      // 결과 행이 남아 있어야 어느 결과가 지울 대상인지 고를 수 있어서 결과 행보다 먼저 친다.
      const groups = purgeExpiredGroupStatements(db, expired, [readingsBefore]);
      // 반응과 주간 열람 줄은 결과 행보다 먼저 지운다. 결과를 지운 뒤에는 만료 여부를 가릴 수 없다.
      const res = await db.batch([
        deleteWeeklyViewsStatement(
          db,
          "match",
          `select id from matches where reading_a in (${expired}) or reading_b in (${expired})`,
          [readingsBefore, readingsBefore],
        ),
        deleteWeeklyViewsStatement(db, "result", expired, [readingsBefore]),
        db
          .prepare(`delete from result_reactions where result_id in (${expired})`)
          .bind(readingsBefore),
        db
          .prepare(
            `delete from matches where reading_a in (${expired}) or reading_b in (${expired})`,
          )
          .bind(readingsBefore, readingsBefore),
        ...groups,
        db.prepare("delete from readings where created_at < ?").bind(readingsBefore),
        db.prepare("delete from purchases where paid_at < ?").bind(purchasesBefore),
      ]);
      // 결과 지우기와 구매 지우기가 끝의 두 문장이다.
      return {
        readings: res.at(-2)?.meta.changes ?? 0,
        purchases: res.at(-1)?.meta.changes ?? 0,
      };
    },
  };
}
