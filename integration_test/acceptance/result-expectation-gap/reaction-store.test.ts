// @vitest-environment node
/**
 * TC-result-expectation-gap-012: 반응 저장소 세 구현(메모리·D1·파일)이 덮어쓰기와 지우기를 같게 하는지 본다.
 * 세 구현에 같은 시나리오를 돌려 관측값을 모은 뒤 기대값과 한꺼번에 견준다.
 * 스텁이 던져도 값으로 견주도록 구현 호출은 settle 로 감싼다.
 */

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { expect, it, vi } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import { createD1ReactionStore } from "@/server/reactions/d1-reaction-store";
import { createFileReactionStore } from "@/server/reactions/file-reaction-store";
import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";
import { RESULT_REACTION_COLUMNS } from "@/server/reactions/reaction-store";
import type { ReactionStore } from "@/server/reactions/reaction-store";

import { describeError, settle } from "../open-to-unlock/support/assert-helpers";

vi.setConfig({ testTimeout: 60_000 });

const T1 = new Date("2026-11-03T10:00:00+09:00");
const T2 = new Date("2026-11-03T10:05:00+09:00");
const ITEM = "type32:a:0";

/** 같은 시나리오를 한 저장소에 돌려 관측값을 일반 객체로 모은다. */
async function observe(store: ReactionStore) {
  await store.saveReaction("r-x", ITEM, "yes", T1);
  await store.saveReaction("r-x", ITEM, "no", T2);
  const rowsAfterSave = (await store.listReactionRows()).map((row) => ({
    resultId: row.resultId,
    itemKey: row.itemKey,
    value: row.value,
    reactedAt: row.reactedAt.toISOString(),
  }));
  const listed = await store.listReactions("r-x");
  const firstClear = await store.clearReaction("r-x", ITEM);
  const secondClear = await store.clearReaction("r-x", ITEM);
  const rowsAfterClear = await store.listReactionRows();
  return { rowsAfterSave, listed, firstClear, secondClear, rowsAfterClearCount: rowsAfterClear.length };
}

const EXPECTED = {
  rowsAfterSave: [{ resultId: "r-x", itemKey: ITEM, value: "no", reactedAt: T2.toISOString() }],
  listed: { [ITEM]: "no" },
  firstClear: { removed: true },
  secondClear: { removed: false },
  rowsAfterClearCount: 0,
};

it("TC-result-expectation-gap-012 저장소 세 구현이 덮어쓰기와 지우기를 같게 한다", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "reaction-store-"));
  const db = sqliteD1();
  try {
    const memory = await settle(() => observe(createMemoryReactionStore()));
    const d1 = await settle(() => observe(createD1ReactionStore(db)));
    const file = await settle(() => observe(createFileReactionStore(dir)));

    // 저장·지우기 관측을 먼저 견준다. D1 표 모양은 이관이 이미 만들어 스텁에서도 맞으므로 뒤에 둔다.
    expect(memory.ok, memory.ok ? "" : describeError(memory.error)).toBe(true);
    expect(d1.ok, d1.ok ? "" : describeError(d1.error)).toBe(true);
    expect(file.ok, file.ok ? "" : describeError(file.error)).toBe(true);
    if (!memory.ok || !d1.ok || !file.ok) return;
    expect(memory.value, "메모리 구현").toEqual(EXPECTED);
    expect(d1.value, "D1 구현").toEqual(EXPECTED);
    expect(file.value, "파일 구현").toEqual(EXPECTED);

    const columns = await db.prepare("select name, pk from pragma_table_info('result_reactions') order by cid").run<{ name: string; pk: number }>();
    expect(columns.results.map((column) => column.name), "D1 칸 이름").toEqual([...RESULT_REACTION_COLUMNS]);
    const primaryKey = columns.results.filter((column) => column.pk > 0).sort((a, b) => a.pk - b.pk).map((column) => column.name);
    expect(primaryKey, "D1 기본 키").toEqual(["result_id", "item_key"]);
    const indexes = await db.prepare("select name from pragma_index_list('result_reactions')").run<{ name: string }>();
    expect(indexes.results.map((index) => index.name), "D1 색인").toContain("result_reactions_reacted_idx");

    const invalidValue = await settle(() =>
      db
        .prepare("insert into result_reactions (result_id, item_key, value, reacted_at) values ('r-y', 'type32:a:1', 'maybe', '2026-11-03T01:00:00.000Z')")
        .run(),
    );
    expect(invalidValue.ok, "value 에 maybe 를 넣으면 제약 오류").toBe(false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
