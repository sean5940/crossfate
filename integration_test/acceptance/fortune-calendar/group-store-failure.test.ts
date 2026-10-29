// @vitest-environment node
/**
 * TC-fortune-calendar-038: 저장에 실패한 만들기·들어오기·나가기·지우기는 상태를 바꾸지 않고 다시 보내면 된다.
 * 메모리 그룹 저장소의 `failNext` 로 그 메서드에 오류를 한 번 걸고 route handler 로 보낸다. 걸린 오류는 한 번 쓰이면 사라지므로
 * 같은 본문(같은 요청 id)으로 다시 보내면 성공해야 한다. 이 파일은 Key·문구 상수를 쓰지 않는다(응답 본문과 저장소 상태만 본다).
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { fixtureJoinForm } from "@/server/groups/__tests__/fixtures";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { asMember, memoryGroupWorld, postCreate, postDelete, postJoin, postLeave } from "./support/b15-groups";
import { kstAt } from "./support/dates";
import { GROUP_IDS, groupPersonSource } from "./support/groups";
import {
  resetFortuneCalendar,
  useCreator,
  useGroups,
  useNow,
  usePersons,
  usePurchases,
  useReleased,
} from "./support/module-mocks";
import { purchaseSeed } from "./support/purchases";
import { creatorDouble } from "./support/stubs";

// 루트에는 server-only·next 가 없어 apps/web 쪽 실제 경로로 대체한다(module-mocks.ts 머리 주석).
vi.setConfig({ testTimeout: 60_000 });
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/fortune-calendar/now-source", async (importOriginal) => (await import("./support/module-mocks")).nowSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) => (await import("./support/module-mocks")).releaseModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/person-source", async (importOriginal) => (await import("./support/module-mocks")).personSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => (await import("./support/module-mocks")).purchaseStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/group-store", async (importOriginal) => (await import("./support/module-mocks")).groupStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/metrics/weekly-views", async (importOriginal) => (await import("./support/module-mocks")).weeklyViewsModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/result-creator", async (importOriginal) => (await import("./support/module-mocks")).resultCreatorModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/payment-requester", async (importOriginal) => (await import("./support/module-mocks")).paymentRequesterModuleOf(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/module-mocks")).nextHeadersFortuneModule);

afterEach(resetFortuneCalendar);

const G = GROUP_IDS.G;
const STORE_FAILED = { status: "error", code: "store_failed" };

beforeEach(() => {
  useNow(kstAt("2027-03-02", "12:00:00"));
  useReleased(["week", "year", "group"]);
  usePersons(groupPersonSource());
});

/** B 의 연 그룹 상세 구매가 있는 멤버 A(만든 사람)·B 그룹이다. 나가기·지우기 경우가 쓴다. */
async function boughtGroup() {
  const made = await memoryGroupWorld([{ groupId: G, creator: "r-a", others: ["r-b"] }]);
  useGroups(made.store);
  usePurchases(createMemoryPurchaseStore([purchaseSeed("group-deep", "opened", { subjectId: G, viewerResultId: "r-b" })]));
  return made.store;
}

