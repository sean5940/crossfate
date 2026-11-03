import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { sqliteD1, sqliteD1UpTo, tableColumns } from "./sqliteD1";

const MIGRATIONS = fileURLToPath(new URL("../../migrations", import.meta.url));
const RESULT_REACTIONS_FILE = readdirSync(MIGRATIONS).find((file) => file.endsWith("_result_reactions.sql")) ?? "";
// 번호는 파일 이름에서 읽는다. 다른 가지와 번호가 밀려도 시험은 그대로다.
const MIGRATION_NUMBER = Number(/^(\d+)_/.exec(RESULT_REACTIONS_FILE)?.[1]);

describe("반응 표 이관", () => {
  it("모든 이관을 적용하면 반응 표에 결과 아이디·항목 키·응답·반응 시각 칸 넷이 이 순서로 있다", async () => {
    expect((await tableColumns(sqliteD1())).result_reactions).toEqual(["result_id", "item_key", "value", "reacted_at"]);
  });

  it("모든 이관을 적용하면 반응 시각 색인이 반응 표에 붙는다", async () => {
    const indexes = await sqliteD1()
      .prepare("select name from pragma_index_list('result_reactions')")
      .run<{ name: string }>();

    expect(indexes.results.map((index) => index.name)).toContain("result_reactions_reacted_idx");
  });

  it("반응 표 이관 바로 앞 번호까지만 적용하면 반응 표가 없다", async () => {
    expect(MIGRATION_NUMBER).toBeGreaterThan(0);
    expect(Object.keys(await tableColumns(sqliteD1UpTo(MIGRATION_NUMBER - 1)))).not.toContain("result_reactions");
  });

  // 이 파일 문장이 ADR-0020 6절 원문과 글자 하나라도 다르면 운영 D1 표 모양이 설계와 달라진다.
  it("이관 파일은 ADR-0020 6절의 표 만들기와 색인 만들기 두 문장을 글자 그대로 담는다", () => {
    const sql = readFileSync(path.join(MIGRATIONS, RESULT_REACTIONS_FILE), "utf8");

    expect(sql).toContain(
      "create table result_reactions (result_id text not null, item_key text not null, value text not null check (value in ('yes', 'no')), reacted_at text not null, primary key (result_id, item_key));",
    );
    expect(sql).toContain("create index result_reactions_reacted_idx on result_reactions (reacted_at);");
  });
});
