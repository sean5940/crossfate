// @vitest-environment node
/**
 * 표지 점검 인수 시험이다(TC-002·004·005).
 * 끝까지 간 요약과 중단된 요약을 읽어 표지 없는 아이디만 세고 중단 여부를 옮기는지,
 * 시각 창 모드가 시작부터 끝 뒤 15분 미만의 표지 없는 결과만 세는지 본다.
 * 요약 글은 이 파일에 직접 적는다. 연기 테스트 쪽 구현(`scripts/smoke-lib.mjs`)에 기대지 않는다.
 */
import { describe, expect, it, vi } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import { createD1ResultCreatedSource } from "@/server/metrics/result-created-source";
import {
  RUN_WINDOW_TAIL_MS,
  checkSmokeRun,
  checkSmokeWindow,
  formatSmokeRunCheck,
  inRunWindow,
  parseSmokeRunSummary,
} from "@/server/metrics/smoke-run-check";
import { createD1SmokeMarkerStore } from "@/server/smoke-marker/smoke-marker-store";

import { insertReading, tryJson } from "../scripts-smoke-mjs-db/support/shared";
import { RUN_A } from "./support/shared";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 60_000 });

const BASE_URL = "https://smoke-target.test";
const CHECKED_AT = new Date("2026-11-15T21:30:00+09:00");
const MINUTE_MS = 60 * 1000;
const CHECKED_KEYS = [
  "record",
  "mode",
  "runId",
  "aborted",
  "window",
  "checked",
  "missingFromResults",
  "unmarked",
  "unmarkedResultIds",
  "leak",
].sort();

type JsonLine = Record<string, unknown> | null;

const lastJson = (lines: readonly string[]): JsonLine => tryJson(lines.at(-1)) as JsonLine;
const keysOf = (record: JsonLine) => Object.keys(record ?? {}).sort();
const at = (iso: string, plusMs: number) => new Date(new Date(iso).getTime() + plusMs);

/** 결과 r-a·r-b 를 넣고 r-a 에만 표지를 단 뒤 점검에 쓰는 두 집합을 읽는다. */
async function seedTwoResults() {
  const db = sqliteD1();
  const made = new Date("2026-11-15T12:00:00+09:00");
  await insertReading(db, "r-a", made);
  await insertReading(db, "r-b", made);
  const markers = createD1SmokeMarkerStore(db);
  await markers.addMarkers(["r-a"], RUN_A, made);
  const existing = new Set((await createD1ResultCreatedSource(db).listResultsCreated()).map((row) => row.id));
  return { existing, marked: await markers.listMarkedResultIds() };
}

