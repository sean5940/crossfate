import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

import { describe, expect, it } from "vitest";

import { sqliteD1, sqliteD1UpTo, tableColumns } from "./sqliteD1";

const MIGRATION_SQL = readFileSync(new URL("../../migrations/0014_omikuji_slips_copy_edition.sql", import.meta.url), "utf8");

/** 0013 까지의 칸만 채워 쪽지 한 행을 넣는다. */
const INSERT_OLD_ROW = `insert into omikuji_slips
  (draw_id, request_key, draw_token, kst_day, draw_index, grade, stick_no, poem_no, art_no, item_lines, issued_at)
  values ('old', 'key-old', 'token', '2026-12-21', 1, 'kichi', 7, 1, 1, '[1,1,1,1,1,1,1,1]', '2026-12-21T01:00:00.000Z')`;

const insertWithEdition = (edition: number, extra: string | null) =>
  sqliteD1()
    .prepare(
      `insert into omikuji_slips
        (draw_id, request_key, draw_token, kst_day, draw_index, grade, stick_no, poem_no, art_no, item_lines, issued_at, copy_edition, extra_item_lines)
        values ('new', 'key-new', 'token', '2026-12-22', 1, 'kichi', 7, 1, 1, '[1,1,1,1,1,1,1,1]', '2026-12-22T01:00:00.000Z', ?, ?)`,
    )
    .bind(edition, extra)
    .run();

describe("쪽지 문구 판 이관(0014)", () => {
  it("0013 까지의 쪽지 표 뒤에 문구 판과 더한 항목 번호 칸 둘만 더한다", async () => {
    const before = (await tableColumns(sqliteD1UpTo(13))).omikuji_slips ?? [];
    const after = (await tableColumns(sqliteD1UpTo(14))).omikuji_slips ?? [];

    expect(after).toEqual([...before, "copy_edition", "extra_item_lines"]);
  });

  it("이관 전에 있던 행은 문구 판이 1 이고 더한 항목 번호가 null 이다", () => {
    const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as {
      DatabaseSync: new (location: string) => { exec(sql: string): void; prepare(sql: string): { all(): unknown[] } };
    };
    const db = new DatabaseSync(":memory:");
    db.exec(readFileSync(new URL("../../migrations/0013_omikuji_slips.sql", import.meta.url), "utf8"));
    db.exec(INSERT_OLD_ROW);

    db.exec(MIGRATION_SQL);

    const rows = db.prepare("select draw_id, stick_no, copy_edition, extra_item_lines from omikuji_slips").all();
    expect(rows.map((row) => ({ ...(row as object) }))).toEqual([
      { draw_id: "old", stick_no: 7, copy_edition: 1, extra_item_lines: null },
    ]);
  });

  it.each([
    ["1판에 더한 항목 없음", 1, null],
    ["2판에 더한 항목 둘", 2, "[1,3]"],
  ])("%s 은 들어간다", async (_name, edition, extra) => {
    expect((await insertWithEdition(edition, extra)).meta.changes).toBe(1);
  });

  it.each([
    ["없는 판 3", 3, null],
    ["1판에 더한 항목 둘", 1, "[1,3]"],
    ["2판에 더한 항목 없음", 2, null],
    ["2판에 더한 항목 하나", 2, "[1]"],
    ["2판에 더한 항목 셋", 2, "[1,2,3]"],
    ["2판에 JSON 이 아닌 글", 2, "x"],
  ])("%s 은 거절한다", async (_name, edition, extra) => {
    await expect(insertWithEdition(edition, extra)).rejects.toThrow();
  });
});
