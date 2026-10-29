import { describe, expect, it } from "vitest";

import { GROUP_MAX_MEMBERS } from "../../group-store";
import type { GroupStore, KeptPanelInput } from "../../group-store";

const NOW = new Date("2027-03-01T01:00:00.000Z");

async function makeGroup(store: GroupStore, id: string, creator: string): Promise<void> {
  await store.createGroup({ id, creatorResultId: creator, requestId: `create-${id}`, now: NOW });
}

async function join(store: GroupStore, groupId: string, resultId: string) {
  return store.addMember({ groupId, resultId, requestId: `join-${groupId}-${resultId}`, now: NOW });
}

function keptPanel(purchaseId: string, groupId: string, viewerResultId: string, peerResultIds: readonly string[]): KeptPanelInput {
  return {
    panel: {
      purchaseId,
      groupId,
      groupCreatedAt: NOW,
      viewerResultId,
      viewerMemberNo: 1,
      year: 2027,
      reason: "left",
      keptAt: NOW,
    },
    peers: peerResultIds.map((peerResultId, index) => ({
      purchaseId,
      peerResultId,
      peerMemberNo: index + 2,
      content: { memberNo: index + 2, axes: [], workTip: "" },
    })),
  };
}

/** 메모리·D1·파일 세 구현이 같은 단언을 도는 계약 케이스다. 구현마다 새 저장소를 돌려주는 팩토리를 받는다. */
export function runGroupStoreCases(name: string, makeStore: () => GroupStore | Promise<GroupStore>): void {
  describe(`${name} 그룹 저장소 공통 계약`, () => {
    it("같은 requestId 로 그룹을 다시 만들면 새로 만들지 않고 처음 그룹을 돌려준다", async () => {
      const store = await makeStore();
      const first = await store.createGroup({ id: "g1", creatorResultId: "r1", requestId: "req", now: NOW });
      const again = await store.createGroup({ id: "g2", creatorResultId: "r1", requestId: "req", now: NOW });
      expect(first.created).toBe(true);
      expect(again).toMatchObject({ created: false, group: { id: "g1" } });
      expect(await store.findGroup("g2")).toBeNull();
    });

    it("그룹을 만들면 만든 사람이 1번 멤버로 들어 있다", async () => {
      const store = await makeStore();
      await makeGroup(store, "g1", "r1");
      const members = await store.listMembers("g1");
      expect(members.map((m) => [m.resultId, m.memberNo])).toEqual([["r1", 1]]);
    });

    it("9명 그룹에 두 사람이 동시에 들어오면 한 명만 들어오고 나머지는 가득 찼다고 나온다", async () => {
      const store = await makeStore();
      await makeGroup(store, "g1", "r1");
      for (let i = 2; i <= GROUP_MAX_MEMBERS - 1; i += 1) await join(store, "g1", `r${i}`);
      expect(await store.countMembers("g1")).toBe(GROUP_MAX_MEMBERS - 1);

      const results = await Promise.all([join(store, "g1", "late-a"), join(store, "g1", "late-b")]);

      expect(results.map((r) => r.result).sort()).toEqual(["added", "full"]);
      const members = await store.listMembers("g1");
      expect(members).toHaveLength(GROUP_MAX_MEMBERS);
      expect(new Set(members.map((m) => m.memberNo)).size).toBe(GROUP_MAX_MEMBERS);
    });

    it("없는 그룹에 들어오려 하면 그룹 없음으로 나온다", async () => {
      const store = await makeStore();
      expect(await join(store, "nope", "r1")).toEqual({ result: "no_group" });
    });

    it("같은 requestId 로 다시 들어오면 이미 들어온 멤버를 돌려주고 멤버가 늘지 않는다", async () => {
      const store = await makeStore();
      await makeGroup(store, "g1", "r1");
      const first = await store.addMember({ groupId: "g1", resultId: "r2", requestId: "same", now: NOW });
      const again = await store.addMember({ groupId: "g1", resultId: "r2", requestId: "same", now: NOW });
      expect(first.result).toBe("added");
      expect(again).toMatchObject({ result: "already_added", member: { resultId: "r2" } });
      expect(await store.countMembers("g1")).toBe(2);
      expect(await store.findMemberByRequest("g1", "same")).toMatchObject({ resultId: "r2" });
    });

    it("중간 멤버가 나간 뒤 새로 들어온 사람은 나간 사람의 번호를 받지 않는다", async () => {
      const store = await makeStore();
      await makeGroup(store, "g1", "r1");
      await join(store, "g1", "r2");
      await join(store, "g1", "r3");
      await store.leaveGroup("g1", "r2", []);

      const next = await join(store, "g1", "r4");

      expect(next).toMatchObject({ result: "added", member: { memberNo: 4 } });
    });

    it("마지막 멤버가 나가면 그룹이 지워지고 보관한 판은 남는다", async () => {
      const store = await makeStore();
      await makeGroup(store, "g1", "r1");

      const left = await store.leaveGroup("g1", "r1", [keptPanel("p1", "g1", "r1", [])]);

      expect(left).toEqual({ removed: true, groupDeleted: true });
      expect(await store.findGroup("g1")).toBeNull();
      expect(await store.findKeptPanel("p1")).toMatchObject({ purchaseId: "p1", groupId: "g1" });
    });

    it("멤버가 남아 있을 때 한 명이 나가면 그룹은 그대로 있다", async () => {
      const store = await makeStore();
      await makeGroup(store, "g1", "r1");
      await join(store, "g1", "r2");

      const left = await store.leaveGroup("g1", "r2", []);

      expect(left).toEqual({ removed: true, groupDeleted: false });
      expect(await store.findGroup("g1")).not.toBeNull();
      expect((await store.listMembers("g1")).map((m) => m.resultId)).toEqual(["r1"]);
    });

    it("멤버가 아닌 결과로 나가기를 부르면 아무것도 지우지 않는다", async () => {
      const store = await makeStore();
      await makeGroup(store, "g1", "r1");

      const left = await store.leaveGroup("g1", "stranger", [keptPanel("p1", "g1", "stranger", [])]);

      expect(left).toEqual({ removed: false, groupDeleted: false });
      expect(await store.findKeptPanel("p1")).toBeNull();
    });

    it("멤버가 나가면 먼저 나간 사람의 보관 판에서 그 멤버 행이 빠진다", async () => {
      const store = await makeStore();
      await makeGroup(store, "g1", "r1");
      await join(store, "g1", "r2");
      await join(store, "g1", "r3");
      await store.leaveGroup("g1", "r2", [keptPanel("p2", "g1", "r2", ["r1", "r3"])]);

      await store.leaveGroup("g1", "r3", []);

      expect((await store.listKeptPeers("p2")).map((p) => p.peerResultId)).toEqual(["r1"]);
    });

    it("그룹을 지우면 멤버와 그룹이 사라지고 넘긴 판이 남는다", async () => {
      const store = await makeStore();
      await makeGroup(store, "g1", "r1");
      await join(store, "g1", "r2");

      await store.deleteGroup("g1", [keptPanel("p1", "g1", "r2", ["r1"])]);

      expect(await store.findGroup("g1")).toBeNull();
      expect(await store.listMembers("g1")).toEqual([]);
      expect((await store.listKeptPeers("p1")).map((p) => p.peerResultId)).toEqual(["r1"]);
    });

    it("결과를 지우면 멤버였던 그룹 id 가 정렬돼 나오고 비게 된 그룹만 지운 그룹으로 나온다", async () => {
      const store = await makeStore();
      await makeGroup(store, "g-b", "r1");
      await join(store, "g-b", "r2");
      await makeGroup(store, "g-a", "r1");

      const removed = await store.removeResultEverywhere("r1");

      expect(removed).toEqual({ groupIds: ["g-a", "g-b"], deletedGroupIds: ["g-a"] });
      expect(await store.findGroup("g-a")).toBeNull();
      expect((await store.listMembers("g-b")).map((m) => m.resultId)).toEqual(["r2"]);
    });

    it("그룹에 속하지 않은 결과를 지워도 빈 목록이 나온다", async () => {
      const store = await makeStore();
      expect(await store.removeResultEverywhere("nobody")).toEqual({ groupIds: [], deletedGroupIds: [] });
    });
  });
}
