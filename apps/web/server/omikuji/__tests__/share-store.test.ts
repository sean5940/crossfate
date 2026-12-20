// @vitest-environment node
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import type { D1Database } from "@/lib/db/d1";
import { sqliteD1, sqliteD1UpTo } from "@/lib/__tests__/sqliteD1";

import { createD1DrawStore } from "../d1-draw-store";
import { isSlipRecord, type DrawStore, type IssueDrawInput } from "../draw-store";
import { createFileDrawStore } from "../file-draw-store";
import { createMemoryDrawStore } from "../memory-draw-store";

const TOKEN = "a".repeat(32);
const ID_A = "AAAAAAAAAAAA";
const ID_B = "BBBBBBBBBBBB";
const ID_C = "CCCCCCCCCCCC";

function input(n: number, overrides: Partial<IssueDrawInput> = {}): IssueDrawInput {
  return {
    drawId: `draw-id-${n}`,
    requestKey: `request-key-${String(n).padStart(8, "0")}`,
    token: TOKEN,
    kstDay: "2026-12-01",
    grade: "botong",
    verseNo: 1,
    issuedAt: new Date("2026-12-01T01:00:00.000Z"),
    ...overrides,
  };
}

/** 값을 차례로 내고 다 쓰면 마지막 값을 되풀이하는 공유 ID 생성기 */
function sequence(...ids: string[]): () => string {
  let next = 0;
  return () => ids[Math.min(next++, ids.length - 1)] as string;
}

const dirs: string[] = [];

