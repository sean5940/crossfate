// @vitest-environment node
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import { d1Store, type D1Database } from "@/lib/db/d1";
import { countingD1 } from "@/test-support/smoke-marker";

const RUN_A = "smoke-20261114T120000Z-a1b2c3";
const INPUT = { date: "1990-05-17" };

interface MarkerRow {
  result_id: string;
  marked_at: string;
  run_id: string;
}

async function markerRows(db: D1Database): Promise<MarkerRow[]> {
  const res = await db.prepare("select result_id, marked_at, run_id from smoke_markers").run<MarkerRow>();
  return res.results;
}

async function readingCount(db: D1Database): Promise<number> {
  const row = await db.prepare("select count(*) as n from readings").first<{ n: number }>();
  return row?.n ?? 0;
}

describe("D1 saveReading 의 표지 쓰기", () => {
  it("표지를 넘기면 결과 행 하나와 표지 행 하나를 batch 한 번으로 쓰고 문장 run 은 부르지 않는다", async () => {
    const raw = sqliteD1();
    const db = countingD1(raw);

    const saved = await d1Store(db).saveReading(INPUT, undefined, { runId: RUN_A });

    expect(db.batchCalls()).toBe(1);
    expect(db.runCalls()).toBe(0);
    expect(await readingCount(raw)).toBe(1);
    expect((await markerRows(raw)).map((row) => [row.result_id, row.run_id])).toEqual([[saved.id, RUN_A]]);
  });

  it("표지의 marked_at 은 결과의 created_at 과 같은 시각이다", async () => {
    const raw = sqliteD1();

    const saved = await d1Store(countingD1(raw)).saveReading(INPUT, undefined, { runId: RUN_A });

    const [marker] = await markerRows(raw);
    const reading = await raw.prepare("select created_at from readings where id = ?").bind(saved.id).first<{ created_at: string }>();
    expect(marker?.marked_at).toBe(reading?.created_at);
    expect(new Date(marker?.marked_at ?? "").getTime()).toBe(new Date(saved.createdAt).getTime());
  });

  it("표지가 없거나 null 이면 batch 는 부르지 않고 run 한 번으로 결과 행만 쓴다", async () => {
    for (const marker of [undefined, null]) {
      const raw = sqliteD1();
      const db = countingD1(raw);

      await d1Store(db).saveReading(INPUT, undefined, marker);

      expect(db.batchCalls()).toBe(0);
      expect(db.runCalls()).toBe(1);
      expect(await readingCount(raw)).toBe(1);
      expect(await markerRows(raw)).toEqual([]);
    }
  });

  it("표지 표가 없어 표지 쓰기가 실패하면 saveReading 은 던지고 결과 행도 남지 않는다", async () => {
    const raw = sqliteD1();
    await raw.prepare("drop table smoke_markers").run();

    await expect(d1Store(countingD1(raw)).saveReading(INPUT, undefined, { runId: RUN_A })).rejects.toThrow();

    expect(await readingCount(raw)).toBe(0);
  });
});

describe("파일 saveReading 의 표지 쓰기", () => {
  const dirs: string[] = [];

  /** `DATA_DIR` 은 모듈을 읽을 때의 cwd 로 정해지므로 cwd 를 임시 폴더로 돌린 뒤 모듈을 새로 읽는다. */
  async function fileModuleIn(): Promise<{ dir: string; files: typeof import("@/lib/db/file") }> {
    const dir = await mkdtemp(path.join(tmpdir(), "save-reading-marker-"));
    dirs.push(dir);
    vi.spyOn(process, "cwd").mockReturnValue(dir);
    vi.resetModules();
    return { dir: path.join(dir, ".data"), files: await import("@/lib/db/file") };
  }

  afterEach(async () => {
    vi.restoreAllMocks();
    vi.resetModules();
    for (const dir of dirs.splice(0)) await rm(dir, { recursive: true, force: true });
  });

  it("표지를 넘기면 결과 하나와 표지 하나가 한 파일에 들어가고 표지 시각은 결과의 createdAt 이다", async () => {
    const { dir, files } = await fileModuleIn();

    const saved = await files.fileStore().saveReading(INPUT, undefined, { runId: RUN_A });

    const stored = await files.loadFileDb(dir);
    expect(Object.keys(stored.readings)).toEqual([saved.id]);
    expect(stored.smokeMarkers).toEqual({ [saved.id]: { markedAt: saved.createdAt, runId: RUN_A } });
  });

  it("표지가 없으면 저장 파일에 smokeMarkers 칸이 생기지 않는다", async () => {
    const { dir, files } = await fileModuleIn();

    await files.fileStore().saveReading(INPUT);

    expect(Object.keys(await files.loadFileDb(dir))).not.toContain("smokeMarkers");
  });
});
