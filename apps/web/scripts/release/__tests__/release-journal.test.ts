import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { createFileMigrationJournal } from "../journal.ts";

const dirs: string[] = [];

function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "release-journal-"));
  dirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("운영 단계 이관 기록 파일", () => {
  it("쓴 기록을 같은 커밋·후보로 다시 읽고 다른 후보로는 읽지 않는다", async () => {
    const journal = createFileMigrationJournal(join(tempDir(), "nested"));
    const entry = { commit: "abc", version: "cand/1", expected: ["0013_a.sql"], applied: [], bookmark: "b-1", at: "2026-11-26T00:00:00.000Z" };

    await journal.write(entry);

    expect(await journal.read("abc", "cand/1")).toEqual(entry);
    expect(await journal.read("abc", "cand-2")).toBeNull();
  });

  it("없거나 깨진 기록은 앞 실행이 없는 것으로 본다", async () => {
    const dir = tempDir();
    const journal = createFileMigrationJournal(dir);
    expect(await journal.read("abc", "v")).toBeNull();

    writeFileSync(join(dir, "abc--v.json"), "{ 깨진", "utf8");
    expect(await journal.read("abc", "v")).toBeNull();

    writeFileSync(join(dir, "abc--v.json"), JSON.stringify({ commit: "abc", version: "v", expected: "0013_a.sql", applied: [] }), "utf8");
    expect(await journal.read("abc", "v")).toBeNull();
  });
});
