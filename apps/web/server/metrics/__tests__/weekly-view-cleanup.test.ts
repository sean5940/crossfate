// @vitest-environment node
/**
 * 결과·궁합·그룹을 지우는 모든 길이 그 주소의 주간 열람 줄도 지우는지 본다.
 * 파일과 D1 이 같은 뜻이어야 한다. 남긴 대상의 줄은 그대로 둔다.
 */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import { d1Store } from "@/lib/db/d1";
import type { Store } from "@/lib/db/types";
import { createD1GroupStore } from "@/server/groups/d1-group-store";
import type { GroupStore } from "@/server/groups/group-store";

import {
  createD1WeeklyViewStore,
  forgetLocalWeeklyViews,
  getWeeklyViewStore,
  type ViewKind,
  type WeeklyViewStore,
} from "../weekly-views";

const DIR = mkdtempSync(path.join(tmpdir(), "weekly-view-cleanup-"));
const WEEKS = ["2026-11-02", "2026-11-09"];
const NOW = new Date("2026-11-10T03:00:00.000Z");

interface Setup {
  store: Store;
  groups: GroupStore;
  views: WeeklyViewStore;
}

async function fileSetup(): Promise<Setup> {
  // 저장 폴더는 모듈을 읽을 때 작업 폴더로 정해진다. 다른 시험과 부딪히지 않게 임시 폴더에서 읽는다.
  vi.resetModules();
  const cwd = vi.spyOn(process, "cwd").mockReturnValue(mkdtempSync(path.join(DIR, "run-")));
  try {
    const { DATA_DIR, fileStore } = await import("@/lib/db/file");
    const { createFileGroupStore } = await import("@/server/groups/file-group-store");
    const metrics = await import("../weekly-views");
    const store = fileStore();
    await store.saveReading({ date: "2000-01-01" });
    return { store, groups: createFileGroupStore(DATA_DIR), views: metrics.getWeeklyViewStore() };
  } finally {
    cwd.mockRestore();
  }
}

async function d1Setup(): Promise<Setup> {
  const db = sqliteD1();
  return { store: d1Store(db), groups: createD1GroupStore(db), views: createD1WeeklyViewStore(db) };
}

afterAll(() => rmSync(DIR, { recursive: true, force: true }));

