// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", () => ({ cookies: async () => ({ get: () => undefined }) }));

import type { OwnershipReader } from "@/server/fortune-calendar/ownership";
import type { PersonSource } from "@/server/fortune-calendar/person-source";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { createGroup, joinGroup, type GroupActionDeps } from "../group-actions";
import { GROUP_MAX_MEMBERS } from "../group-limits";
import { createMemoryGroupStore } from "../memory-group-store";
import type { ResultCreator } from "../result-creator";
import { fixtureJoinForm } from "./fixtures";

const CREATED = new Date("2027-03-01T01:00:00.000Z");
const NOW = new Date("2027-04-01T01:00:00.000Z");

function owning(...ids: string[]): OwnershipReader {
  return { ownedResultIds: async () => ids };
}

/** 결과가 있는 사람은 `alive` 에 든 결과 id 뿐이다. */
function personsOf(...alive: string[]): PersonSource {
  return {
    person: async (id: string) => (alive.includes(id) ? ({} as never) : null),
    pair: async () => null,
    subAxes: async () => null,
  };
}

function creatorDouble() {
  const creates: string[] = [];
  const removes: string[] = [];
  const creator: ResultCreator = {
    create: vi.fn(async () => {
      const resultId = `r-new-${creates.length + 1}`;
      creates.push(resultId);
      return { resultId, setCookie: `own_${resultId}=sig` };
    }),
    remove: vi.fn(async (resultId: string) => {
      removes.push(resultId);
    }),
  };
  return { creator, creates, removes };
}

async function setup(options: { alive?: string[]; owned?: string[]; ids?: string[] } = {}) {
  const groups = createMemoryGroupStore();
  await groups.createGroup({ id: "g1", creatorResultId: "r1", requestId: "c1", now: CREATED });
  const double = creatorDouble();
  const ids = [...(options.ids ?? ["g-fresh"])];
  const newGroupId = vi.fn(() => ids.shift() ?? "g-fallback");
  const deps: GroupActionDeps = {
    groups,
    purchases: createMemoryPurchaseStore([]),
    owners: owning(...(options.owned ?? ["r1"])),
    results: double.creator,
    persons: personsOf(...(options.alive ?? ["r1"])),
    clock: { now: () => NOW },
    newGroupId,
  };
  return { groups, deps, newGroupId, ...double };
}

const form = (requestId = "j1") => fixtureJoinForm({ requestId, locale: "ko", birth: { year: 1996, month: 8, day: 9 } });
const joinInput = (requestId = "j1") => ({ groupId: "g1", requestId, form: form(requestId), locale: "ko" });

