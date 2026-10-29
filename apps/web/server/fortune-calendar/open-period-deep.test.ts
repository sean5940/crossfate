import { beforeEach, describe, expect, it, vi } from "vitest";

import type { GroupDeepBody } from "@/server/groups/group-deep-content";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { MemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import type { Stem } from "./calendar-math";
import type { PeriodDeepBody } from "./deep-content";
import { httpStatusOfPeriodOpen, openPeriodDeep } from "./open-period-deep";
import type { OpenPeriodDeepDeps, OpenPeriodDeepResult } from "./open-period-deep";
import type { PersonSource } from "./person-source";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

const loader = vi.hoisted(() => ({ loadPeriodDeepBody: vi.fn(), loadGroupDeepBody: vi.fn() }));
vi.mock("./deep-content", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./deep-content")>()),
  loadPeriodDeepBody: loader.loadPeriodDeepBody,
  loadGroupDeepBody: loader.loadGroupDeepBody,
}));

const PAID_AT = new Date("2026-10-01T00:00:00Z");
const FIRST_OPEN = new Date("2026-10-14T03:00:00Z");
const LATER_OPEN = new Date("2026-10-15T03:00:00Z");

const WEEK = { product: "week-deep", subjectId: "m-1", periodKey: "2026-10-12" } as const;
const YEAR = { product: "year-deep", subjectId: "r-1", periodKey: "2026" } as const;

const SECRET_BODY: PeriodDeepBody = {
  product: "week-deep",
  sections: {
    reading: "대역본문조각-읽기",
    dateCourse: { timeSlot: "토요일 오후", placeKind: "공원", activity: "산책", text: "토요일 오후 · 공원 · 산책" },
    lotto: [],
  },
};

const OTHER_BODY: PeriodDeepBody = {
  product: "week-deep",
  sections: { reading: "다른 사전에서 나온 읽기", dateCourse: SECRET_BODY.sections.dateCourse, lotto: [] },
};

let seq = 0;

function record(over: Partial<PurchaseRecord> = {}): PurchaseRecord {
  seq += 1;
  return {
    id: `p-${seq}`,
    product: "week-deep",
    subjectId: "m-1",
    periodKey: "2026-10-12",
    viewerResultId: null,
    amount: 1000,
    paymentKey: "pay",
    paymentConfirmedAt: PAID_AT,
    openedAt: null,
    refundedAt: null,
    refundInquiryAt: null,
    refundClaimedAt: null,
    currency: "KRW",
    payChannel: "domestic",
    settleFailure: null,
    settleCheckedAt: null,
    ...over,
  };
}

function depsOf(store: MemoryPurchaseStore, at: Date = FIRST_OPEN): OpenPeriodDeepDeps {
  return {
    store,
    clock: { now: () => at },
    owners: { ownedResultIds: async () => [] },
    groups: createMemoryGroupStore({}),
  };
}

function bodyKeyOf(result: OpenPeriodDeepResult): boolean {
  return JSON.stringify(result).includes('"body"');
}

