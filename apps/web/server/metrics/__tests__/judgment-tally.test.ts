// @vitest-environment node
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import type { D1Database } from "@/lib/db/d1";
import { saveFileDb } from "@/lib/db/file";
import type { Purchase } from "@/lib/db/types";
import { main } from "@/scripts/ops/age-judgment-tally";
import { createReadonlyD1 } from "@/scripts/ops/ops-readonly-d1";
import {
  CHILD_AGE_LIMIT,
  PAYMENT_START_ROW_PRODUCTS,
  computeJudgmentTally,
  formatJudgmentTally,
} from "@/server/metrics/judgment-tally";
import { createD1JudgmentTallySource, createFileJudgmentTallySource } from "@/server/metrics/judgment-tally-source";
import type { PersonalResultBirthRow } from "@/server/metrics/judgment-tally-source";
import { parsePeriod } from "@/server/metrics/period";
import { writeDatabase } from "@/server/groups/file-group-db";

const S = "2026-11-01T00:00:00+09:00";
const E = "2026-12-01T00:00:00+09:00";
const period = parsePeriod(S, E);
const CREATED = "2026-11-03T12:00:00+09:00";

function row(id: string, birthDate: string, createdAt: string): PersonalResultBirthRow {
  return { id, birthDate, createdAt: new Date(createdAt) };
}

describe("판정 집계 계산", () => {
  it("judgment tally counts", () => {
    const results = [
      row("adult", "1996-05-17", "2026-11-10T12:00:00+09:00"),
      row("child", "2012-11-16", "2026-11-15T12:00:00+09:00"),
      // 생일 당일 KST 00:30 은 만 14세다. UTC 날짜(전날)로 세면 13세로 틀린다.
      row("birthday", "2012-11-18", "2026-11-18T00:30:00+09:00"),
      // 생일 전날 KST 23:59 는 만 13세다.
      row("eve", "2012-11-19", "2026-11-18T23:59:00+09:00"),
      row("at-start", "2012-11-20", S),
      row("at-end", "2012-11-20", E),
      row("before-start", "2012-11-20", "2026-10-31T23:59:59+09:00"),
      row("marked", "2012-11-16", "2026-11-15T12:00:00+09:00"),
    ];
    const marked = new Set(["marked"]);
    const paymentStarts = [
      { product: "luck-deep", targetId: "child" },
      { product: "luck-deep", targetId: "child" },
      { product: "year-deep", targetId: "child" },
      { product: "year-deep", targetId: "adult" },
      { product: "match-deep", targetId: "eve" },
      { product: "luck-deep", targetId: "marked" },
    ];

    const measured = computeJudgmentTally({ results, paymentStarts, marked, paymentStartMeasurable: true }, period);
    expect(CHILD_AGE_LIMIT).toBe(14);
    // 개인 결과: 표지 붙은 것과 기간 밖(끝 시각 포함)을 뺀 5건. 만 14세 미만: child·eve·at-start.
    expect({
      personalResults: measured.personalResults,
      childResults: measured.childResults,
      childResultsWithPaymentStart: measured.childResultsWithPaymentStart,
    }).toEqual({ personalResults: 5, childResults: 3, childResultsWithPaymentStart: 1 });

    const unmeasured = computeJudgmentTally({ results, paymentStarts, marked, paymentStartMeasurable: false }, period);
    expect(unmeasured.childResultsWithPaymentStart).toBeNull();
    expect(unmeasured.childResults).toBe(3);
  });

  it("judgment tally output has period and three numbers only", () => {
    const secret = row("secret-result-id", "2012-11-16", "2026-11-15T12:00:00+09:00");
    const tally = computeJudgmentTally(
      { results: [secret], paymentStarts: [], marked: new Set(), paymentStartMeasurable: false },
      period,
    );
    const lines = formatJudgmentTally(tally);

    expect(lines.slice(0, 4)).toEqual([`기간 ${S} ~ ${E}`, "개인 결과 1", "만 14세 미만 결과 1", "결제 시작이 있는 만 14세 미만 결과 잴 수 없음"]);
    expect(lines).toHaveLength(5);
    const json = JSON.parse(lines[4] ?? "null") as Record<string, unknown>;
    expect(Object.keys(json).sort()).toEqual(["childResults", "childResultsWithPaymentStart", "from", "personalResults", "record", "to"]);
    expect(json).toEqual({
      record: "judgment_tally",
      from: S,
      to: E,
      personalResults: 1,
      childResults: 1,
      childResultsWithPaymentStart: null,
    });
    const output = lines.join("\n");
    expect(["secret-result-id", "2012-11-16", "20121116", "2012.11.16"].filter((needle) => output.includes(needle))).toEqual([]);

    const measured = formatJudgmentTally({ ...tally, childResultsWithPaymentStart: 1 });
    expect(measured[3]).toBe("결제 시작이 있는 만 14세 미만 결과 1");
    expect((JSON.parse(measured[4] ?? "null") as Record<string, unknown>).childResultsWithPaymentStart).toBe(1);
  });

  it("judgment tally does not count future birth dates as child", () => {
    const results = [
      row("adult", "1996-05-17", "2026-11-10T12:00:00+09:00"),
      row("child", "2012-11-16", "2026-11-15T12:00:00+09:00"),
    ];
    const paymentStarts = [{ product: "luck-deep", targetId: "child" }];
    const base = computeJudgmentTally(
      { results, paymentStarts, marked: new Set(), paymentStartMeasurable: true },
      period,
    );

    // 만든 시각의 KST 날짜(11-15)보다 하루 뒤 생년월일이다. KST 자정 직후라 UTC 날짜로는 11-14 다.
    const future = row("future", "2026-11-16", "2026-11-15T00:30:00+09:00");
    const withFuture = computeJudgmentTally(
      {
        results: [...results, future],
        paymentStarts: [...paymentStarts, { product: "year-deep", targetId: "future" }],
        marked: new Set(),
        paymentStartMeasurable: true,
      },
      period,
    );

    expect(withFuture.personalResults).toBe(base.personalResults + 1);
    expect(withFuture.childResults).toBe(base.childResults);
    expect(withFuture.childResultsWithPaymentStart).toBe(base.childResultsWithPaymentStart);
  });
});

