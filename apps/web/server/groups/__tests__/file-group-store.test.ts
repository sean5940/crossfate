// @vitest-environment node
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { createFileGroupStore } from "../file-group-store";
import { runGroupStoreCases } from "./support/group-store-cases";

const NOW = new Date("2027-03-01T01:00:00.000Z");

function tempDir(): string {
  return mkdtempSync(path.join(tmpdir(), "group-store-"));
}

runGroupStoreCases("파일", () => createFileGroupStore(tempDir()));

describe("파일 그룹 저장소 파일 처리", () => {
  it("groups.json 이 없으면 빈 저장소로 읽는다", async () => {
    const store = createFileGroupStore(tempDir());
    expect(await store.findGroup("g1")).toBeNull();
    expect(await store.listMembers("g1")).toEqual([]);
  });

  it("groups.json 이 깨져 있으면 빈 저장소로 덮어쓰지 않고 던진다", async () => {
    const dir = tempDir();
    writeFileSync(path.join(dir, "groups.json"), "{깨짐", "utf8");
    const store = createFileGroupStore(dir);
    await expect(store.createGroup({ id: "g1", creatorResultId: "r1", requestId: "req", now: NOW })).rejects.toThrow();
    expect(readFileSync(path.join(dir, "groups.json"), "utf8")).toBe("{깨짐");
  });

  it("저장한 그룹은 같은 폴더를 가리키는 새 저장소에서도 읽힌다", async () => {
    const dir = tempDir();
    await createFileGroupStore(dir).createGroup({ id: "g1", creatorResultId: "r1", requestId: "req", now: NOW });
    expect(await createFileGroupStore(dir).findGroup("g1")).toMatchObject({ id: "g1", createdAt: NOW });
  });
});