it("TC-fortune-calendar-038 저장에 실패한 만들기·들어오기·나가기·지우기는 상태를 바꾸지 않고 다시 보내면 된다", async () => {
  // 만들기: 첫 응답 500, 만든 사람이 r-a 인 그룹 0개. 다시 보내면 그룹 하나.
  const created = await memoryGroupWorld([]);
  useGroups(created.store);
  usePurchases(createMemoryPurchaseStore([]));
  const createCookie = asMember(["r-a"]);
  const createBody = { resultId: "r-a", requestId: "c-1", locale: "ko" };
  created.store.failNext("createGroup");
  const createFailed = await postCreate(createBody, createCookie);
  expect(createFailed.thrown, "만들기 첫 응답 (던짐)").toBeNull();
  expect(createFailed.status, "만들기 첫 응답 상태").toBe(500);
  expect(createFailed.json, "만들기 첫 응답 본문").toEqual(STORE_FAILED);
  expect(await created.store.listGroupsOfResult("r-a"), "만들기 실패 뒤 r-a 의 그룹").toHaveLength(0);
  const createRetried = await postCreate(createBody, createCookie);
  expect(createRetried.status, "만들기 다시 보낸 응답 상태").toBe(200);
  expect(await created.store.listGroupsOfResult("r-a"), "만들기 다시 보낸 뒤 r-a 의 그룹").toHaveLength(1);

  // 들어오기: 멤버 수 그대로, 만든 결과를 지우고, Set-Cookie 없음. 다시 보내면 멤버 하나 추가.
  const joined = await memoryGroupWorld([{ groupId: G, creator: "r-a", others: [] }]);
  useGroups(joined.store);
  const creator = creatorDouble();
  useCreator(creator.creator);
  const joinBefore = await joined.store.countMembers(G);
  joined.store.failNext("addMember");
  const joinForm = () => fixtureJoinForm({ requestId: "j-1", locale: "ko", birth: { year: 1996, month: 8, day: 9 } });
  const joinFailed = await postJoin(G, joinForm());
  expect(joinFailed.thrown, "들어오기 첫 응답 (던짐)").toBeNull();
  expect(joinFailed.status, "들어오기 첫 응답 상태").toBe(500);
  expect(joinFailed.json, "들어오기 첫 응답 본문").toEqual(STORE_FAILED);
  expect(joinFailed.setCookie, "들어오기 첫 응답 Set-Cookie").toBeNull();
  expect(await joined.store.countMembers(G), "들어오기 실패 뒤 멤버 수").toBe(joinBefore);
  expect(creator.removes, "들어오기 실패 뒤 지운 결과").toEqual(creator.creates.map((entry) => entry.resultId));
  expect(creator.removes, "들어오기 실패 뒤 지운 결과 수").toHaveLength(1);
  const joinRetried = await postJoin(G, joinForm());
  expect(joinRetried.status, "들어오기 다시 보낸 응답 상태").toBe(200);
  expect(await joined.store.countMembers(G), "들어오기 다시 보낸 뒤 멤버 수").toBe(joinBefore + 1);

  // 나가기: 그룹·멤버 행과 B 의 남은 판이 요청 전과 같다. 다시 보내면 멤버 하나 제거.
  const leaving = await boughtGroup();
  const leaveCookie = asMember(["r-b"]);
  const membersBeforeLeave = await leaving.listMembers(G);
  const keptBeforeLeave = await leaving.listKeptPanels("r-b");
  leaving.failNext("leaveGroup");
  const leaveFailed = await postLeave(G, leaveCookie);
  expect(leaveFailed.thrown, "나가기 첫 응답 (던짐)").toBeNull();
  expect(leaveFailed.status, "나가기 첫 응답 상태").toBe(500);
  expect(leaveFailed.json, "나가기 첫 응답 본문").toEqual(STORE_FAILED);
  expect(await leaving.listMembers(G), "나가기 실패 뒤 멤버 행").toEqual(membersBeforeLeave);
  expect(await leaving.findGroup(G), "나가기 실패 뒤 그룹 행").not.toBeNull();
  expect(await leaving.listKeptPanels("r-b"), "나가기 실패 뒤 B 의 남은 판").toEqual(keptBeforeLeave);
  const leaveRetried = await postLeave(G, leaveCookie);
  expect(leaveRetried.status, "나가기 다시 보낸 응답 상태").toBe(200);
  expect(leaveRetried.json, "나가기 다시 보낸 응답 본문").toEqual({ status: "left", groupDeleted: false });
  expect(await leaving.countMembers(G), "나가기 다시 보낸 뒤 멤버 수").toBe(membersBeforeLeave.length - 1);

  // 지우기: 같은 구매가 있는 그룹에서 만든 사람이 지운다. 실패하면 그대로, 다시 보내면 그룹 없음.
  const deleting = await boughtGroup();
  const deleteCookie = asMember(["r-a"]);
  const membersBeforeDelete = await deleting.listMembers(G);
  const keptBeforeDelete = await deleting.listKeptPanels("r-b");
  deleting.failNext("deleteGroup");
  const deleteFailed = await postDelete(G, deleteCookie);
  expect(deleteFailed.thrown, "지우기 첫 응답 (던짐)").toBeNull();
  expect(deleteFailed.status, "지우기 첫 응답 상태").toBe(500);
  expect(deleteFailed.json, "지우기 첫 응답 본문").toEqual(STORE_FAILED);
  expect(await deleting.listMembers(G), "지우기 실패 뒤 멤버 행").toEqual(membersBeforeDelete);
  expect(await deleting.findGroup(G), "지우기 실패 뒤 그룹 행").not.toBeNull();
  expect(await deleting.listKeptPanels("r-b"), "지우기 실패 뒤 B 의 남은 판").toEqual(keptBeforeDelete);
  const deleteRetried = await postDelete(G, deleteCookie);
  expect(deleteRetried.status, "지우기 다시 보낸 응답 상태").toBe(200);
  expect(deleteRetried.json, "지우기 다시 보낸 응답 본문").toEqual({ status: "deleted" });
  expect(await deleting.findGroup(G), "지우기 다시 보낸 뒤 그룹 행").toBeNull();
});
