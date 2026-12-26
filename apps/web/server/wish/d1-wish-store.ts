/**
 * 1,000원 소원지 저장소의 D1 구현이다.
 * worker.ts 의 예약 작업도 이 파일을 쓰므로 `@/` 별칭 없이 상대 경로로 가져온다.
 */
import type { D1Database } from "../../lib/db/d1";
import { newId } from "../../lib/db/types";
import { WISH_PRICE, WISH_PRODUCT } from "../../lib/wish/product";
import { onLine } from "./view";
import type { PaidWishStore, WishRecord, WishTarget } from "./wish-store";

interface Row {
  id: string;
  read_key: string;
  payment_id: string;
  whom: number;
  body: string | null;
  open_wanted: number;
  review: WishRecord["review"];
  review_reason: number | null;
  reported_at: string | null;
  link_reported_at: string | null;
  report_checked_at: string | null;
  down_by: WishRecord["downBy"];
  down_reason: number | null;
  prayed: number;
  created_at: string;
  hung_at: string | null;
  paid_at: string | null;
  settled: number | null;
  refunded_at: string | null;
}

const PURCHASE_OF = `p.product_id = '${WISH_PRODUCT}' and p.target_id = bell_paid_wishes.id and p.payment_id = bell_paid_wishes.payment_id`;
const PAID = `exists (select 1 from purchases p where ${PURCHASE_OF} and p.settled = 1 and p.refunded_at is null)`;
const ALIVE = `hung_at is not null and down_by is null and ${PAID}`;
const READ = `select bell_paid_wishes.*, p.paid_at, p.settled, p.refunded_at from bell_paid_wishes left join purchases p on ${PURCHASE_OF}`;
/** 번호 여럿을 JSON 한 값으로 받는다. 새벽 청소가 요청 하나에 쓸 수 있는 질의 수를 아낀다. */
const AMONG = "id in (select value from json_each(?))";
/** 새벽 청소가 지우거나 비워도 되는 줄이다. */
const STALE = "hung_at is null and (created_at <= ? or down_by is not null)";

function toRecord(row: Row): WishRecord {
  return {
    id: row.id,
    key: row.read_key,
    paymentId: row.payment_id,
    whom: row.whom,
    body: row.body,
    openWanted: row.open_wanted === 1,
    review: row.review,
    reviewReason: row.review_reason,
    reportedAt: row.reported_at,
    linkReportedAt: row.link_reported_at,
    reportCheckedAt: row.report_checked_at,
    downBy: row.down_by,
    downReason: row.down_reason,
    prayed: row.prayed,
    createdAt: row.created_at,
    hungAt: row.hung_at,
    purchase: row.paid_at === null ? null : { paidAt: row.paid_at, settled: row.settled === 1, refundedAt: row.refunded_at },
  };
}

/** 가리킨 것의 칸 이름과 값이다. 칸 이름은 두 글자열뿐이라 SQL 에 그대로 넣는다. */
const pointed = (target: WishTarget) => ("id" in target ? { column: "id", value: target.id } : { column: "read_key", value: target.key });

