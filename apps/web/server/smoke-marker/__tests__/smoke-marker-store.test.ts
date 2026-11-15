// @vitest-environment node
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import { d1Store, type D1Database } from "@/lib/db/d1";
import { loadFileDb, saveFileDb } from "@/lib/db/file";

import {
  createD1SmokeMarkerStore,
  createFileSmokeMarkerStore,
  smokeMarkerInsertStatement,
} from "../smoke-marker-store";

const RUN_A = "smoke-20261114T120000Z-a1b2c3";
const RUN_B = "smoke-20261114T130000Z-d4e5f6";
const NOW_A = new Date("2026-11-14T12:00:00Z");
const NOW_B = new Date("2026-11-14T13:00:00Z");

interface MarkerRow {
  result_id: string;
  marked_at: string;
  run_id: string;
}

async function markerRows(db: D1Database): Promise<MarkerRow[]> {
  const res = await db
    .prepare("select result_id, marked_at, run_id from smoke_markers order by result_id")
    .run<MarkerRow>();
  return res.results;
}

/** batch 호출 수를 세는 얇은 포장이다. 시험 도움 모듈의 `countingD1` 이 생기기 전까지 이 파일 안에서만 쓴다. */
function withBatchSpy(db: D1Database) {
  const batch = vi.fn(db.batch.bind(db)) as unknown as D1Database["batch"] & ReturnType<typeof vi.fn>;
  return { db: { prepare: db.prepare.bind(db), batch } as D1Database, batch };
}

describe("D1 표지 저장소", () => {
  it("표지 둘을 더하면 added 가 2 이고 행마다 now 의 UTC ISO 시각과 실행 아이디가 남는다", async () => {
    const db = sqliteD1();

    const result = await createD1SmokeMarkerStore(db).addMarkers(["a", "b"], RUN_A, NOW_A);

    expect(result).toEqual({ added: 2 });
    expect(await markerRows(db)).toEqual([
      { result_id: "a", marked_at: "2026-11-14T12:00:00.000Z", run_id: RUN_A },
      { result_id: "b", marked_at: "2026-11-14T12:00:00.000Z", run_id: RUN_A },
    ]);
  });

  it("이미 표지가 있는 아이디를 다른 실행 아이디로 다시 더하면 added 가 0 이고 처음 행이 그대로다", async () => {
    const db = sqliteD1();
    const store = createD1SmokeMarkerStore(db);
    await store.addMarkers(["a", "b"], RUN_A, NOW_A);

    const again = await store.addMarkers(["a", "b"], RUN_B, NOW_B);

    expect(again).toEqual({ added: 0 });
    expect(await markerRows(db)).toEqual([
      { result_id: "a", marked_at: "2026-11-14T12:00:00.000Z", run_id: RUN_A },
      { result_id: "b", marked_at: "2026-11-14T12:00:00.000Z", run_id: RUN_A },
    ]);
  });

  it("같은 아이디가 한 목록에 두 번 있으면 한 행만 더한다", async () => {
    const db = sqliteD1();

    const result = await createD1SmokeMarkerStore(db).addMarkers(["a", "a"], RUN_A, NOW_A);

    expect(result).toEqual({ added: 1 });
    expect(await markerRows(db)).toHaveLength(1);
  });

  it("빈 목록을 더하면 added 가 0 이고 쓰기 묶음을 부르지 않는다", async () => {
    const { db, batch } = withBatchSpy(sqliteD1());

    const result = await createD1SmokeMarkerStore(db).addMarkers([], RUN_A, NOW_A);

    expect(result).toEqual({ added: 0 });
    expect(batch).not.toHaveBeenCalled();
  });

  it("아이디 셋을 더하면 쓰기 묶음을 한 번만 부른다", async () => {
    const { db, batch } = withBatchSpy(sqliteD1());

    await createD1SmokeMarkerStore(db).addMarkers(["a", "b", "c"], RUN_A, NOW_A);

    expect(batch).toHaveBeenCalledTimes(1);
  });

  it("표지가 없는 아이디만 받은 순서대로 낸다", async () => {
    const db = sqliteD1();
    const store = createD1SmokeMarkerStore(db);
    await store.addMarkers(["a"], RUN_A, NOW_A);

    expect(await store.findUnmarked(["c", "a", "b"])).toEqual(["c", "b"]);
  });

  it("빈 목록을 물으면 빈 목록을 낸다", async () => {
    expect(await createD1SmokeMarkerStore(sqliteD1()).findUnmarked([])).toEqual([]);
  });

  it("같은 아이디를 여러 번 물으면 첫 등장만 남긴다", async () => {
    const store = createD1SmokeMarkerStore(sqliteD1());

    expect(await store.findUnmarked(["b", "a", "b", "c", "a"])).toEqual(["b", "a", "c"]);
  });

  it("190개를 물으면 한 번에 묶는 수를 넘겨도 표지 있는 것만 빠지고 받은 순서가 그대로다", async () => {
    const store = createD1SmokeMarkerStore(sqliteD1());
    const ids = Array.from({ length: 190 }, (_, index) => `r${String(index).padStart(3, "0")}`);
    // 90개 단위로 끊는 경계의 양옆(89·90)과 끝 조각(180)에 표지를 둔다.
    const marked = ["r089", "r090", "r180"];
    await store.addMarkers(marked, RUN_A, NOW_A);

    const unmarked = await store.findUnmarked(ids);

    expect(unmarked).toEqual(ids.filter((id) => !marked.includes(id)));
    expect(unmarked).toHaveLength(187);
  });

  it("표지가 든 아이디 전부를 집합으로 낸다", async () => {
    const store = createD1SmokeMarkerStore(sqliteD1());
    await store.addMarkers(["a", "b"], RUN_A, NOW_A);

    expect(await store.listMarkedResultIds()).toEqual(new Set(["a", "b"]));
  });

  it("결과를 지워도 그 결과의 표지 행은 남는다", async () => {
    const db = sqliteD1();
    const saved = await d1Store(db).saveReading({ date: "1990-05-17" });
    await createD1SmokeMarkerStore(db).addMarkers([saved.id], RUN_A, NOW_A);

    const deleted = await d1Store(db).deleteReading(saved.id);

    expect(deleted).toBe(true);
    expect((await markerRows(db)).map((row) => row.result_id)).toEqual([saved.id]);
  });

  it("표지 insert 문장을 결과 insert 와 한 묶음에 넣으면 두 행이 함께 생긴다", async () => {
    const db = sqliteD1();

    await db.batch([
      db
        .prepare("insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)")
        .bind("r1", null, "{}", NOW_A.toISOString()),
      smokeMarkerInsertStatement(db, "r1", { runId: RUN_A }, NOW_A),
    ]);

    expect(await markerRows(db)).toEqual([
      { result_id: "r1", marked_at: NOW_A.toISOString(), run_id: RUN_A },
    ]);
    const reading = await db.prepare("select id from readings where id = ?").bind("r1").first();
    expect(reading).toEqual({ id: "r1" });
  });
});