async function insertReading(db: D1Database, id: string, birthDate: string | null): Promise<void> {
  const input = birthDate === null ? "{}" : JSON.stringify({ date: birthDate });
  await db
    .prepare("insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)")
    .bind(id, null, input, CREATED)
    .run();
}

/**
 * 개인 결과 셋(adult·child·creator)과 궁합 상대(partner)와 그룹 참여 결과(joined)를 넣는다.
 * 그룹을 연 사람(creator)의 멤버 행은 `join_request_id` 가 비어 있다.
 */
async function seedD1(db: D1Database): Promise<void> {
  await insertReading(db, "adult", "1996-05-17");
  await insertReading(db, "child", "2012-11-16");
  await insertReading(db, "partner", "2012-11-13");
  await insertReading(db, "joined", "2012-11-14");
  await insertReading(db, "creator", "1990-01-01");
  await db.prepare("insert into matches (id, reading_a, reading_b, created_at) values ('m1', 'adult', 'partner', ?)").bind(CREATED).run();
  const member = "insert into work_group_members (group_id, result_id, member_no, joined_at, join_request_id) values ('g1', ?, ?, ?, ?)";
  await db.prepare(member).bind("creator", 1, CREATED, null).run();
  await db.prepare(member).bind("joined", 2, CREATED, "req-1").run();
  await db.prepare("insert into smoke_markers (result_id, marked_at, run_id) values ('child', ?, 'run-1')").bind(CREATED).run();
  const purchase = "insert into purchases (id, product_id, target_id, settled, paid_at) values (?, ?, ?, ?, ?)";
  await db.prepare(purchase).bind("p1", "luck-deep", "child", 0, CREATED).run();
  await db.prepare(purchase).bind("p2", "year-deep", "adult", 0, CREATED).run();
  await db.prepare(purchase).bind("p3", "match-deep", "m1", 1, CREATED).run();
}

