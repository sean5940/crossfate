// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { sqliteD1, sqliteD1UpTo, tableColumns } from "@/lib/__tests__/sqliteD1";

import { SMOKE_MARKER_COLUMNS } from "../marker";

const MIGRATIONS = fileURLToPath(new URL("../../../migrations", import.meta.url));
const SMOKE_MARKERS_FILE = readdirSync(MIGRATIONS).find((file) => file.endsWith("_smoke_markers.sql")) ?? "";
// 번호는 파일 이름에서 읽는다. 다른 가지와 번호가 밀려도 시험은 그대로다.
const MIGRATION_NUMBER = Number(/^(\d+)_/.exec(SMOKE_MARKERS_FILE)?.[1]);

describe("연기 테스트 표지 표 이관", () => {
  it("이관 파일은 ADR-0031 6절의 표 만들기 문장을 글자 그대로 담는다", () => {
    const sql = readFileSync(path.join(MIGRATIONS, SMOKE_MARKERS_FILE), "utf8");

    expect(sql).toContain(
      "create table smoke_markers (result_id text primary key, marked_at text not null, run_id text not null);",
    );
  });

  it("이관 번호는 반응 표 이관(0008) 다음이다", () => {
    expect(MIGRATION_NUMBER).toBeGreaterThan(8);
  });

  it("모든 이관을 적용하면 표지 표 칸이 SMOKE_MARKER_COLUMNS 와 같은 순서로 있다", async () => {
    expect((await tableColumns(sqliteD1())).smoke_markers).toEqual([...SMOKE_MARKER_COLUMNS]);
  });

  it("결과 아이디만 기본 키이고 시각과 실행 아이디는 빈 값을 받지 않는다", async () => {
    const info = await sqliteD1()
      .prepare(`select name, "notnull" as not_null, pk from pragma_table_info('smoke_markers') order by cid`)
      .run<{ name: string; not_null: number; pk: number }>();

    expect(info.results).toEqual([
      { name: "result_id", not_null: 0, pk: 1 },
      { name: "marked_at", not_null: 1, pk: 0 },
      { name: "run_id", not_null: 1, pk: 0 },
    ]);
  });

  it("표지 표는 결과 표를 외래 키로 가리키지 않는다", async () => {
    const keys = await sqliteD1().prepare("select * from pragma_foreign_key_list('smoke_markers')").run();

    expect(keys.results).toEqual([]);
  });

  it("표지 표 이관 바로 앞 번호까지만 적용하면 표지 표가 없다", async () => {
    expect(MIGRATION_NUMBER).toBeGreaterThan(0);
    expect(Object.keys(await tableColumns(sqliteD1UpTo(MIGRATION_NUMBER - 1)))).not.toContain("smoke_markers");
  });
});