beforeEach(() => {
  process.env.OWNER_SECRET = "test-secret";
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("createGroup", () => {
  const input = { resultId: "r1", requestId: "c-new", locale: "ko" };

  it("빈 값·그룹 화면이 없는 언어·소유 쿠키에 없는 결과는 저장소에 쓰기 전에 거른다", async () => {
    const { groups, deps } = await setup();
    const write = vi.spyOn(groups, "createGroup");

    expect(await createGroup({ ...input, resultId: "" }, "c", deps)).toEqual({ status: "error", code: "invalid_input" });
    expect(await createGroup({ ...input, requestId: "" }, "c", deps)).toEqual({ status: "error", code: "invalid_input" });
    expect(await createGroup({ ...input, locale: "id" }, "c", deps)).toEqual({ status: "error", code: "not_korean" });
    expect(await createGroup({ ...input, resultId: "r9" }, "c", deps)).toEqual({ status: "error", code: "forbidden" });
    expect(write).not.toHaveBeenCalled();
  });

  it("만들면 그룹 주소와 초대 주소를 낸다", async () => {
    const { groups, deps } = await setup();

    const result = await createGroup(input, "c", deps);

    expect(result).toEqual({
      status: "created",
      groupId: "g-fresh",
      groupPath: "/ko/group/g-fresh",
      invitePath: "/ko/group/g-fresh/join",
    });
    expect(await groups.findGroup("g-fresh")).not.toBeNull();
  });

  it("던졌는데 뽑은 id 가 진짜 다른 그룹과 겹쳤으면 한 번 다시 뽑는다", async () => {
    const { groups, deps, newGroupId } = await setup({ ids: ["g1", "g-second"] });
    vi.spyOn(groups, "createGroup").mockRejectedValueOnce(new Error("unique"));

    const result = await createGroup(input, "c", deps);

    expect(result).toMatchObject({ status: "created", groupId: "g-second" });
    expect(newGroupId).toHaveBeenCalledTimes(2);
  });

  it("던졌는데 겹친 그룹이 없으면 다시 뽑지 않고 store_failed 다", async () => {
    const { groups, deps, newGroupId } = await setup();
    const write = vi.spyOn(groups, "createGroup");
    groups.failNext("createGroup");

    const result = await createGroup(input, "c", deps);

    expect(result).toEqual({ status: "error", code: "store_failed" });
    expect(newGroupId).toHaveBeenCalledTimes(1);
    expect(write).toHaveBeenCalledTimes(1);
  });
});

describe("joinGroup", () => {
  it("빈 요청 id·그룹 화면이 없는 언어는 결과를 만들기 전에 거른다", async () => {
    const { deps, creates } = await setup();

    expect(await joinGroup({ ...joinInput(), requestId: "" }, deps)).toEqual({ status: "error", code: "invalid_input" });
    expect(await joinGroup({ ...joinInput(), groupId: "" }, deps)).toEqual({ status: "error", code: "invalid_input" });
    expect(await joinGroup({ ...joinInput(), locale: "id" }, deps)).toEqual({ status: "error", code: "not_korean" });
    expect(creates).toEqual([]);
  });

  it("그룹을 만든 언어와 다른 언어로 들어오고 주소는 들어온 사람 언어다", async () => {
    const { groups, deps } = await setup();
    const created = await createGroup({ resultId: "r1", requestId: "c-new", locale: "en" }, "c", deps);
    expect(created).toMatchObject({ status: "created", groupPath: "/en/group/g-fresh", invitePath: "/en/group/g-fresh/join" });

    const joined = await joinGroup({ groupId: "g-fresh", requestId: "j-ja", form: fixtureJoinForm({ requestId: "j-ja", locale: "ja", birth: { year: 1996, month: 8, day: 9 } }), locale: "ja" }, deps);

    expect(joined).toMatchObject({ status: "joined", groupPath: "/ja/group/g-fresh" });
    expect(await groups.countMembers("g-fresh")).toBe(2);
  });

  it.each([
    ["zh-hant", ["consentProcessing"]],
    ["vi", ["consentProcessing", "consentTransfer"]],
  ] as const)("%s 는 동의가 하나라도 빠지면 결과를 만들지 않고 모두 있으면 들어온다", async (locale, fields) => {
    const { groups, deps, creates } = await setup();
    const formWith = (given: readonly string[]) => {
      const data = fixtureJoinForm({ requestId: "j-consent", locale, birth: { year: 1996, month: 8, day: 9 } });
      for (const field of given) data.set(field, "on");
      return data;
    };
    const attempt = (given: readonly string[]) => joinGroup({ groupId: "g1", requestId: "j-consent", form: formWith(given), locale }, deps);

    for (const missing of fields) {
      expect(await attempt(fields.filter((field) => field !== missing)), missing).toEqual({ status: "error", code: "invalid_input" });
    }
    expect(creates).toEqual([]);
    expect(await groups.countMembers("g1")).toBe(1);

    expect(await attempt(fields)).toMatchObject({ status: "joined", groupPath: `/${locale}/group/g1` });
    expect(await groups.countMembers("g1")).toBe(2);
  });

  it("들어오면 만든 결과로 joined 이고 쿠키를 싣는다", async () => {
    const { groups, deps, creates } = await setup();

    const result = await joinGroup(joinInput(), deps);

    expect(result).toEqual({
      status: "joined",
      groupId: "g1",
      resultId: "r-new-1",
      groupPath: "/ko/group/g1",
      setCookie: "own_r-new-1=sig",
    });
    expect(creates).toHaveLength(1);
    expect(await groups.countMembers("g1")).toBe(2);
  });

  it("같은 요청 id 둘째 요청은 결과를 다시 만들지 않고 같은 결과로 쿠키를 다시 준다", async () => {
    const { deps, creates } = await setup();
    const first = await joinGroup(joinInput(), deps);

    const second = await joinGroup(joinInput(), deps);

    expect(creates).toHaveLength(1);
    expect(second).toMatchObject({ status: "joined", resultId: "r-new-1" });
    expect(second.status === "joined" && second.setCookie.startsWith("own_r-new-1=")).toBe(true);
    expect(first.status).toBe("joined");
  });

  it("정원이 차면 full 이고 결과를 만들지 않는다", async () => {
    const { groups, deps, creates } = await setup();
    for (let i = 2; i <= GROUP_MAX_MEMBERS; i += 1) {
      await groups.addMember({ groupId: "g1", resultId: `r${i}`, requestId: `j-${i}`, now: CREATED });
    }

    expect(await joinGroup(joinInput(), deps)).toEqual({ status: "full" });
    expect(creates).toEqual([]);
  });

  it("없는 그룹이거나 사람 있는 멤버가 없으면 no_group 이고 결과를 만들지 않는다", async () => {
    const missing = await setup();
    const empty = await setup({ alive: [] });

    expect(await joinGroup({ ...joinInput(), groupId: "nope" }, missing.deps)).toEqual({ status: "no_group" });
    expect(await joinGroup(joinInput(), empty.deps)).toEqual({ status: "no_group" });
    expect(missing.creates).toEqual([]);
    expect(empty.creates).toEqual([]);
  });

  it("폼이 틀리면 invalid_input 이고 결과를 만들지 않는다", async () => {
    const { deps, creates } = await setup();
    const bad = { ...joinInput(), form: new FormData() };

    expect(await joinGroup(bad, deps)).toEqual({ status: "error", code: "invalid_input" });
    expect(creates).toEqual([]);
  });

  it("멤버 추가가 full 이나 no_group 이면 만든 결과를 한 번 지우고 쿠키 칸이 없다", async () => {
    for (const lost of ["full", "no_group"] as const) {
      const { groups, deps, creates, removes } = await setup();
      vi.spyOn(groups, "addMember").mockResolvedValueOnce({ result: lost });

      const result = await joinGroup(joinInput(), deps);

      expect(result).toEqual({ status: lost });
      expect("setCookie" in result).toBe(false);
      expect(creates).toEqual(["r-new-1"]);
      expect(removes).toEqual(["r-new-1"]);
    }
  });

  it("멤버 추가가 던지면 store_failed 이고 만든 결과를 한 번 지우며 쿠키 칸이 없다", async () => {
    const { groups, deps, creates, removes } = await setup();
    groups.failNext("addMember");

    const result = await joinGroup(joinInput(), deps);

    expect(result).toEqual({ status: "error", code: "store_failed" });
    expect("setCookie" in result).toBe(false);
    expect(removes).toEqual(creates);
    expect(removes).toHaveLength(1);
    expect(await joinGroup(joinInput(), deps)).toMatchObject({ status: "joined" });
  });

  it("보상 remove 가 던져도 원래 결과를 돌려준다", async () => {
    const { groups, deps, creator } = await setup();
    vi.spyOn(groups, "addMember").mockResolvedValueOnce({ result: "full" });
    vi.mocked(creator.remove).mockRejectedValueOnce(new Error("remove boom"));

    expect(await joinGroup(joinInput(), deps)).toEqual({ status: "full" });
  });

  it("같은 요청 id 가 동시에 들어와 이미 다른 결과로 추가돼 있으면 방금 만든 결과를 지우고 기존 결과로 답한다", async () => {
    const { groups, deps, removes } = await setup();
    const existing = { groupId: "g1", resultId: "r-first", memberNo: 2, joinedAt: CREATED };
    vi.spyOn(groups, "addMember").mockResolvedValueOnce({ result: "already_added", member: existing });

    const result = await joinGroup(joinInput(), deps);

    expect(result).toMatchObject({ status: "joined", resultId: "r-first" });
    expect(removes).toEqual(["r-new-1"]);
  });
});
