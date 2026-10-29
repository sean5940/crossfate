// @vitest-environment node
import { describe, expect, it } from "vitest";

import { createMemoryGroupStore } from "../memory-group-store";
import { runGroupStoreCases } from "./support/group-store-cases";

const NOW = new Date("2027-03-01T01:00:00.000Z");

runGroupStoreCases("메모리", () => createMemoryGroupStore());

const panelInput = {
  panel: {
    purchaseId: "p1",
    groupId: "g1",
    groupCreatedAt: NOW,
    viewerResultId: "r2",
    viewerMemberNo: 2,
    year: 2027,
    reason: "left" as const,
    keptAt: NOW,
  },
  peers: [],
};

async function seededStore() {
  const store = createMemoryGroupStore();
  await store.createGroup({ id: "g1", creatorResultId: "r1", requestId: "c1", now: NOW });
  await store.addMember({ groupId: "g1", resultId: "r2", requestId: "j2", now: NOW });
  return store;
}

describe("메모리 그룹 저장소 오류 주입", () => {
  it("나가기에 오류를 걸면 던지고 멤버와 보관 판이 그대로다", async () => {
    const store = await seededStore();
    store.failNext("leaveGroup", new Error("boom"));

    await expect(store.leaveGroup("g1", "r2", [panelInput])).rejects.toThrow("boom");

    expect(await store.countMembers("g1")).toBe(2);
    expect(await store.findKeptPanel("p1")).toBeNull();
  });

  it("그룹 지우기에 오류를 걸면 던지고 그룹과 보관 판이 그대로다", async () => {
    const store = await seededStore();
    store.failNext("deleteGroup");

    await expect(store.deleteGroup("g1", [panelInput])).rejects.toThrow();

    expect(await store.findGroup("g1")).not.toBeNull();
    expect(await store.findKeptPanel("p1")).toBeNull();
  });

  it("멤버 더하기에 오류를 걸면 던지고 멤버가 늘지 않으며 번호도 쓰이지 않는다", async () => {
    const store = await seededStore();
    store.failNext("addMember");

    await expect(store.addMember({ groupId: "g1", resultId: "r3", requestId: "j3", now: NOW })).rejects.toThrow();

    expect(await store.countMembers("g1")).toBe(2);
    const retry = await store.addMember({ groupId: "g1", resultId: "r3", requestId: "j3", now: NOW });
    expect(retry).toMatchObject({ result: "added", member: { memberNo: 3 } });
  });

  it("결과 지우기에 오류를 걸면 던지고 멤버 행이 그대로다", async () => {
    const store = await seededStore();
    store.failNext("removeResultEverywhere");

    await expect(store.removeResultEverywhere("r2")).rejects.toThrow();

    expect(await store.countMembers("g1")).toBe(2);
  });

  it("건 오류는 한 번만 던지고 다음 호출은 정상으로 돈다", async () => {
    const store = await seededStore();
    store.failNext("findGroup");

    await expect(store.findGroup("g1")).rejects.toThrow();

    expect(await store.findGroup("g1")).not.toBeNull();
  });
});

describe("메모리 그룹 저장소 시드", () => {
  it("시드로 넣은 그룹과 멤버를 읽고 다음 멤버 번호를 이어 쓴다", async () => {
    const store = createMemoryGroupStore({
      groups: [{ id: "g1", creatorResultId: "r1", createdAt: NOW, nextMemberNo: 4 }],
      members: [{ groupId: "g1", resultId: "r1", memberNo: 1, joinedAt: NOW }],
    });

    const added = await store.addMember({ groupId: "g1", resultId: "r9", requestId: "j9", now: NOW });

    expect(added).toMatchObject({ result: "added", member: { memberNo: 4 } });
  });
});
