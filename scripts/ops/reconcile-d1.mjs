/**
 * 결제 대조의 D1 읽기: 구매 기록의 결제 아이디·상품·대상을 읽는다.
 * 고정된 select 한 문장만 쓰고 사용자 입력은 SQL 에 넣지 않는다.
 */

import { readFile as defaultReadFile } from "node:fs/promises";

import { parseWranglerResults } from "./refund-adapters.mjs";

export const LIST_PURCHASES_SQL =
  "select payment_id, product_id, target_id, refunded_at from purchases where payment_id is not null;";

// 열 이름이 바뀌었거나 출력 모양이 다르면 포트원 결제가 전부 D1 에 없다고 보고되므로 대조 전에 막는다.
function assertRows(rows) {
  for (const row of rows) {
    if (typeof row?.payment_id !== "string") throw new Error("D1 구매 기록 행에 결제 아이디가 없다.");
  }
  return rows;
}

/** @param {{ query: (sql: string) => Promise<object[]> }} d1 createWranglerD1 이 돌려주는 객체 */
export async function readD1RowsViaWrangler(d1) {
  return assertRows(await d1.query(LIST_PURCHASES_SQL));
}

/** wrangler d1 execute --json 의 출력을 저장해 둔 파일에서 같은 행을 읽는다. */
export async function readD1RowsFromFile(path, readFile = defaultReadFile) {
  return assertRows(parseWranglerResults(await readFile(path, "utf8")));
}