describe("파일 표지 저장소", () => {
  const dirs: string[] = [];
  async function tempDir(): Promise<string> {
    const dir = await mkdtemp(path.join(tmpdir(), "smoke-marker-"));
    dirs.push(dir);
    return dir;
  }
  afterEach(async () => {
    for (const dir of dirs.splice(0)) await rm(dir, { recursive: true, force: true });
  });

  it("저장 파일이 없으면 표지 집합이 비고 물은 아이디가 모두 표지 없음으로 나온다", async () => {
    const store = createFileSmokeMarkerStore(await tempDir());

    expect(await store.listMarkedResultIds()).toEqual(new Set());
    expect(await store.findUnmarked(["a", "b"])).toEqual(["a", "b"]);
  });

  it("표지 칸이 없는 옛 저장 파일은 표지 집합이 비고 물은 아이디가 모두 표지 없음으로 나온다", async () => {
    const dir = await tempDir();
    await writeFile(path.join(dir, "store.json"), JSON.stringify({ readings: {}, matches: {}, purchases: {} }));
    const store = createFileSmokeMarkerStore(dir);

    expect(await store.listMarkedResultIds()).toEqual(new Set());
    expect(await store.findUnmarked(["a", "b"])).toEqual(["a", "b"]);
  });

  it("표지를 더하면 added 와 행 값이 D1 구현과 같고 다시 더하면 처음 행이 그대로다", async () => {
    const dir = await tempDir();
    const store = createFileSmokeMarkerStore(dir);

    expect(await store.addMarkers(["a", "b", "a"], RUN_A, NOW_A)).toEqual({ added: 2 });
    expect(await store.addMarkers(["a"], RUN_B, NOW_B)).toEqual({ added: 0 });

    expect((await loadFileDb(dir)).smokeMarkers).toEqual({
      a: { markedAt: "2026-11-14T12:00:00.000Z", runId: RUN_A },
      b: { markedAt: "2026-11-14T12:00:00.000Z", runId: RUN_A },
    });
    expect(await store.findUnmarked(["c", "a"])).toEqual(["c"]);
  });

  it("표지를 더한 파일을 읽어 다시 저장해도 표지와 기존 결과가 남는다", async () => {
    const dir = await tempDir();
    const reading = { id: "r1", input: { date: "1990-05-17" }, createdAt: NOW_A.toISOString() };
    await saveFileDb({ readings: { r1: reading }, matches: {}, purchases: {}, reactions: [] }, dir);
    await createFileSmokeMarkerStore(dir).addMarkers(["r1"], RUN_A, NOW_A);

    await saveFileDb(await loadFileDb(dir), dir);

    const after = await loadFileDb(dir);
    expect(after.smokeMarkers).toEqual({ r1: { markedAt: NOW_A.toISOString(), runId: RUN_A } });
    expect(after.readings).toEqual({ r1: reading });
  });

  it("표지 칸이 없는 파일은 읽어 다시 저장해도 표지 칸이 새로 생기지 않는다", async () => {
    const dir = await tempDir();
    await saveFileDb({ readings: {}, matches: {}, purchases: {}, reactions: [] }, dir);

    await saveFileDb(await loadFileDb(dir), dir);

    expect(Object.keys(await loadFileDb(dir))).not.toContain("smokeMarkers");
  });
});
