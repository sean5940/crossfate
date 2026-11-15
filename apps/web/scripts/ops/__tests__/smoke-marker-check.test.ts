// @vitest-environment node
/**
 * `smoke-marker-check` CLI 의 두 모드(요약·시각 창)와 인자 오류의 종료 코드를 본다.
 * 메모리 D1(`sqliteD1`)을 넘기고 요약 파일은 맵으로 대신한다. 저장소에는 쓰지 않는다.
 */

import { describe, expect, it } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import type { D1Database } from "@/lib/db/d1";
import { createD1SmokeMarkerStore } from "@/server/smoke-marker/smoke-marker-store";

import { main } from "../smoke-marker-check";
import type { SmokeMarkerCheckCliDeps } from "../smoke-marker-check";

const RUN_A = "smoke-20261115T010000Z-a1b2c3";
const NOW = new Date("2026-11-15T21:30:00+09:00");
const BASE_URL = "https://smoke-target.test";

async function insertReading(db: D1Database, id: string, createdAt: string): Promise<void> {
  await db
    .prepare("insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)")
    .bind(id, null, "{}", new Date(createdAt).toISOString())
    .run();
}

function summaryLine(resultIds: string[], extra = ""): string {
  return `{"kind":"smoke_run_summary","runId":"${RUN_A}","baseUrl":"${BASE_URL}","resultIds":${JSON.stringify(resultIds)},"unmarkedResultIds":[],"markerCheck":"ok"${extra}}`;
}

/** r-a·r-b 를 10:05 에 만들고 r-a 에만 표지를 단 DB 와 그 DB 를 여는 의존성이다. */
async function harness(files: Record<string, string> = {}) {
  const db = sqliteD1();
  await insertReading(db, "r-a", "2026-11-15T10:05:00+09:00");
  await insertReading(db, "r-b", "2026-11-15T10:06:00+09:00");
  await createD1SmokeMarkerStore(db).addMarkers(["r-a"], RUN_A, new Date("2026-11-15T10:05:00+09:00"));
  const opened: string[] = [];
  const deps: SmokeMarkerCheckCliDeps = {
    openDb: (target, env) => {
      opened.push(`${target}:${env ?? "-"}`);
      return db;
    },
    readText: async (path) => {
      const text = files[path];
      if (text === undefined) throw new Error(`파일 없음: ${path}`);
      return text;
    },
    now: () => NOW,
  };
  return { deps, opened };
}

const lastRecord = (lines: string[]) => JSON.parse(lines.at(-1) ?? "null") as Record<string, unknown>;

describe("smoke-marker-check 요약 모드", () => {
  it("표지 없는 결과가 하나 있으면 종료 코드 2 이고 마지막 줄이 요약 모드 기록이다", async () => {
    const text = ['{"kind":"smoke_run_start","runId":"x","baseUrl":"y","startedAt":"z"}', summaryLine(["r-a", "r-b"])].join("\n");
    const { deps, opened } = await harness({ "run.txt": text });

    const result = await main(["--summary", "run.txt", "--remote", "--env", "dev"], deps);

    expect(result.exitCode).toBe(2);
    expect(opened).toEqual(["remote:dev"]);
    expect(result.lines).toContain("중단된 실행: 아니오");
    expect(lastRecord(result.lines)).toMatchObject({ record: "smoke_run_checked", mode: "summary", runId: RUN_A, unmarkedResultIds: ["r-b"] });
  });

  it("표지 없는 결과가 없으면 종료 코드 0 이고 중단 요약이면 중단 줄이 예다", async () => {
    const { deps } = await harness({ "run.txt": summaryLine(["r-a"], ',"aborted":true') });

    const result = await main(["--summary", "run.txt", "--local"], deps);

    expect(result.exitCode).toBe(0);
    expect(result.lines).toContain("중단된 실행: 예");
    expect(lastRecord(result.lines)).toMatchObject({ aborted: true, unmarked: 0, leak: "none" });
  });

  it("요약 줄이 없으면 저장소를 열지 않고 종료 코드 1 이다", async () => {
    const { deps, opened } = await harness({ "run.txt": "[1] 랜딩 통과\n" });

    const result = await main(["--summary", "run.txt", "--remote"], deps);

    expect(result.exitCode).toBe(1);
    expect(result.lines[0]).toMatch(/^실패: /);
    expect(opened).toEqual([]);
  });

  it("요약 파일을 읽지 못하면 종료 코드 1 이다", async () => {
    const { deps } = await harness();
    const result = await main(["--summary", "none.txt", "--remote"], deps);
    expect(result.exitCode).toBe(1);
  });
});