afterEach(async () => {
  await Promise.all(dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

const stores: [string, () => Promise<DrawStore>][] = [
  ["D1(sqliteD1)", async () => createD1DrawStore(sqliteD1())],
  [
    "파일",
    async () => {
      const dir = await mkdtemp(join(tmpdir(), "omikuji-share-store-"));
      dirs.push(dir);
      return createFileDrawStore(dir);
    },
  ],
  ["메모리", async () => createMemoryDrawStore()],
];

describe.each(stores)("%s 저장소의 공유 ID", (_name, make) => {
  it("같은 뽑기에 두 번 요청하면 같은 ID 를 받고 공유 행은 1개다", async () => {
    const store = await make();
    await store.issueDraw(input(1));

    const first = await store.ensureShareId("draw-id-1", sequence(ID_A));
    const second = await store.ensureShareId("draw-id-1", sequence(ID_B));

    expect([first, second]).toEqual([ID_A, ID_A]);
    expect(await store.listShareRows()).toHaveLength(1);
  });

  it("같은 뽑기에 동시에 다섯 번 요청해도 모두 같은 ID 이고 공유 행은 1개다", async () => {
    const store = await make();
    await store.issueDraw(input(1));

    const ids = await Promise.all([1, 2, 3, 4, 5].map(() => store.ensureShareId("draw-id-1")));

    expect(new Set(ids).size).toBe(1);
    expect(await store.listShareRows()).toHaveLength(1);
  });

  it("다른 뽑기가 쓴 ID 를 먼저 내는 생성기로 요청하면 겹치지 않는 다음 ID 를 받는다", async () => {
    const store = await make();
    await store.issueDraw(input(1));
    await store.issueDraw(input(2));
    await store.ensureShareId("draw-id-1", sequence(ID_A));

    const second = await store.ensureShareId("draw-id-2", sequence(ID_A, ID_B));

    expect(second).toBe(ID_B);
    expect((await store.listShareRows()).map((row) => row.shareId).sort()).toEqual([ID_A, ID_B]);
  });

  it("생성기가 세 번 모두 쓰인 ID 를 내면 던지고 공유 행을 늘리지 않는다", async () => {
    const store = await make();
    await store.issueDraw(input(1));
    await store.issueDraw(input(2));
    await store.ensureShareId("draw-id-1", sequence(ID_A));

    await expect(store.ensureShareId("draw-id-2", sequence(ID_A))).rejects.toThrow();
    expect(await store.listShareRows()).toHaveLength(1);
  });

  it("공유 ID 로 그 뽑기 행을 읽고 꼴이 틀린 ID 와 없는 ID 는 null 이다", async () => {
    const store = await make();
    await store.issueDraw(input(1, { grade: "daehyung", verseNo: 4 }));
    await store.ensureShareId("draw-id-1", sequence(ID_A));

    const found = await store.findByShareId(ID_A);

    const verseNo = found !== null && !isSlipRecord(found) ? found.verseNo : null;
    expect([found?.drawId, found?.grade, verseNo]).toEqual(["draw-id-1", "daehyung", 4]);
    expect(await store.findByShareId("bad")).toBeNull();
    expect(await store.findByShareId(ID_C)).toBeNull();
  });

  it("공유 ID 를 받은 뒤 새 발급을 해도 공유 행이 그대로 남는다", async () => {
    const store = await make();
    await store.issueDraw(input(1));
    await store.ensureShareId("draw-id-1", sequence(ID_A));

    await store.issueDraw(input(2));

    expect((await store.listShareRows()).map((row) => row.shareId)).toEqual([ID_A]);
    expect((await store.findByShareId(ID_A))?.drawId).toBe("draw-id-1");
  });

  it("보관 기간이 지난 뽑기를 지우면 그 공유 행도 없어지고 남은 뽑기의 공유 행은 그대로다", async () => {
    const store = await make();
    await store.issueDraw(input(1, { issuedAt: new Date("2026-07-01T00:00:00.000Z") }));
    await store.issueDraw(input(2, { issuedAt: new Date("2026-12-01T00:00:00.000Z") }));
    await store.ensureShareId("draw-id-1", sequence(ID_A));
    await store.ensureShareId("draw-id-2", sequence(ID_B));

    const purged = await store.purgeIssuedBefore(new Date("2026-11-01T00:00:00.000Z"));

    expect(purged).toBe(1);
    expect((await store.listShareRows()).map((row) => row.drawId)).toEqual(["draw-id-2"]);
    expect(await store.findByShareId(ID_A)).toBeNull();
    expect((await store.findByShareId(ID_B))?.drawId).toBe("draw-id-2");
  });
});

describe("메모리 저장소의 공유 ID 실패 주입", () => {
  it("꼴이 틀린 ID 는 실패를 걸어 두어도 D1·파일처럼 저장소에 닿지 않고 null 이다", async () => {
    const store = createMemoryDrawStore();
    store.failNext("findByShareId");

    expect(await store.findByShareId("bad")).toBeNull();
    await expect(store.findByShareId("k7Qm2xPa9cZZ")).rejects.toThrow();
  });
});

describe("D1 저장소의 공유 ID 읽기와 이관", () => {
  it("꼴이 틀린 ID 로 읽으면 D1 에 문장을 보내지 않는다", async () => {
    const db = sqliteD1();
    let prepared = 0;
    const counting: D1Database = {
      ...db,
      prepare: (sql) => {
        prepared += 1;
        return db.prepare(sql);
      },
    };

    expect(await createD1DrawStore(counting).findByShareId("bad")).toBeNull();
    expect(prepared).toBe(0);
  });

  it("공유 ID 가 이미 있는 뽑기는 새 행을 넣지 않고 그 값을 낸다", async () => {
    const db = sqliteD1();
    const store = createD1DrawStore(db);
    await store.issueDraw(input(1));
    const first = await store.ensureShareId("draw-id-1");
    const sqls: string[] = [];
    const recording: D1Database = {
      ...db,
      prepare: (sql) => {
        sqls.push(sql);
        return db.prepare(sql);
      },
    };

    expect(await createD1DrawStore(recording).ensureShareId("draw-id-1", () => "k7Qm2xPa9cZZ")).toBe(first);
    expect(sqls.some((sql) => sql.startsWith("insert"))).toBe(false);
  });

  it("공유 표 이관 전(11번까지 적용한 DB)에도 발급은 그대로 된다", async () => {
    const store = createD1DrawStore(sqliteD1UpTo(11));

    const result = await store.issueDraw(input(1));

    expect(result.kind).toBe("issued");
  });
});