beforeEach(() => {
  loader.loadPeriodDeepBody.mockReset();
  loader.loadPeriodDeepBody.mockResolvedValue(SECRET_BODY);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("기간 상세 열어보기", () => {
  it("열기 전 구매를 열면 열람 시각을 저장하고 본문과 스냅숏을 남긴 뒤 200 으로 본문을 돌려준다", async () => {
    const seed = record();
    const store = createMemoryPurchaseStore([seed]);

    const result = await openPeriodDeep(WEEK, null, depsOf(store));

    expect(result).toEqual({ status: "opened", body: SECRET_BODY });
    expect(httpStatusOfPeriodOpen(result)).toBe(200);
    expect(store.snapshot(seed.id)?.openedAt).toEqual(FIRST_OPEN);
    expect(await store.getDeepSnapshot(seed.id)).toBe(JSON.stringify(SECRET_BODY));
  });

  it("올해 구매도 같은 길로 열려 올해 본문을 돌려준다", async () => {
    const yearBody: PeriodDeepBody = { product: "year-deep", sections: [{ title: "올해의 큰 흐름", body: "대역본문조각-올해" }] };
    loader.loadPeriodDeepBody.mockResolvedValue(yearBody);
    const store = createMemoryPurchaseStore([record({ product: "year-deep", subjectId: "r-1", periodKey: "2026" })]);

    const result = await openPeriodDeep(YEAR, null, depsOf(store));

    expect(result).toEqual({ status: "opened", body: yearBody });
  });

  it("이미 연 구매를 늦은 시각에 다시 열어도 200 이고 열람 시각이 처음 값 그대로다", async () => {
    const seed = record();
    const store = createMemoryPurchaseStore([seed]);
    await openPeriodDeep(WEEK, null, depsOf(store, FIRST_OPEN));

    const second = await openPeriodDeep(WEEK, null, depsOf(store, LATER_OPEN));

    expect(httpStatusOfPeriodOpen(second)).toBe(200);
    expect(store.snapshot(seed.id)?.openedAt).toEqual(FIRST_OPEN);
  });

  it("이미 연 구매를 사전이 바뀐 뒤에 다시 열면 처음 연 때의 본문을 돌려준다", async () => {
    const store = createMemoryPurchaseStore([record()]);
    await openPeriodDeep(WEEK, null, depsOf(store, FIRST_OPEN));
    loader.loadPeriodDeepBody.mockResolvedValue(OTHER_BODY);

    const second = await openPeriodDeep(WEEK, null, depsOf(store, LATER_OPEN));

    expect(second).toEqual({ status: "opened", body: SECRET_BODY });
  });

  it("스냅숏 저장이 실패해도 열람 시각은 남고 본문을 돌려준다", async () => {
    const seed = record();
    const store = createMemoryPurchaseStore([seed]);
    store.failNext("putDeepSnapshot");

    const result = await openPeriodDeep(WEEK, null, depsOf(store));

    expect(result).toEqual({ status: "opened", body: SECRET_BODY });
    expect(store.snapshot(seed.id)?.openedAt).toEqual(FIRST_OPEN);
  });
});

describe("기간 상세 열어보기 거절", () => {
  it("subjectId 가 빈 값이면 400 이고 구매를 읽지 않는다", async () => {
    const store = createMemoryPurchaseStore([record()]);
    store.failNext("findPeriodPurchase");

    const result = await openPeriodDeep({ ...WEEK, subjectId: "" }, null, depsOf(store));

    expect(result).toEqual({ status: "error", code: "invalid_input" });
    expect(httpStatusOfPeriodOpen(result)).toBe(400);
    // 읽었다면 대기시켜 둔 실패가 터져 store_failed 가 됐을 것이다
  });

  it("월요일이 아닌 주 키는 400 이고 그 키의 구매가 있어도 열지 않는다", async () => {
    const seed = record({ periodKey: "2026-10-13" });
    const store = createMemoryPurchaseStore([seed]);

    const result = await openPeriodDeep({ ...WEEK, periodKey: "2026-10-13" }, null, depsOf(store));

    expect(httpStatusOfPeriodOpen(result)).toBe(400);
    expect(store.snapshot(seed.id)?.openedAt).toBeNull();
  });

  it("네 자리가 아닌 연도는 400 이고 그 키의 구매가 있어도 열지 않는다", async () => {
    const seed = record({ product: "year-deep", subjectId: "r-1", periodKey: "26" });
    const store = createMemoryPurchaseStore([seed]);

    const result = await openPeriodDeep({ ...YEAR, periodKey: "26" }, null, depsOf(store));

    expect(httpStatusOfPeriodOpen(result)).toBe(400);
    expect(store.snapshot(seed.id)?.openedAt).toBeNull();
  });

  it("구매가 없으면 404 이고 오류 응답에 본문 칸이 없고 본문 함수를 읽지 않는다", async () => {
    const store = createMemoryPurchaseStore([]);

    const result = await openPeriodDeep(WEEK, null, depsOf(store));

    expect(httpStatusOfPeriodOpen(result)).toBe(404);
    expect(bodyKeyOf(result)).toBe(false);
    expect(loader.loadPeriodDeepBody).not.toHaveBeenCalled();
  });

  it("결제 확인 전 구매는 404 이고 열람 시각을 저장하지 않는다", async () => {
    const seed = record({ paymentConfirmedAt: null });
    const store = createMemoryPurchaseStore([seed]);

    const result = await openPeriodDeep(WEEK, null, depsOf(store));

    expect(httpStatusOfPeriodOpen(result)).toBe(404);
    expect(store.snapshot(seed.id)?.openedAt).toBeNull();
  });

  it("환불된 구매는 열람 시각이 있어도 404 이고 본문 함수를 읽지 않는다", async () => {
    const store = createMemoryPurchaseStore([
      record({ openedAt: FIRST_OPEN, refundedAt: new Date("2026-10-16T00:00:00Z") }),
    ]);

    const result = await openPeriodDeep(WEEK, null, depsOf(store));

    expect(httpStatusOfPeriodOpen(result)).toBe(404);
    expect(loader.loadPeriodDeepBody).not.toHaveBeenCalled();
  });

  it("환불 처리 중인 구매는 409 이고 열람 시각을 저장하지 않고 본문 함수를 읽지 않는다", async () => {
    const seed = record({ refundClaimedAt: new Date("2026-10-14T01:00:00Z") });
    const store = createMemoryPurchaseStore([seed]);

    const result = await openPeriodDeep(WEEK, null, depsOf(store));

    expect(httpStatusOfPeriodOpen(result)).toBe(409);
    expect(bodyKeyOf(result)).toBe(false);
    expect(store.snapshot(seed.id)?.openedAt).toBeNull();
    expect(loader.loadPeriodDeepBody).not.toHaveBeenCalled();
  });

  it("열람 시각을 저장하다 실패하면 500 이고 본문 칸이 없다", async () => {
    const store = createMemoryPurchaseStore([record()]);
    store.failNext("markOpened");

    const result = await openPeriodDeep(WEEK, null, depsOf(store));

    expect(httpStatusOfPeriodOpen(result)).toBe(500);
    expect(bodyKeyOf(result)).toBe(false);
    expect(loader.loadPeriodDeepBody).not.toHaveBeenCalled();
  });

  it("구매를 찾다 실패하면 500 이다", async () => {
    const store = createMemoryPurchaseStore([record()]);
    store.failNext("findPeriodPurchase");

    expect(httpStatusOfPeriodOpen(await openPeriodDeep(WEEK, null, depsOf(store)))).toBe(500);
  });

  it("열람 시각을 저장한 뒤 본문을 만들 수 없으면 404 이고 열람 시각은 남아 있다", async () => {
    const seed = record();
    const store = createMemoryPurchaseStore([seed]);
    loader.loadPeriodDeepBody.mockResolvedValue(null);

    const result = await openPeriodDeep(WEEK, null, depsOf(store));

    expect(httpStatusOfPeriodOpen(result)).toBe(404);
    expect(store.snapshot(seed.id)?.openedAt).toEqual(FIRST_OPEN);
  });
});

describe("그룹 상세 열어보기", () => {
  const GROUP = { product: "group-deep", subjectId: "g-1", periodKey: "2026", viewerResultId: "r-1" } as const;
  const GROUP_BODY: GroupDeepBody = {
    year: 2026,
    members: [{ memberNo: 2, axes: [], workTip: "지금-동료-요령" }],
  };
  const KEPT_PEER_CONTENT = { memberNo: 2, axes: [], workTip: "굳힌-동료-요령" };

  function groupPurchase(): PurchaseRecord {
    return record({ product: "group-deep", subjectId: "g-1", periodKey: "2026", viewerResultId: "r-1" });
  }

  function groupSetup(over: { memberIds: readonly string[]; owned?: readonly string[]; peerAlive?: boolean; kept?: boolean }) {
    const seed = groupPurchase();
    const store = createMemoryPurchaseStore([seed]);
    const groups = createMemoryGroupStore({
      groups: [{ id: "g-1", creatorResultId: "r-2", createdAt: PAID_AT, nextMemberNo: 10 }],
      members: over.memberIds.map((id) => ({ groupId: "g-1", resultId: id, memberNo: Number(id.slice(2)), joinedAt: PAID_AT })),
      kept: over.kept
        ? [
            {
              panel: {
                purchaseId: seed.id,
                groupId: "g-1",
                groupCreatedAt: PAID_AT,
                viewerResultId: "r-1",
                viewerMemberNo: 1,
                year: 2026,
                reason: "left",
                keptAt: PAID_AT,
              },
              peers: [{ purchaseId: seed.id, peerResultId: "r-2", peerMemberNo: 2, content: KEPT_PEER_CONTENT }],
            },
          ]
        : [],
    });
    const alive = over.peerAlive ?? true;
    const persons: PersonSource = {
      person: async (id) => (id === "r-1" || alive ? { birth: { year: 1990, month: 1, day: 1 }, dayMaster: 0 as Stem } : null),
      pair: async () => null,
      subAxes: async () => ({ A1: 50 }),
    };
    const deps: OpenPeriodDeepDeps = {
      ...depsOf(store),
      groups,
      persons,
      owners: { ownedResultIds: async () => [...(over.owned ?? ["r-1"])] },
    };
    return { seed, store, deps };
  }

  beforeEach(() => {
    loader.loadGroupDeepBody.mockReset();
    loader.loadGroupDeepBody.mockResolvedValue(GROUP_BODY);
  });

  it("지금 멤버가 동료가 있는 자리를 열면 열람 시각을 저장하고 지금 동료의 본문을 스냅숏 없이 돌려준다", async () => {
    const { seed, store, deps } = groupSetup({ memberIds: ["r-1", "r-2"] });

    const result = await openPeriodDeep(GROUP, null, deps);

    expect(result).toEqual({ status: "opened", body: { product: "group-deep", body: GROUP_BODY } });
    expect(store.snapshot(seed.id)?.openedAt).toEqual(FIRST_OPEN);
    expect(await store.getDeepSnapshot(seed.id)).toBeNull();
    expect(loader.loadGroupDeepBody).toHaveBeenCalledWith({ groupId: "g-1", viewerResultId: "r-1", year: 2026 });
  });

  it("나간 멤버가 남은 판을 열면 굳힌 동료 내용을 돌려주고 동료 본문을 새로 만들지 않는다", async () => {
    const { seed, store, deps } = groupSetup({ memberIds: ["r-2"], kept: true });

    const result = await openPeriodDeep(GROUP, null, deps);

    expect(result).toEqual({
      status: "opened",
      body: { product: "group-deep", body: { year: 2026, members: [KEPT_PEER_CONTENT] } },
    });
    expect(store.snapshot(seed.id)?.openedAt).toEqual(FIRST_OPEN);
    expect(loader.loadGroupDeepBody).not.toHaveBeenCalled();
  });

  it("지금 동료의 본문을 만들다 던지면 500 이고 열람 시각을 저장하지 않는다", async () => {
    const { seed, store, deps } = groupSetup({ memberIds: ["r-1", "r-2"] });
    loader.loadGroupDeepBody.mockRejectedValueOnce(new Error("본문 실패 주입"));

    const result = await openPeriodDeep(GROUP, null, deps);

    expect(httpStatusOfPeriodOpen(result)).toBe(500);
    expect(store.snapshot(seed.id)?.openedAt).toBeNull();
  });

  it("보는 사람의 결과가 소유 쿠키에 없으면 403 이고 열람 시각을 저장하지 않는다", async () => {
    const { seed, store, deps } = groupSetup({ memberIds: ["r-1", "r-2"], owned: ["r-9"] });

    const result = await openPeriodDeep(GROUP, null, deps);

    expect(httpStatusOfPeriodOpen(result)).toBe(403);
    expect(bodyKeyOf(result)).toBe(false);
    expect(store.snapshot(seed.id)?.openedAt).toBeNull();
  });

  it("보는 사람의 결과 id 를 빼거나 해가 네 자리가 아니면 400 이다", async () => {
    const { deps } = groupSetup({ memberIds: ["r-1", "r-2"] });

    const withoutViewer = await openPeriodDeep({ product: "group-deep", subjectId: "g-1", periodKey: "2026" }, null, deps);
    const badYear = await openPeriodDeep({ ...GROUP, periodKey: "26" }, null, deps);

    expect([httpStatusOfPeriodOpen(withoutViewer), httpStatusOfPeriodOpen(badYear)]).toEqual([400, 400]);
  });

  it("그 해의 구매가 없으면 404 이다", async () => {
    const { deps } = groupSetup({ memberIds: ["r-1", "r-2"] });

    const result = await openPeriodDeep({ ...GROUP, periodKey: "2025" }, null, deps);

    expect(httpStatusOfPeriodOpen(result)).toBe(404);
  });

  it("동료가 없는 자리는 409 이고 열람 시각을 저장하지 않는다", async () => {
    const { seed, store, deps } = groupSetup({ memberIds: ["r-1"] });

    const result = await openPeriodDeep(GROUP, null, deps);

    expect(httpStatusOfPeriodOpen(result)).toBe(409);
    expect(store.snapshot(seed.id)?.openedAt).toBeNull();
    expect(loader.loadGroupDeepBody).not.toHaveBeenCalled();
  });

  it("남은 판이 없는 나간 멤버는 403 이고 남은 판의 동료 결과가 모두 지워졌으면 409 이다", async () => {
    const noPanel = groupSetup({ memberIds: ["r-2"] });
    const peerGone = groupSetup({ memberIds: ["r-2"], kept: true, peerAlive: false });

    const forbidden = await openPeriodDeep(GROUP, null, noPanel.deps);
    const notOpenable = await openPeriodDeep(GROUP, null, peerGone.deps);

    expect([httpStatusOfPeriodOpen(forbidden), httpStatusOfPeriodOpen(notOpenable)]).toEqual([403, 409]);
    expect(peerGone.store.snapshot(peerGone.seed.id)?.openedAt).toBeNull();
  });
});

describe("열어보기 결과의 상태 코드", () => {
  it("결과 코드마다 200·400·403·404·409·500 으로 옮긴다", () => {
    const codes = ["invalid_input", "forbidden", "not_found", "not_openable", "store_failed"] as const;

    expect([
      httpStatusOfPeriodOpen({ status: "opened", body: SECRET_BODY }),
      ...codes.map((code) => httpStatusOfPeriodOpen({ status: "error", code })),
    ]).toEqual([200, 400, 403, 404, 409, 500]);
  });
});
