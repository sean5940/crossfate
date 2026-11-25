import { describe, expect, it } from "vitest";

import { isTail, judgeExpectations, sameList, type MigrationJournalEntry } from "../stages.ts";

const BASE = { activeVersion: "v-before", pending: [] as string[], prior: null, version: "cand-1", expectActive: "v-before", expectMigrations: [] as string[] };

function prior(expected: string[]): MigrationJournalEntry {
  return { commit: "c", version: "cand-1", expected, applied: [], bookmark: null, at: "" };
}

describe("운영 단계 승인 값 대조", () => {
  it("운영 활성 판과 남은 이관이 승인 값과 같으면 받는다", () => {
    expect(judgeExpectations(BASE)).toEqual({ ok: true, rerun: false, recognized: false });
    expect(judgeExpectations({ ...BASE, pending: ["0013_a.sql"], expectMigrations: ["0013_a.sql"] }).ok).toBe(true);
  });

  it("운영 활성 판이 다르면 받지 않고 이미 후보면 재실행으로 본다", () => {
    expect(judgeExpectations({ ...BASE, activeVersion: "v-other" })).toMatchObject({ ok: false, rerun: false });
    expect(judgeExpectations({ ...BASE, activeVersion: "cand-1" })).toEqual({ ok: true, rerun: true, recognized: false });
  });

  it("남은 이관의 꼬리는 같은 승인 목록의 앞 실행 기록이 있을 때만 받는다", () => {
    const tail = { ...BASE, pending: ["0014_b.sql"], expectMigrations: ["0013_a.sql", "0014_b.sql"] };

    expect(judgeExpectations(tail).ok).toBe(false);
    expect(judgeExpectations({ ...tail, prior: prior(["0013_a.sql", "0014_b.sql"]) })).toEqual({ ok: true, rerun: false, recognized: true });
    expect(judgeExpectations({ ...tail, prior: prior(["0012_z.sql", "0014_b.sql"]) }).ok).toBe(false);
    // 꼬리가 아니면 기록이 있어도 받지 않는다. 승인 목록 밖의 이관이다.
    expect(judgeExpectations({ ...tail, pending: ["0015_c.sql"], prior: prior(["0013_a.sql", "0014_b.sql"]) }).ok).toBe(false);
  });

  it("목록 비교는 순서와 글자까지 같아야 하고 빈 목록은 늘 꼬리다", () => {
    expect(sameList(["a", "b"], ["a", "b"])).toBe(true);
    expect(sameList(["b", "a"], ["a", "b"])).toBe(false);
    expect(isTail([], ["a"])).toBe(true);
    expect(isTail(["b"], ["a", "b"])).toBe(true);
    expect(isTail(["a"], ["a", "b"])).toBe(false);
  });
});