describe("표지 점검", () => {
  it("TC-scripts-smoke-mjs-db-i2-002 끝까지 간 실행 요약을 넣으면 표지 점검이 결과 표에 있고 표지 없는 아이디만 세고 중단 표시를 내지 않는다", async () => {
    const { existing, marked } = await seedTwoResults();
    const text = [
      `{"kind":"smoke_run_start","runId":"${RUN_A}","baseUrl":"${BASE_URL}","startedAt":"2026-11-15T12:00:00.000Z"}`,
      "[1] 랜딩 통과",
      "[2] 결과 화면 통과",
      `{"kind":"smoke_run_summary","runId":"${RUN_A}","baseUrl":"${BASE_URL}","resultIds":["r-a","r-b","r-x"],"unmarkedResultIds":["r-b"],"markerCheck":"ok"}`,
    ].join("\n");

    const summary = parseSmokeRunSummary(text);
    expect(summary.runId, "요약의 실행 아이디(시작 줄이 아니라 요약 줄을 읽었는가)").toBe(RUN_A);
    expect(summary.aborted, "끝까지 간 요약의 중단 표시").toBeUndefined();

    const r = checkSmokeRun(summary, existing, marked);
    expect(r, "점검 결과").toEqual({
      mode: "summary",
      runId: RUN_A,
      aborted: false,
      window: null,
      checked: 3,
      missingFromResults: 1,
      unmarked: 1,
      unmarkedResultIds: ["r-b"],
      leak: "1_2",
    });

    const lines = formatSmokeRunCheck(r, CHECKED_AT);
    expect(lines.filter((line) => line.includes("중단된 실행: 아니오")), "중단 아님 줄 수").toHaveLength(1);
    expect(lines.filter((line) => line.includes("중단된 실행: 예")), "중단됨 줄 수").toHaveLength(0);
    const record = lastJson(lines);
    expect(record, "점검 출력의 마지막 JSON 줄").toEqual({
      record: "smoke_run_checked",
      mode: "summary",
      runId: RUN_A,
      aborted: false,
      window: null,
      checked: 3,
      missingFromResults: 1,
      unmarked: 1,
      unmarkedResultIds: ["r-b"],
      leak: "1_2",
    });
    expect(keysOf(record), "점검 기록의 키").toEqual(CHECKED_KEYS);
    expect(lines.join("\n").includes("1990-05-15"), "출력에 결과 표의 생년월일이 섞였는가").toBe(false);
    expect(lines.join("\n").includes("female"), "출력에 결과 표의 다른 입력 값이 섞였는가").toBe(false);
  });

  it("TC-scripts-smoke-mjs-db-i2-004 부분 요약을 넣으면 표지 점검이 표지 없는 아이디를 세고 중단된 실행이라고 표시한다", async () => {
    const { existing, marked } = await seedTwoResults();
    const summaryLine = (aborted: string) =>
      `{"kind":"smoke_run_summary","runId":"${RUN_A}","baseUrl":"${BASE_URL}","resultIds":["r-a","r-b"],"unmarkedResultIds":null,"markerCheck":"failed","aborted":${aborted}}`;
    const textOf = (aborted: string) => ["[1] 랜딩 통과", summaryLine(aborted)].join("\n");

    const summary = parseSmokeRunSummary(textOf("true"));
    const r = checkSmokeRun(summary, existing, marked);
    expect(r, "점검 결과").toEqual({
      mode: "summary",
      runId: RUN_A,
      aborted: true,
      window: null,
      checked: 2,
      missingFromResults: 0,
      unmarked: 1,
      unmarkedResultIds: ["r-b"],
      leak: "1_2",
    });
    expect(summary.aborted, "부분 요약의 중단 표시").toBe(true);

    const lines = formatSmokeRunCheck(r, CHECKED_AT);
    expect(lines.filter((line) => line.includes("중단된 실행: 예")), "중단됨 줄 수").toHaveLength(1);
    const record = lastJson(lines);
    expect(record, "점검 출력의 마지막 JSON 줄").toMatchObject({
      record: "smoke_run_checked",
      mode: "summary",
      aborted: true,
      unmarked: 1,
      unmarkedResultIds: ["r-b"],
    });
    expect(keysOf(record), "점검 기록의 키").toEqual(CHECKED_KEYS);

    expect(() => parseSmokeRunSummary(textOf("false")), "aborted 가 false 인 요약").toThrow();
    expect(() => parseSmokeRunSummary(textOf('"yes"')), "aborted 가 글자인 요약").toThrow();
  });

  it("TC-scripts-smoke-mjs-db-i2-005 시각 창 모드는 시작부터 끝 뒤 15분 미만의 표지 없는 결과만 센다", async () => {
    expect(RUN_WINDOW_TAIL_MS, "창 끝 뒤 더 보는 시간").toBe(900_000);

    const start = "2026-11-15T10:00:00+09:00";
    const end = "2026-11-15T10:20:00+09:00";
    const window = { from: new Date(start), to: new Date(end) };
    const db = sqliteD1();
    await insertReading(db, "p0", at(start, -1 * MINUTE_MS));
    await insertReading(db, "p1", at(start, 5 * MINUTE_MS));
    await insertReading(db, "p2", at(start, 10 * MINUTE_MS));
    await insertReading(db, "p3", at(end, 10 * MINUTE_MS));
    await insertReading(db, "p4", at(end, 20 * MINUTE_MS));
    const markers = createD1SmokeMarkerStore(db);
    await markers.addMarkers(["p1"], RUN_A, at(start, 5 * MINUTE_MS));
    const results = await createD1ResultCreatedSource(db).listResultsCreated();
    const marked = await markers.listMarkedResultIds();

    const r = checkSmokeWindow(results, marked, window);
    expect(r.mode, "점검 모드").toBe("window");
    expect(r, "창 모드 점검 결과").toEqual({
      mode: "window",
      runId: null,
      aborted: null,
      window,
      checked: 3,
      missingFromResults: 0,
      unmarked: 2,
      unmarkedResultIds: ["p2", "p3"],
      leak: "1_2",
    });
    expect(checkSmokeWindow(results, marked, window, RUN_A), "실행 아이디를 함께 준 점검 결과").toEqual({ ...r, runId: RUN_A });

    const lines = formatSmokeRunCheck(r, new Date("2026-11-15T11:00:00+09:00"));
    expect(lines.filter((line) => line.startsWith("점검 창:")), "점검 창 줄 수").toHaveLength(1);
    expect(lines.filter((line) => line.includes("중단된 실행:")), "중단 여부 줄 수").toHaveLength(0);
    const record = lastJson(lines);
    expect(record, "점검 출력의 마지막 JSON 줄").toEqual({
      record: "smoke_run_checked",
      mode: "window",
      runId: null,
      aborted: null,
      window: { from: "2026-11-15T01:00:00.000Z", to: "2026-11-15T01:20:00.000Z" },
      checked: 3,
      missingFromResults: 0,
      unmarked: 2,
      unmarkedResultIds: ["p2", "p3"],
      leak: "1_2",
    });
    expect(keysOf(record), "점검 기록의 키").toEqual(CHECKED_KEYS);

    const tailEnd = at(end, RUN_WINDOW_TAIL_MS);
    expect(
      [
        inRunWindow(window.from, window),
        inRunWindow(new Date(tailEnd.getTime() - 1), window),
        inRunWindow(tailEnd, window),
        inRunWindow(new Date(window.from.getTime() - 1), window),
      ],
      "경계: 시작 정각·끝 뒤 15분 1밀리초 전·끝 뒤 15분 정각·시작 1밀리초 전",
    ).toEqual([true, true, false, false]);

    expect(() => checkSmokeWindow(results, marked, { from: window.to, to: window.from }), "시작이 끝보다 늦은 창").toThrow();
  });
});