/** 모든 사용자 표의 행 값이다. */
async function tableSnapshot(db: D1Database): Promise<Record<string, unknown[]>> {
  const tables = await db
    .prepare("select name from sqlite_master where type = 'table' and substr(name, 1, 7) <> 'sqlite_' order by name")
    .run<{ name: string }>();
  const out: Record<string, unknown[]> = {};
  for (const { name } of tables.results) out[name] = (await db.prepare(`select * from "${name}" order by rowid`).run()).results;
  return out;
}

function fileSeed(): Parameters<typeof saveFileDb>[0] {
  const reading = (id: string, date: string) => ({ id, input: { date }, createdAt: CREATED });
  // 기간 상품(year-deep)의 구매도 같은 store.json 에 들어가지만 `ProductId` 에는 없어서 칸 타입으로 맞춘다.
  const purchase = (id: string, productId: string, targetId: string): Purchase => ({
    id,
    productId: productId as Purchase["productId"],
    targetId,
    transactionId: null,
    paidAt: CREATED,
    settled: false,
    amount: null,
    paymentId: null,
    refundedAt: null,
    consentedAt: null,
  });
  return {
    readings: {
      adult: reading("adult", "1996-05-17"),
      child: reading("child", "2012-11-16"),
      partner: reading("partner", "2012-11-13"),
      joined: reading("joined", "2012-11-14"),
      creator: reading("creator", "1990-01-01"),
    },
    matches: { m1: { id: "m1", a: "adult", b: "partner", createdAt: CREATED } },
    purchases: {
      a: purchase("p1", "luck-deep", "child"),
      b: purchase("p2", "year-deep", "adult"),
      c: purchase("p3", "match-deep", "m1"),
    },
    reactions: [],
    smokeMarkers: { child: { markedAt: CREATED, runId: "run-1" } },
  };
}

async function seedFiles(dir: string): Promise<void> {
  await saveFileDb(fileSeed(), dir);
  const member = (resultId: string, memberNo: number, requestId: string | null) => ({
    groupId: "g1",
    resultId,
    memberNo,
    joinedAt: CREATED,
    requestId,
  });
  writeDatabase(dir, { groups: [], members: [member("creator", 1, null), member("joined", 2, "req-1")], panels: [], peers: [] });
}

function readFiles(dir: string): string[] {
  return ["store.json", "groups.json"].map((name) => readFileSync(join(dir, name), "utf8"));
}