describe("smoke-marker-check 시각 창 모드", () => {
  it("창 안의 표지 없는 결과가 있으면 종료 코드 2 이고 실행 아이디를 기록에 싣는다", async () => {
    const { deps } = await harness();

    const result = await main(
      ["--window", "--from", "2026-11-15T10:00:00+09:00", "--to", "2026-11-15T10:20:00+09:00", "--run-id", RUN_A, "--remote"],
      deps,
    );

    expect(result.exitCode).toBe(2);
    expect(result.lines.filter((line) => line.startsWith("점검 창:"))).toHaveLength(1);
    expect(lastRecord(result.lines)).toEqual({
      record: "smoke_run_checked",
      mode: "window",
      runId: RUN_A,
      aborted: null,
      window: { from: "2026-11-15T01:00:00.000Z", to: "2026-11-15T01:20:00.000Z" },
      checked: 2,
      missingFromResults: 0,
      unmarked: 1,
      unmarkedResultIds: ["r-b"],
      leak: "1_2",
    });
  });

  it("창 안에 표지 없는 결과가 없으면 종료 코드 0 이고 실행 아이디는 null 이다", async () => {
    const { deps } = await harness();

    const result = await main(["--window", "--from", "2026-11-15T09:00:00+09:00", "--to", "2026-11-15T09:30:00+09:00", "--local"], deps);

    expect(result.exitCode).toBe(0);
    expect(lastRecord(result.lines)).toMatchObject({ mode: "window", runId: null, checked: 0, unmarked: 0 });
  });
});

describe("smoke-marker-check 인자 오류", () => {
  const FROM = "2026-11-15T10:00:00+09:00";
  const TO = "2026-11-15T10:20:00+09:00";

  it.each([
    ["두 모드를 섞음", ["--summary", "run.txt", "--window", "--from", FROM, "--to", TO, "--remote"]],
    ["요약 모드에 시각 인자", ["--summary", "run.txt", "--from", FROM, "--remote"]],
    ["두 모드 모두 없음", ["--remote"]],
    ["창 모드에 끝이 없음", ["--window", "--from", FROM, "--remote"]],
    ["오프셋 없는 시작", ["--window", "--from", "2026-11-15T10:00:00", "--to", TO, "--remote"]],
    ["오프셋 없는 끝", ["--window", "--from", FROM, "--to", "2026-11-15T10:20:00", "--remote"]],
    ["시작이 끝보다 늦음", ["--window", "--from", TO, "--to", FROM, "--remote"]],
    ["실행 아이디 꼴이 틀림", ["--window", "--from", FROM, "--to", TO, "--run-id", "run 1/x", "--remote"]],
    ["--window 없이 시각만", ["--from", FROM, "--to", TO, "--remote"]],
    ["대상 없음", ["--summary", "run.txt"]],
    ["대상 둘", ["--summary", "run.txt", "--local", "--remote"]],
    ["모르는 인자", ["--summary", "run.txt", "--remote", "--apply"]],
  ])("%s 이면 저장소를 열지 않고 종료 코드 1 에 사용법을 붙인다", async (_name, argv) => {
    const { deps, opened } = await harness({ "run.txt": summaryLine(["r-a"]) });

    const result = await main(argv, deps);

    expect(result.exitCode).toBe(1);
    expect(opened).toEqual([]);
    expect(result.lines.some((line) => line.startsWith("사용:"))).toBe(true);
  });
});
