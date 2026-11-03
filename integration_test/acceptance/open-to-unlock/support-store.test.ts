// @vitest-environment node
/**
 * 인수 테스트가 저장소 시험에 쓰는 도구(sqlite.ts·temp-store.ts)가 약속한 대로 움직이는지 확인하는 파일이다.
 * 감싼 D1 이 ?1 ?2 꼴 자리표시를 받는지, 쓰기 문장만 원문으로 기록하는지,
 * 행을 직접 넣고 읽을 때 paid_at 같은 시각 문자열이 그대로인지, 임시 디렉터리를 만들고 지우는지를 본다.
 * 임시 파일 저장소의 동작은 단언하지 않는다. 구현 task 가 채워도 이 파일이 깨지면 안 되기 때문이다.
 */

import { existsSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";

import { afterEach, describe, expect, it, vi } from "vitest";

import { createRecordingD1, insertPurchaseRow, readPurchaseRow } from "./support/sqlite";
import { createTempFileStore } from "./support/temp-store";

// 임시 저장소 구현이 server-only 를 불러와도 이 파일이 깨지지 않게 env.test.ts 와 같은 형으로 대체한다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));

const PAID_AT = "2026-11-02T10:00:00+09:00";
const REFUNDED_AT = "2026-11-03T10:00:00+09:00";
const PURCHASE = {
  id: "purchase-1",
  product_id: "luck-deep",
  target_id: "luck-subject-a",
  settled: 1,
  paid_at: PAID_AT,
  amount: 9900,
  payment_id: "pay-1",
};

const tempDirs: string[] = [];

const makeTempStore = () => {
  const temp = createTempFileStore();
  tempDirs.push(temp.dir);
  return temp;
};

afterEach(() => {
  for (const dir of tempDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("env: 감싼 D1 의 ?NNN 자리표시", () => {
  it("env: ?1 ?2 자리표시의 update returning 은 처음에는 바뀐 값을 돌려주고 같은 문장을 다시 부르면 null 이다", async () => {
    const { raw, db } = createRecordingD1();
    await insertPurchaseRow(raw, PURCHASE);
    const sql = "update purchases set refunded_at = ?1 where id = ?2 and refunded_at is null returning refunded_at";

    const first = await db.prepare(sql).bind(REFUNDED_AT, "purchase-1").first<{ refunded_at: string }>();
    const again = await db.prepare(sql).bind("2026-11-04T10:00:00+09:00", "purchase-1").first<{ refunded_at: string }>();

    expect(first).toEqual({ refunded_at: REFUNDED_AT });
    expect(again).toBeNull();
  });

  it("env: 번호가 거꾸로 나오고 같은 번호가 두 번 나와도 번호대로 값을 묶는다", async () => {
    const { raw, db } = createRecordingD1();
    await insertPurchaseRow(raw, PURCHASE);
    const sql = "update purchases set refunded_at = ?2, consented_at = ?2 where id = ?1 returning refunded_at, consented_at";

    const row = await db.prepare(sql).bind("purchase-1", REFUNDED_AT).first();

    expect(row).toEqual({ refunded_at: REFUNDED_AT, consented_at: REFUNDED_AT });
  });
});

describe("env: 감싼 D1 의 쓰기 문장 기록", () => {
  it("env: 쓰기 문장은 ?1 이 든 원문 그대로 기록하고 읽기 문장과 감싸지 않은 D1 로 넣은 시드는 기록하지 않는다", async () => {
    const { raw, db, writes } = createRecordingD1();
    await insertPurchaseRow(raw, PURCHASE);
    const update = "update purchases set refunded_at = ?1 where id = ?2";

    await db.prepare("select id from purchases where id = ?1").bind("purchase-1").first();
    await db.prepare(update).bind(REFUNDED_AT, "purchase-1").run();

    expect(writes).toEqual([update]);
  });

  it("env: batch 로 묶어 보낸 쓰기 문장도 문장마다 기록한다", async () => {
    const { db, writes } = createRecordingD1();
    const insert = "insert into purchases (id, product_id, target_id, paid_at) values (?1, ?2, ?3, ?4)";

    await db.batch([
      db.prepare(insert).bind("purchase-1", "luck-deep", "luck-subject-a", PAID_AT),
      db.prepare(insert).bind("purchase-2", "luck-deep", "luck-subject-b", PAID_AT),
    ]);

    expect(writes).toEqual([insert, insert]);
  });
});

describe("env: 구매 행 직접 넣기와 읽기", () => {
  it("env: +09:00 오프셋으로 넣은 paid_at 은 읽을 때 UTC 로 바뀌지 않고 넣은 문자열 그대로다", async () => {
    const { raw } = createRecordingD1();
    await insertPurchaseRow(raw, { ...PURCHASE, paid_at: "2026-12-02T09:30:00+09:00" });

    const row = await readPurchaseRow(raw, "purchase-1");

    expect(row).toMatchObject({ id: "purchase-1", paid_at: "2026-12-02T09:30:00+09:00", settled: 1, amount: 9900 });
  });

  it("env: 없는 id 를 읽으면 null 이다", async () => {
    const { raw } = createRecordingD1();

    const row = await readPurchaseRow(raw, "no-such-purchase");

    expect(row).toBeNull();
  });

  it("env: 칸 이름에 소문자와 밑줄 말고 다른 글자가 있으면 던진다", async () => {
    const { raw } = createRecordingD1();

    const insert = insertPurchaseRow(raw, { ...PURCHASE, paidAt: PAID_AT });

    await expect(insert).rejects.toThrow("칸 이름은 소문자와 밑줄만 쓸 수 있습니다: paidAt");
  });
});

describe("env: 임시 파일 저장소", () => {
  it("env: createTempFileStore 는 시스템 임시 경로 아래에 디렉터리를 만든다", () => {
    const { dir } = makeTempStore();

    expect(dir.startsWith(tmpdir())).toBe(true);
    expect(statSync(dir).isDirectory()).toBe(true);
  });

  it("env: dispose 를 부르면 만든 디렉터리가 사라진다", () => {
    const { dir, dispose } = makeTempStore();

    dispose();

    expect(existsSync(dir)).toBe(false);
  });
});