export function createD1PaidWishStore(db: D1Database): PaidWishStore {
  const find = async (column: "id" | "read_key" | "payment_id", value: string) => {
    const row = await db.prepare(`${READ} where bell_paid_wishes.${column} = ?`).bind(value).first<Row>();
    return row ? toRecord(row) : null;
  };
  const change = async (sql: string, ...values: unknown[]) => (await db.prepare(sql).bind(...values).run()).meta.changes;
  const count = async (where: string) => (await db.prepare(`select count(*) as n from bell_paid_wishes where ${where}`).first<{ n: number }>())?.n ?? 0;

  return {
    async start({ id, key, paymentId, whom, body, openWanted, now, since, limit }) {
      const added = await change(
        "insert into bell_paid_wishes (id, read_key, payment_id, whom, body, open_wanted, created_at) select ?, ?, ?, ?, ?, ?, ? " +
          "where (select count(*) from bell_paid_wishes where hung_at is null and created_at > ?) < ?",
        id,
        key,
        paymentId,
        whom,
        body,
        openWanted ? 1 : 0,
        now.toISOString(),
        since.toISOString(),
        limit,
      );
      return added > 0;
    },

    async rewrite(key, { whom, body, openWanted }, now) {
      const changed = await change(
        "update bell_paid_wishes set whom = ?, body = ?, open_wanted = ?, created_at = ? where read_key = ? and hung_at is null and down_by is null " +
          "and not exists (select 1 from purchases p where p.payment_id = bell_paid_wishes.payment_id)",
        whom,
        body,
        openWanted ? 1 : 0,
        now.toISOString(),
        key,
      );
      return changed > 0;
    },

    findByKey: (key) => find("read_key", key),
    findById: (id) => find("id", id),
    findByPayment: (paymentId) => find("payment_id", paymentId),

    async settle({ id, paymentId, transactionId, paidAt, hang }) {
      const purchase = db
        .prepare(
          "insert into purchases (id, product_id, target_id, transaction_id, settled, paid_at, amount, payment_id, consented_at) " +
            `values (?, '${WISH_PRODUCT}', ?, ?, 1, ?, ${WISH_PRICE}, ?, (select created_at from bell_paid_wishes where id = ? and payment_id = ?)) ` +
            "on conflict do nothing",
        )
        .bind(newId(crypto.getRandomValues(new Uint8Array(6))), id, transactionId, paidAt, paymentId, id, paymentId);
      if (hang === null) {
        await purchase.run();
        return;
      }
      await db.batch([
        purchase,
        db
          .prepare(
            "update bell_paid_wishes set hung_at = ?, review = ?, report_checked_at = ? " +
              `where id = ? and payment_id = ? and body = ? and open_wanted = ? and hung_at is null and down_by is null and ${PAID}`,
          )
          .bind(hang.now.toISOString(), hang.review, hang.checkedAt, id, paymentId, hang.body, hang.openWanted ? 1 : 0),
      ]);
    },

    async refund(paymentId, now) {
      await db.batch([
        db.prepare("update purchases set refunded_at = ? where payment_id = ? and refunded_at is null").bind(now.toISOString(), paymentId),
        db.prepare("update bell_paid_wishes set down_by = coalesce(down_by, 'refund'), body = null where payment_id = ?").bind(paymentId),
      ]);
    },

    countWaiting: () => count(`review = 'wait' and ${ALIVE}`),

    async line(limit) {
      const { results } = await db.prepare(`${READ} where ${ALIVE} order by prayed, hung_at, bell_paid_wishes.id limit ?`).bind(limit).run<Row>();
      return results.map((row) => onLine(toRecord(row)));
    },

    async pray(target) {
      const { column, value } = pointed(target);
      const [, read] = await db.batch<{ prayed: number }>([
        db.prepare(`update bell_paid_wishes set prayed = prayed + 1 where ${column} = ? and ${ALIVE}`).bind(value),
        db.prepare(`select prayed from bell_paid_wishes where ${column} = ? and ${ALIVE}`).bind(value),
      ]);
      return read?.results[0]?.prayed ?? null;
    },

    async report(target, now) {
      const { column, value } = pointed(target);
      const mark = "id" in target ? "reported_at" : "link_reported_at";
      const readable = "id" in target ? "and open_wanted = 1 and review = 'ok'" : "";
      const [, read] = await db.batch<{ report_checked_at: string | null }>([
        db.prepare(`update bell_paid_wishes set ${mark} = coalesce(${mark}, ?) where ${column} = ? and ${ALIVE} ${readable}`).bind(now.toISOString(), value),
        db.prepare(`select report_checked_at from bell_paid_wishes where ${column} = ? and ${ALIVE} ${readable}`).bind(value),
      ]);
      const row = read?.results[0];
      return row === undefined ? null : { hidden: row.report_checked_at === null };
    },

    async takeDown(id) {
      return (await change("update bell_paid_wishes set down_by = 'owner', body = null where id = ? and hung_at is not null and down_by is null", id)) > 0;
    },

    async drafts(limit) {
      const { results } = await db
        .prepare("select id, payment_id, created_at from bell_paid_wishes where hung_at is null order by created_at, id limit ?")
        .bind(limit)
        .run<Pick<Row, "id" | "payment_id" | "created_at">>();
      return results.map((row) => ({ id: row.id, paymentId: row.payment_id, createdAt: row.created_at }));
    },

    countDrafts: () => count("hung_at is null"),

    dropDrafts: (ids, before) => change(`delete from bell_paid_wishes where ${STALE} and ${AMONG}`, before.toISOString(), JSON.stringify(ids)),
    blankDrafts: (ids, before) => change(`update bell_paid_wishes set body = null where ${STALE} and ${AMONG}`, before.toISOString(), JSON.stringify(ids)),

    blankRefunded: () =>
      change(
        "update bell_paid_wishes set down_by = coalesce(down_by, 'refund'), body = null where (body is not null or down_by is null) " +
          "and exists (select 1 from purchases p where p.payment_id = bell_paid_wishes.payment_id and p.refunded_at is not null)",
      ),

    async eraseAll() {
      await db.batch([
        db.prepare("delete from bell_paid_wishes where hung_at is not null"),
        db.prepare("update bell_paid_wishes set body = null where body is not null"),
      ]);
    },
  };
}
