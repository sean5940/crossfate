// @vitest-environment node
/**
 * TC-result-expectation-gap-018: 결과를 지우면 그 결과의 반응 기록만 모두 사라지는지 D1·파일 두 구현에서 본다.
 * 결과 만들기는 기존 `saveReading`, 지우기는 기존 `deleteReading`(구현 문서 N절: `deleteResult` 대신 이 이름)이다.
 * 파일 구현은 `process.chdir` 로 임시 디렉터리를 저장 위치로 삼고 끝나면 cwd 와 디렉터리를 되돌린다.
 */

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { expect, it, vi } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import { d1Store } from "@/lib/db/d1";
import type { Store } from "@/lib/db/types";
import { createD1ReactionStore } from "@/server/reactions/d1-reaction-store";
import { createFileReactionStore } from "@/server/reactions/file-reaction-store";
import type { ReactionStore } from "@/server/reactions/reaction-store";

import { describeError, settle } from "../open-to-unlock/support/assert-helpers";

vi.setConfig({ testTimeout: 60_000 });

const T1 = new Date("2026-11-03T10:00:00+09:00");
const T2 = new Date("2026-11-03T10:05:00+09:00");
const T3 = new Date("2026-11-03T10:10:00+09:00");
const INPUT = { date: "1990-05-15", gender: "female" as const };

/** 결과 X·Y 를 만들고 반응을 넣은 뒤 X 를 지우고 관측값을 모은다. 결과 id 는 라벨(X·Y)로 바꿔 구현끼리 견주게 한다. */
async function scenario(store: Store, reactions: ReactionStore) {
  const x = (await store.saveReading(INPUT, "x")).id;
  const y = (await store.saveReading(INPUT, "y")).id;
  await reactions.saveReaction(x, "type32:a:0", "yes", T1);
  await reactions.saveReaction(x, "type32:a:1", "no", T2);
  await reactions.saveReaction(y, "type32:b:0", "yes", T3);
  const rowsBefore = (await reactions.listReactionRows()).length;

  await store.deleteReading(x);

  const rowsAfter = await reactions.listReactionRows();
  const label = (id: string) => (id === x ? "X" : id === y ? "Y" : id);
  return {
    x,
    y,
    rowsBefore,
    listedX: await reactions.listReactions(x),
    rowsOfX: rowsAfter.filter((row) => row.resultId === x).length,
    rowsAfter: rowsAfter
      .map((row) => ({ resultId: label(row.resultId), itemKey: row.itemKey, value: row.value, reactedAt: row.reactedAt.toISOString() }))
      .sort((a, b) => `${a.resultId}${a.itemKey}`.localeCompare(`${b.resultId}${b.itemKey}`)),
  };
}

const EXPECTED_ROWS_AFTER = [{ resultId: "Y", itemKey: "type32:b:0", value: "yes", reactedAt: T3.toISOString() }];

it("TC-result-expectation-gap-018 결과를 지우면 그 결과의 반응 기록만 모두 사라진다", async () => {
  const originalCwd = process.cwd();
  const dir = mkdtempSync(path.join(tmpdir(), "reaction-delete-"));
  try {
    const db = sqliteD1();
    const d1 = await settle(() => scenario(d1Store(db), createD1ReactionStore(db)));
    const d1Counts = await settle(async () => {
      const result = d1.ok ? d1.value : null;
      const countOf = async (id: string | undefined) =>
        (await db.prepare("select count(*) as n from result_reactions where result_id = ?").bind(id).first<{ n: number }>())?.n;
      return { x: await countOf(result?.x), y: await countOf(result?.y) };
    });

    process.chdir(dir);
    vi.resetModules();
    const file = await settle(async () => {
      const { DATA_DIR, fileStore } = await import("@/lib/db/file");
      return scenario(fileStore(), createFileReactionStore(DATA_DIR));
    });
    process.chdir(originalCwd);

    expect(d1.ok, d1.ok ? "" : describeError(d1.error)).toBe(true);
    expect(file.ok, file.ok ? "" : describeError(file.error)).toBe(true);
    if (!d1.ok || !file.ok) return;

    // 저장 직후 3건이 있어야 한다. 스텁은 저장해도 0건이라 여기서 먼저 실패한다.
    expect(d1.value.rowsBefore, "D1 지우기 전 행 수").toBe(3);
    expect(file.value.rowsBefore, "파일 지우기 전 행 수").toBe(3);

    expect(d1.value.listedX, "D1 listReactions(X)").toEqual({});
    expect(file.value.listedX, "파일 listReactions(X)").toEqual({});
    expect(d1.value.rowsOfX, "D1 X 행 수").toBe(0);
    expect(file.value.rowsOfX, "파일 X 행 수").toBe(0);
    expect(d1.value.rowsAfter, "D1 남은 행(Y 한 건, 값·시각 그대로)").toEqual(EXPECTED_ROWS_AFTER);
    expect(file.value.rowsAfter, "파일 남은 행(Y 한 건, 값·시각 그대로)").toEqual(EXPECTED_ROWS_AFTER);
    expect(d1Counts.ok && d1Counts.value, "D1 select count X·Y").toEqual({ x: 0, y: 1 });
    expect(d1.value.rowsAfter, "두 구현의 남은 행이 정렬 뒤 같다").toEqual(file.value.rowsAfter);
  } finally {
    process.chdir(originalCwd);
    rmSync(dir, { recursive: true, force: true });
  }
});
