// @vitest-environment node
/**
 * `backfill-smoke-markers` 의 wrangler 표지 저장소 어댑터가 보내는 SQL 문장과 CLI 세 모드를 본다.
 * 어댑터 시험은 wrangler 를 부르지 않고 문장을 받아 적는 가짜 `query` 를 넘긴다.
 * CLI 시험은 메모리 D1(`sqliteD1`)과 그 위의 표지 저장소를 넘기고 파일은 맵으로 대신한다.
 */

import { describe, expect, it } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import type { D1Database } from "@/lib/db/d1";
import { createD1SmokeMarkerStore } from "@/server/smoke-marker/smoke-marker-store";

import { createWranglerSmokeMarkerStore, main } from "../backfill-smoke-markers";
import type { BackfillDeps } from "../backfill-smoke-markers";

const RUN_BACKFILL = "backfill-20261115T130000Z";
const RUN_SMOKE = "smoke-20261114T120000Z-a1b2c3";
const NOW = new Date("2026-11-15T22:00:00+09:00");

/** 보낸 문장을 받아 적고 문장마다 준비한 행 목록을 차례로 돌려준다. 준비한 것이 떨어지면 빈 목록이다. */
function fakeD1(...answers: unknown[][]) {
  const sent: string[] = [];
  return {
    sent,
    query: async <Row>(sql: string) => {
      sent.push(sql);
      return (answers.shift() ?? []) as Row[];
    },
  };
}