describe("판정 집계 소스", () => {
  it("judgment tally source is read only", async () => {
    const sqlite = sqliteD1();
    await seedD1(sqlite);
    const before = await tableSnapshot(sqlite);

    const statements: string[] = [];
    // 읽기 전용 D1 은 select 가 아닌 문장과 값 묶음을 던진다. 통과하면 두 가지가 없다는 뜻이다.
    const db = createReadonlyD1(async (sql) => {
      statements.push(sql);
      return (await sqlite.prepare(sql).run()).results;
    });
    const source = createD1JudgmentTallySource(db);
    await source.listPersonalResultBirths();
    await source.listPaymentStartRows(PAYMENT_START_ROW_PRODUCTS);
    await source.listMarkedResultIds();

    expect(statements).toHaveLength(3);
    expect(statements.filter((sql) => !/^select\b/i.test(sql) || sql.includes(";"))).toEqual([]);
    expect(await tableSnapshot(sqlite)).toEqual(before);

    const dir = mkdtempSync(join(tmpdir(), "judgment-tally-"));
    try {
      await seedFiles(dir);
      const filesBefore = readFiles(dir);
      const fileSource = createFileJudgmentTallySource(dir);
      await fileSource.listPersonalResultBirths();
      await fileSource.listPaymentStartRows(PAYMENT_START_ROW_PRODUCTS);
      await fileSource.listMarkedResultIds();
      expect(readFiles(dir)).toEqual(filesBefore);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("개인 결과 목록은 궁합 상대와 그룹으로 들어온 사람을 빼고 그룹을 연 사람은 남긴다", async () => {
    const sqlite = sqliteD1();
    await seedD1(sqlite);
    const dir = mkdtempSync(join(tmpdir(), "judgment-tally-"));
    try {
      await seedFiles(dir);
      for (const source of [createD1JudgmentTallySource(sqlite), createFileJudgmentTallySource(dir)]) {
        const births = await source.listPersonalResultBirths();
        expect(births.map((entry) => entry.id).sort()).toEqual(["adult", "child", "creator"]);
        expect(births.find((entry) => entry.id === "child")).toEqual({
          id: "child",
          birthDate: "2012-11-16",
          createdAt: new Date(CREATED),
        });
        const starts = await source.listPaymentStartRows(PAYMENT_START_ROW_PRODUCTS);
        expect(starts.map((start) => `${start.product}:${start.targetId}`).sort()).toEqual(["luck-deep:child", "year-deep:adult"]);
        expect([...(await source.listMarkedResultIds())]).toEqual(["child"]);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("생년월일이 없는 결과가 있으면 아이디를 싣지 않은 문장으로 던진다", async () => {
    const db = sqliteD1();
    await insertReading(db, "secret-result-id", null);

    const error = await createD1JudgmentTallySource(db)
      .listPersonalResultBirths()
      .then(
        () => null,
        (thrown: unknown) => thrown as Error,
      );
    expect(error?.message).toBe("생년월일을 읽지 못한 결과가 있다");
  });
});

const FROM = "2026-11-02T00:00:00+09:00";
const TO = "2026-11-09T00:00:00+09:00";

describe("age-judgment-tally 스크립트", () => {
  it("인자가 빠지거나 시작이 끝보다 늦으면 DB 를 열지 않고 종료 코드 1 을 내며 읽기 실패의 오류 줄에도 행 값이 없다", async () => {
    const neverOpen = {
      openDb: () => {
        throw new Error("열면 안 된다");
      },
    };
    for (const argv of [
      ["--from", FROM, "--local"],
      ["--from", TO, "--to", FROM, "--local"],
      ["--from", FROM, "--to", FROM, "--local"],
    ]) {
      const result = await main(argv, neverOpen);
      expect(result.exitCode, argv.join(" ")).toBe(1);
      expect(result.lines.at(-1)).toMatch(/^사용: node apps\/web\/scripts\/ops\/age-judgment-tally\.ts /);
    }

    const db = sqliteD1();
    await insertReading(db, "secret-result-id", null);
    const failed = await main(["--from", FROM, "--to", TO, "--local"], { openDb: () => db });
    expect(failed.exitCode).toBe(1);
    expect(failed.lines).toEqual(["실패: 생년월일을 읽지 못한 결과가 있다"]);
  });

  it("기간 안 결과를 세어 다섯 줄을 내고 결제 시작 수는 잴 수 없음으로 쓴다", async () => {
    const db = sqliteD1();
    await insertReading(db, "adult", "1996-05-17");
    await insertReading(db, "child", "2012-11-16");

    const result = await main(["--from", FROM, "--to", TO, "--local"], { openDb: () => db });

    expect(result.exitCode).toBe(0);
    expect(result.lines.slice(0, 4)).toEqual([
      `기간 ${FROM} ~ ${TO}`,
      "개인 결과 2",
      "만 14세 미만 결과 1",
      "결제 시작이 있는 만 14세 미만 결과 잴 수 없음",
    ]);
    expect(result.lines).toHaveLength(5);
  });
});
