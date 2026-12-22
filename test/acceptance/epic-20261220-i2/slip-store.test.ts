// @vitest-environment node
/**
 * 쪽지 발급·저장·보기 인수 시험(TC-008·016)이다.
 *
 * 로컬 D1 자리는 저장소의 시험용 D1(Node 내장 SQLite 에 migrations 파일을 그대로 적용한 것)이 맡는다.
 */
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, expect, it, vi } from "vitest";

import { OMIKUJI_SLIP_POOL_KO } from "@/content/omikuji/slips.ko";
import { OMIKUJI_SLIP_POOL_KO_V2 } from "@/content/omikuji/slips-v2.ko";
import { sqliteD1, sqliteD1UpTo } from "@/lib/__tests__/sqliteD1";
import type { D1Database } from "@/lib/db/d1";
import { createD1DrawStore } from "@/server/omikuji/d1-draw-store";
import { drawSlipOutcomeV2 } from "@/server/omikuji/draw";
import { OMIKUJI_SLIP_COLUMNS, type DrawStore, type SlipRecord } from "@/server/omikuji/draw-store";
import { createFileDrawStore } from "@/server/omikuji/file-draw-store";
import { createMemoryDrawStore } from "@/server/omikuji/memory-draw-store";
import { slipContent } from "@/server/omikuji/slip-content";

import { newToken } from "../epic-20261220/support/kit";

import { EXTRA_ITEMS, GRADES, ITEMS_V1, ITEMS_V2, repoRoot, stickLabel } from "./support/expected";
import { linesV1, linesV2, poemOf, slipRows } from "./support/slip-file";

vi.setConfig({ testTimeout: 60_000 });

const DAY = "2026-12-20";