describe.each([
  ["파일 저장소", fileSetup],
  ["D1 저장소", d1Setup],
] as const)("지운 대상의 주간 열람 줄: %s", (_name, setup) => {
  let s: Setup;
  beforeEach(async () => {
    s = await setup();
  });

  /** 대상마다 두 주의 열람 줄을 남긴다. */
  async function view(...targets: readonly (readonly [ViewKind, string])[]): Promise<void> {
    for (const [kind, targetId] of targets) {
      for (const week of WEEKS) await s.views.recordFirstView({ kind, targetId, week, firstViewedAt: NOW });
    }
  }
  /** 줄이 남은 대상이다. 두 주가 함께 남거나 함께 사라지는지도 본다. */
  async function left(): Promise<string[]> {
    const rows = (await s.views.listViews(WEEKS)).map((row) => `${row.kind} ${row.targetId}`);
    const targets = [...new Set(rows)];
    expect(rows).toHaveLength(targets.length * WEEKS.length);
    return targets.sort();
  }
  const names = (...targets: readonly (readonly [ViewKind, string])[]) => targets.map(([kind, id]) => `${kind} ${id}`).sort();

  it("결과를 지우면 그 결과와 그 결과로 만든 궁합의 줄만 사라진다", async () => {
    const [a, b, c] = [
      await s.store.saveReading({ date: "1994-03-15" }),
      await s.store.saveReading({ date: "1991-08-23" }),
      await s.store.saveReading({ date: "1988-01-02" }),
    ];
    const first = await s.store.saveMatch(a.id, b.id);
    const second = await s.store.saveMatch(c.id, a.id);
    const other = await s.store.saveMatch(b.id, c.id);
    await view(["result", a.id], ["result", b.id], ["match", first.id], ["match", second.id], ["match", other.id], ["group", "g-1"]);

    expect(await s.store.deleteReading(a.id)).toBe(true);

    expect(await left()).toEqual(names(["result", b.id], ["match", other.id], ["group", "g-1"]));
  });

  it("궁합 하나를 지우면 그 궁합의 줄만 사라진다", async () => {
    const a = await s.store.saveReading({ date: "1994-03-15" });
    const b = await s.store.saveReading({ date: "1991-08-23" });
    const gone = await s.store.saveMatch(a.id, b.id);
    const kept = await s.store.saveMatch(b.id, a.id);
    await view(["result", a.id], ["match", gone.id], ["match", kept.id]);

    await s.store.deleteMatch(gone.id);

    expect(await left()).toEqual(names(["result", a.id], ["match", kept.id]));
  });

  it("보관 기간이 지난 결과를 지우면 그 결과·궁합·비게 된 그룹의 줄만 사라진다", async () => {
    const old = await s.store.saveReading({ date: "1994-03-15" });
    await new Promise((resolve) => setTimeout(resolve, 5));
    const cutoff = new Date().toISOString();
    await new Promise((resolve) => setTimeout(resolve, 5));
    const fresh = await s.store.saveReading({ date: "1991-08-23" });
    const third = await s.store.saveReading({ date: "1988-01-02" });
    const gone = await s.store.saveMatch(fresh.id, old.id);
    const kept = await s.store.saveMatch(fresh.id, third.id);
    await s.groups.createGroup({ id: "g-empty", creatorResultId: old.id, requestId: "c-1", now: NOW });
    await s.groups.createGroup({ id: "g-shared", creatorResultId: old.id, requestId: "c-2", now: NOW });
    await s.groups.addMember({ groupId: "g-shared", resultId: fresh.id, requestId: "j-1", now: NOW });
    await view(["result", old.id], ["result", fresh.id], ["match", gone.id], ["match", kept.id], ["group", "g-empty"], ["group", "g-shared"]);

    const removed = await s.store.purgeExpired(cutoff, "2000-01-01T00:00:00.000Z");

    expect(removed.readings).toBeGreaterThanOrEqual(1);
    expect(removed.purchases).toBe(0);
    expect(await s.groups.findGroup("g-empty")).toBeNull();
    expect(await s.groups.findGroup("g-shared")).not.toBeNull();
    expect(await left()).toEqual(names(["result", fresh.id], ["match", kept.id], ["group", "g-shared"]));
  });

  it("그룹 줄은 그룹을 지울 때와 마지막 멤버가 나갈 때 사라지고 멤버가 남아 있으면 그대로다", async () => {
    for (const id of ["g-1", "g-2"]) {
      await s.groups.createGroup({ id, creatorResultId: "r-a", requestId: `c-${id}`, now: NOW });
      await s.groups.addMember({ groupId: id, resultId: "r-b", requestId: `j-${id}`, now: NOW });
    }
    await view(["group", "g-1"], ["group", "g-2"], ["result", "g-1"]);

    expect(await s.groups.leaveGroup("g-1", "r-a", [])).toEqual({ removed: true, groupDeleted: false });
    expect(await left()).toEqual(names(["group", "g-1"], ["group", "g-2"], ["result", "g-1"]));

    expect(await s.groups.leaveGroup("g-1", "r-b", [])).toEqual({ removed: true, groupDeleted: true });
    expect(await left()).toEqual(names(["group", "g-2"], ["result", "g-1"]));

    await s.groups.deleteGroup("g-2", []);
    expect(await left()).toEqual(names(["result", "g-1"]));
  });

  it("결과를 지운 뒤 그룹을 정리하면 비게 된 그룹의 줄만 사라진다", async () => {
    await s.groups.createGroup({ id: "g-alone", creatorResultId: "r-a", requestId: "c-1", now: NOW });
    await s.groups.createGroup({ id: "g-shared", creatorResultId: "r-a", requestId: "c-2", now: NOW });
    await s.groups.addMember({ groupId: "g-shared", resultId: "r-b", requestId: "j-1", now: NOW });
    await view(["group", "g-alone"], ["group", "g-shared"]);

    expect(await s.groups.removeResultEverywhere("r-a")).toEqual({ groupIds: ["g-alone", "g-shared"], deletedGroupIds: ["g-alone"] });

    expect(await left()).toEqual(names(["group", "g-shared"]));
  });
});

describe("로컬 열람 저장소", () => {
  it("D1 이 없으면 파일 저장소가 지울 수 있는 메모리에 줄을 둔다", async () => {
    const views = getWeeklyViewStore();
    await views.recordFirstView({ kind: "result", targetId: "local", week: "2026-11-02", firstViewedAt: NOW });

    forgetLocalWeeklyViews("match", ["local"]);
    expect(await views.listViews(["2026-11-02"])).toHaveLength(1);
    forgetLocalWeeklyViews("result", ["local"]);
    expect(await views.listViews(["2026-11-02"])).toEqual([]);
  });
});