describe("wrangler 표지 저장소 어댑터", () => {
  it("표지 둘을 더하면 다중 행 insert 한 문장을 보내고 돌아온 행 수를 added 로 낸다", async () => {
    const d1 = fakeD1([{ result_id: "a" }, { result_id: "b" }]);

    const result = await createWranglerSmokeMarkerStore(d1).addMarkers(["a", "b", "a"], RUN_BACKFILL, NOW);

    expect(result).toEqual({ added: 2 });
    expect(d1.sent).toEqual([
      `insert into smoke_markers (result_id, marked_at, run_id) values ('a', '2026-11-15T13:00:00.000Z', '${RUN_BACKFILL}'), ('b', '2026-11-15T13:00:00.000Z', '${RUN_BACKFILL}') on conflict (result_id) do nothing returning result_id;`,
    ]);
  });

  it("아이디 91개를 더하면 90개와 1개로 문장 둘을 보내고 돌아온 행 수의 합을 낸다", async () => {
    const ids = Array.from({ length: 91 }, (_, index) => `r${index}`);
    const d1 = fakeD1(
      ids.slice(0, 89).map((id) => ({ result_id: id })),
      [{ result_id: "r90" }],
    );

    const result = await createWranglerSmokeMarkerStore(d1).addMarkers(ids, RUN_BACKFILL, NOW);

    expect(d1.sent.map((sql) => sql.match(/\('r/g)?.length)).toEqual([90, 1]);
    expect(result).toEqual({ added: 90 });
  });

  it("과거분 표지를 지우면 backfill- 조건을 건 delete 를 보내고 돌아온 아이디만 받은 순서로 removed 에 담는다", async () => {
    const d1 = fakeD1([{ result_id: "w3" }, { result_id: "w1" }]);

    const result = await createWranglerSmokeMarkerStore(d1).removeBackfillMarkers(["w1", "w2", "w3"]);

    expect(d1.sent).toEqual([
      "delete from smoke_markers where result_id in ('w1', 'w2', 'w3') and substr(run_id, 1, 9) = 'backfill-' returning result_id;",
    ]);
    expect(result).toEqual({ removed: ["w1", "w3"] });
  });

  it("작은따옴표가 든 아이디는 겹쳐서 문장에 넣는다", async () => {
    const d1 = fakeD1();

    await createWranglerSmokeMarkerStore(d1).removeBackfillMarkers(["it's"]);

    expect(d1.sent[0]).toContain("in ('it''s')");
  });

  it("실행 아이디 꼴이 틀리면 문장을 보내지 않고 던진다", async () => {
    const d1 = fakeD1();

    await expect(
      createWranglerSmokeMarkerStore(d1).addMarkers(["a"], "x') or 1=1 --", NOW),
    ).rejects.toThrow("실행 아이디");
    expect(d1.sent).toEqual([]);
  });

  it("빈 목록은 어느 쓰기 메서드도 문장을 보내지 않는다", async () => {
    const d1 = fakeD1();
    const store = createWranglerSmokeMarkerStore(d1);

    await expect(store.addMarkers([], RUN_BACKFILL, NOW)).resolves.toEqual({ added: 0 });
    await expect(store.removeBackfillMarkers([])).resolves.toEqual({ removed: [] });
    await expect(store.listMarkers([])).resolves.toEqual([]);
    expect(d1.sent).toEqual([]);
  });

  it("표지를 조회하면 in 목록 select 를 보내고 받은 순서로 표지가 있는 아이디만 낸다", async () => {
    const d1 = fakeD1([
      { result_id: "m1", run_id: RUN_SMOKE },
      { result_id: "w2", run_id: RUN_BACKFILL },
    ]);

    const rows = await createWranglerSmokeMarkerStore(d1).listMarkers(["o1", "w2", "m1", "w2"]);

    expect(d1.sent).toEqual(["select result_id, run_id from smoke_markers where result_id in ('o1', 'w2', 'm1');"]);
    expect(rows).toEqual([
      { resultId: "w2", runId: RUN_BACKFILL },
      { resultId: "m1", runId: RUN_SMOKE },
    ]);
  });
});

async function insertReading(db: D1Database, id: string, createdAt: string): Promise<void> {
  await db
    .prepare("insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)")
    .bind(id, null, "{}", new Date(createdAt).toISOString())
    .run();
}

async function markerRows(db: D1Database): Promise<Array<{ resultId: string; runId: string }>> {
  const res = await db
    .prepare("select result_id, run_id from smoke_markers order by result_id")
    .run<{ result_id: string; run_id: string }>();
  return res.results.map((row) => ({ resultId: row.result_id, runId: row.run_id }));
}

const FROM = "2026-11-01T00:00:00+09:00";
const TO = "2026-11-10T00:00:00+09:00";
const DEPLOYS_TEXT = "# 운영 배포\n\n2026-11-05T10:00:00+09:00\n";

/** 파일 맵과 쓴 파일 기록을 들고, 열려고 하면 던지는 기본 저장소를 가진 deps 를 만든다. */
function cliHarness(db: D1Database | null, files: Record<string, string> = {}) {
  const written: Record<string, string> = {};
  const opened = { db: 0, markers: 0 };
  const deps: BackfillDeps = {
    openDb: () => {
      opened.db += 1;
      if (db === null) throw new Error("DB 를 열면 안 된다");
      return db;
    },
    openMarkerStore: () => {
      opened.markers += 1;
      if (db === null) throw new Error("표지 저장소를 열면 안 된다");
      return createD1SmokeMarkerStore(db);
    },
    readText: async (path) => {
      const text = files[path];
      if (text === undefined) throw new Error(`파일이 없다: ${path}`);
      return text;
    },
    writeText: async (path, text) => {
      written[path] = text;
    },
    now: () => NOW,
  };
  return { deps, written, opened };
}

describe("backfill-smoke-markers 인자 오류", () => {
  it.each([
    ["--remove 를 --apply 와 섞는다", ["--remove", "l.txt", "--apply", "l.txt", "--remote"]],
    ["--remove 를 --from 과 섞는다", ["--remove", "l.txt", "--from", FROM, "--remote"]],
    ["--apply 를 --from 과 섞는다", ["--apply", "l.txt", "--from", FROM, "--remote"]],
    ["--local 도 --remote 도 주지 않는다", ["--apply", "l.txt"]],
    ["--from 에 오프셋이 없다", ["--from", "2026-11-01T00:00:00", "--to", TO, "--deploys", "d.txt", "--remote"]],
    ["--deploys 가 빠졌다", ["--from", FROM, "--to", TO, "--remote"]],
  ])("%s 면 저장소를 열지 않고 사용법 줄로 종료 코드 1 을 낸다", async (_name, argv) => {
    const { deps, opened } = cliHarness(null);

    const result = await main(argv, deps);

    expect(result.exitCode).toBe(1);
    expect(result.lines.some((line) => line.startsWith("사용: node apps/web/scripts/ops/backfill-smoke-markers.ts "))).toBe(
      true,
    );
    expect(opened).toEqual({ db: 0, markers: 0 });
  });
});

describe("backfill-smoke-markers 후보 모드", () => {
  it("배포 파일에 오프셋 없는 줄이 있으면 실패 줄과 종료 코드 1 을 낸다", async () => {
    const { deps } = cliHarness(sqliteD1(), { "d.txt": "2026-11-05T10:00:00\n" });

    const result = await main(["--from", FROM, "--to", TO, "--deploys", "d.txt", "--remote"], deps);

    expect(result.exitCode).toBe(1);
    expect(result.lines).toHaveLength(1);
    expect(result.lines[0]).toMatch(/^실패: .*1번째 줄/);
  });

  it("후보를 내고 --out 으로 후보 목록 파일을 쓰며 표지 표에는 쓰지 않는다", async () => {
    const db = sqliteD1();
    await insertReading(db, "w1", "2026-11-05T10:05:00+09:00");
    await insertReading(db, "o1", "2026-11-05T11:00:00+09:00");
    const { deps, written } = cliHarness(db, { "d.txt": DEPLOYS_TEXT });

    const result = await main(["--from", FROM, "--to", TO, "--deploys", "d.txt", "--out", "c.txt", "--remote"], deps);

    expect(result.exitCode).toBe(0);
    expect(result.lines).toContain("후보 1건");
    expect(written).toEqual({ "c.txt": `# 기간 ${FROM} ~ ${TO}\nw1\n` });
    expect(await markerRows(db)).toEqual([]);
  });
});

describe("backfill-smoke-markers 적용 모드", () => {
  it("--apply 는 목록에 있고 결과 표에도 있는 아이디만 표지하고 더한 수를 끝 JSON 줄에 낸다", async () => {
    const db = sqliteD1();
    await insertReading(db, "w1", "2026-11-05T10:05:00+09:00");
    await insertReading(db, "w2", "2026-11-05T10:06:00+09:00");
    const { deps } = cliHarness(db, { "l.txt": "w1\nghost\n" });

    const result = await main(["--apply", "l.txt", "--remote"], deps);

    expect(result.exitCode).toBe(0);
    expect(JSON.parse(result.lines.at(-1) ?? "{}")).toMatchObject({ listed: 2, skippedMissing: 1, added: 1 });
    expect(await markerRows(db)).toEqual([{ resultId: "w1", runId: RUN_BACKFILL }]);
  });
});

describe("backfill-smoke-markers 빼기 모드", () => {
  it("--remove 는 과거분 표지만 지우고 연기 테스트 표지는 남긴다", async () => {
    const db = sqliteD1();
    const store = createD1SmokeMarkerStore(db);
    await store.addMarkers(["w1"], RUN_BACKFILL, NOW);
    await store.addMarkers(["m1"], RUN_SMOKE, NOW);
    const { deps } = cliHarness(db, { "l.txt": "w1\nm1\n" });

    const result = await main(["--remove", "l.txt", "--remote"], deps);

    expect(result.exitCode).toBe(0);
    expect(JSON.parse(result.lines.at(-1) ?? "{}")).toMatchObject({ removed: 1, removedResultIds: ["w1"] });
    expect(await markerRows(db)).toEqual([{ resultId: "m1", runId: RUN_SMOKE }]);
  });

  it("--remove 가 지운 표지 0건이어도 종료 코드 0 이다", async () => {
    const { deps } = cliHarness(sqliteD1(), { "l.txt": "nobody\n" });

    const result = await main(["--remove", "l.txt", "--remote"], deps);

    expect(result.exitCode).toBe(0);
    expect(JSON.parse(result.lines.at(-1) ?? "{}")).toMatchObject({ listed: 1, removed: 0, skippedUnmarked: ["nobody"] });
  });
});