const tempDirs: string[] = [];
afterEach(() => {
  for (const dir of tempDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function fileStore(): DrawStore {
  const dir = mkdtempSync(path.join(tmpdir(), "omikuji-i2-"));
  tempDirs.push(dir);
  return createFileDrawStore(dir);
}

/** 정한 값을 차례로 돌려주는 난수다. 다 쓰면 작은 값을 돌려가며 낸다. */
function sequence(first: number): () => number {
  let at = 0;
  return () => {
    const value = at === 0 ? first : (at * 7) % 100;
    at += 1;
    return value;
  };
}

/** 던진 오류의 이름이다. 던지지 않으면 그 사실을 적는다. */
function errorName(run: () => unknown): string {
  try {
    run();
    return "던지지 않음";
  } catch (error) {
    return error instanceof Error ? error.name : String(error);
  }
}

it("TC-epic-20261220-i2-008 고정 난수로 열 등급을 하나씩 발급하면 2판 기록이 저장되고 열 항목 보기가 정한 차례로 나온다", async () => {
  const stores: [string, DrawStore][] = [
    ["메모리", createMemoryDrawStore()],
    ["파일", fileStore()],
    ["D1", createD1DrawStore(sqliteD1())],
  ];

  for (const [name, store] of stores) {
    let bandStart = 0;
    for (const row of GRADES) {
      const where = `${name} 저장소 ${row.grade}`;
      const outcome = drawSlipOutcomeV2(sequence(bandStart + Math.floor(row.weight / 2)));
      bandStart += row.weight;

      expect(outcome.grade, where).toBe(row.grade);
      expect(outcome.copyEdition, where).toBe(2);
      expect([outcome.itemLines.length, outcome.extraItemLines.length], where).toEqual([8, 2]);
      expect(outcome.stickNo, where).toBeGreaterThanOrEqual(1);
      expect(outcome.stickNo, where).toBeLessThanOrEqual(100);
      const lengthOf = (item: (typeof ITEMS_V2)[number]["item"]) => OMIKUJI_SLIP_POOL_KO_V2.lines[row.grade][item].length;
      const outOfRange = [
        ...ITEMS_V1.map(({ item }, at) => ({ item, no: outcome.itemLines[at] ?? 0 })),
        ...EXTRA_ITEMS.map((item, at) => ({ item, no: outcome.extraItemLines[at] ?? 0 })),
      ].filter(({ item, no }) => !Number.isInteger(no) || no < 1 || no > lengthOf(item));
      expect(outOfRange, `${where} 칸을 벗어난 줄 번호`).toEqual([]);

      const issued = await store.issueSlip({
        drawToken: newToken(),
        requestKey: crypto.randomUUID(),
        kstDay: DAY,
        issuedAt: `${DAY}T03:00:00.000Z`,
        outcome,
      });
      expect(issued, where).toMatchObject({ ...outcome, itemLines: [...outcome.itemLines], extraItemLines: [...outcome.extraItemLines] });
      const record = issued as SlipRecord;
      // 돌려준 값만이 아니라 저장된 값도 같다
      expect(await store.findSlipByDay(record.drawToken, DAY, record.drawIndex), where).toEqual(record);

      const view = slipContent(record);
      expect(
        { edition: view.edition, name: view.gradeName, hanja: view.gradeHanja, stick: view.stickLine },
        where,
      ).toEqual({ edition: 2, name: row.v2.ko, hanja: row.v2.hanja, stick: stickLabel(record.stickNo) });
      const lines = linesV2({ grade: row.grade, itemLines: [...record.itemLines], extraItemLines: [...(record.extraItemLines ?? [])] });
      expect(view.items, where).toEqual(
        ITEMS_V2.map(({ item, label, key }, at) => ({ item, label, line: lines[at], uxKey: key })),
      );
      expect(view.poem, where).toHaveLength(3);
      expect(view.poem.filter((line) => line.trim() === ""), `${where} 빈 시조 줄`).toEqual([]);
    }
  }
});

/** 이관 0013 까지의 칸이다. */
const OLD_COLUMNS = [
  "draw_id",
  "request_key",
  "draw_token",
  "kst_day",
  "draw_index",
  "grade",
  "stick_no",
  "poem_no",
  "art_no",
  "item_lines",
  "issued_at",
] as const;

async function insertRow(db: D1Database, values: Record<string, unknown>): Promise<void> {
  const columns = Object.keys(values);
  await db
    .prepare(`insert into omikuji_slips (${columns.join(", ")}) values (${columns.map(() => "?").join(", ")})`)
    .bind(...Object.values(values))
    .run();
}

async function allRows(db: D1Database): Promise<Record<string, unknown>[]> {
  const read = await db.prepare("select * from omikuji_slips order by draw_id").run<Record<string, unknown>>();
  return read.results.map((row) => ({ ...row }));
}

/** 이 증분 이관 파일의 문장이다. 시험용 D1 은 문장 하나씩만 받는다. */
function editionMigration(): string[] {
  const file = path.join(repoRoot(), "apps/web/migrations/0014_omikuji_slips_copy_edition.sql");
  return readFileSync(file, "utf8")
    .split(/;\s*(?:\n|$)/)
    .filter((statement) => /alter table/i.test(statement));
}

it("TC-epic-20261220-i2-016 이관 뒤 기존 쪽지 행은 1판이 되고 1판 기록 읽기와 보기 만들기가 처음 글을 돌려준다", async () => {
  const db = sqliteD1UpTo(13);
  const token = newToken();
  const rows = slipRows(1, token);
  for (const row of rows) {
    await insertRow(db, {
      draw_id: row.drawId,
      request_key: row.requestKey,
      draw_token: row.drawToken,
      kst_day: row.kstDay,
      draw_index: row.drawIndex,
      grade: row.grade,
      stick_no: row.stickNo,
      poem_no: row.poemNo,
      art_no: row.artNo,
      item_lines: JSON.stringify(row.itemLines),
      issued_at: row.issuedAt,
    });
  }
  const before = await allRows(db);
  expect(before).toHaveLength(10);
  expect(Object.keys(before[0] ?? {}).sort()).toEqual([...OLD_COLUMNS].sort());

  for (const statement of editionMigration()) await db.prepare(statement).run();

  // 기존 행은 1판이 되고 원래 칸은 그대로다
  const after = await allRows(db);
  expect(after).toEqual(before.map((row) => ({ ...row, copy_edition: 1, extra_item_lines: null })));
  expect([...OMIKUJI_SLIP_COLUMNS].sort()).toEqual([...OLD_COLUMNS, "copy_edition", "extra_item_lines"].sort());

  // 판과 더한 칸이 어긋난 행은 표가 거절한다
  const attempt = async (edition: number, extra: string | null) => {
    try {
      await insertRow(db, {
        ...before[0],
        draw_id: crypto.randomUUID(),
        request_key: crypto.randomUUID(),
        draw_token: newToken(),
        copy_edition: edition,
        extra_item_lines: extra,
      });
      return "받음";
    } catch (error) {
      return /constraint/i.test(String(error)) ? "제약 위반" : String(error);
    }
  };
  expect({
    "1판인데 더한 칸이 있다": await attempt(1, "[1,1]"),
    "2판인데 더한 칸이 null 이다": await attempt(2, null),
    "2판인데 더한 칸이 셋이다": await attempt(2, "[1,1,1]"),
  }).toEqual({
    "1판인데 더한 칸이 있다": "제약 위반",
    "2판인데 더한 칸이 null 이다": "제약 위반",
    "2판인데 더한 칸이 셋이다": "제약 위반",
  });

  // 같은 요청을 다시 보내면 처음 행이 그대로 온다
  const store = createD1DrawStore(db);
  const records: SlipRecord[] = [];
  for (const row of rows) {
    const replay = await store.issueSlip({
      drawToken: row.drawToken,
      requestKey: row.requestKey,
      kstDay: row.kstDay,
      issuedAt: new Date().toISOString(),
      outcome: { grade: "daikichi", stickNo: 77, poemNo: 1, artNo: 1, itemLines: [1, 1, 1, 1, 1, 1, 1, 1] },
    });
    expect(replay, row.grade).toEqual(row);
    const read = await store.findSlipByDay(token, row.kstDay, 1);
    expect(read, row.grade).toEqual(row);
    const record = read as SlipRecord;
    expect(["copyEdition" in record, "extraItemLines" in record], row.grade).toEqual([false, false]);
    records.push(record);
  }
  expect(await allRows(db)).toEqual(after);

  // 1판 보기
  for (const [i, record] of records.entries()) {
    const row = rows[i];
    const grade = GRADES[i];
    if (row === undefined || grade === undefined) throw new Error("등급 표와 기록 수가 다르다");
    const lines = linesV1(row);
    const view = slipContent(record);
    expect({ edition: view.edition, name: view.gradeName, hanja: view.gradeHanja, poem: [...view.poem] }, row.grade).toEqual({
      edition: 1,
      name: grade.v1.ko,
      hanja: grade.v1.hanja,
      poem: poemOf(1, row.grade, row.poemNo),
    });
    expect(view.items.map(({ item, label, line }) => ({ item, label, line })), row.grade).toEqual(
      ITEMS_V1.map(({ item, label }, at) => ({ item, label, line: lines[at] })),
    );
  }

  // 범위 밖 번호는 빈 줄 대신 오류다
  const v2 = slipRows(2, token)[0];
  const v1 = records[0];
  if (v2 === undefined || v1 === undefined) throw new Error("대조 기록이 없다");
  const moveLines = OMIKUJI_SLIP_POOL_KO_V2.lines[v2.grade].move.length;
  const badLine = { ...v2, extraItemLines: [moveLines + 1, 1] } as unknown as SlipRecord;
  const badPoem = { ...v1, poemNo: OMIKUJI_SLIP_POOL_KO.poems[v1.grade].length + 1 };
  expect([errorName(() => slipContent(badLine)), errorName(() => slipContent(badPoem))]).toEqual([
    "SlipContentError",
    "SlipContentError",
  ]);
});
