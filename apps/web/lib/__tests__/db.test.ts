import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { createD1ReactionStore } from "@/server/reactions/d1-reaction-store";
import { createFileReactionStore } from "@/server/reactions/file-reaction-store";
import { countingD1 } from "@/test-support/smoke-marker";

import { d1Store } from "../db/d1";
import { fileStore, loadFileDb } from "../db/file";
import { createD1GroupStore } from "../../server/groups/d1-group-store";
import { createFileGroupStore } from "../../server/groups/file-group-store";
import type { KeptPanelInput } from "../../server/groups/group-store";
import { sqliteD1, sqliteD1UpTo } from "./sqliteD1";

const DATA = path.join(process.cwd(), ".data");

/**
 * 파일 저장소는 로컬 `next dev` 에서 쓰는 길이다. 이 길이 막히면 계정 없이
 * 받아 본 사람이 아무것도 못 하게 된다. Cloudflare 에서는 D1 을 쓰는데, 그건
 * Worker 바인딩이 있어야 해서 단위 테스트가 아니라 프리뷰에서 확인한다.
 */
describe("파일 저장소", () => {
  afterEach(async () => {
    await rm(path.join(DATA, "store.json"), { force: true });
    await rm(path.join(DATA, "groups.json"), { force: true });
  });

  it("결과를 저장하고 다시 읽는다", async () => {
    const s = fileStore();
    const saved = await s.saveReading(
      { date: "1994-03-15", time: "07:20" },
      "지민",
    );

    expect(saved.id.length).toBeGreaterThan(4);
    const found = await s.getReading(saved.id);
    expect(found?.nickname).toBe("지민");
    expect(found?.input.date).toBe("1994-03-15");
  });

  // 결과 주소에 생년월일이 들어가면 링크만으로 남의 생일을 알 수 있다.
  it("아이디에 생년월일이 들어가지 않는다", async () => {
    const s = fileStore();
    const saved = await s.saveReading({ date: "1994-03-15" });
    expect(saved.id).not.toContain("1994");
    expect(saved.id).not.toContain("0315");
  });

  it("없는 결과를 찾으면 비어 있다", async () => {
    expect(await fileStore().getReading("없는아이디")).toBeNull();
  });

  it("궁합을 저장하고 다시 읽는다", async () => {
    const s = fileStore();
    const a = await s.saveReading({ date: "1994-03-15" }, "지민");
    const b = await s.saveReading({ date: "1991-08-23" }, "현우");
    const m = await s.saveMatch(a.id, b.id);

    const found = await s.getMatch(m.id);
    expect(found?.a).toBe(a.id);
    expect(found?.b).toBe(b.id);
  });

  // 개인정보처리방침에 삭제 요청을 받겠다고 적었다.
  it("결과를 지우면 그것을 쓴 궁합도 사라진다", async () => {
    const s = fileStore();
    const a = await s.saveReading({ date: "1994-03-15" });
    const b = await s.saveReading({ date: "1991-08-23" });
    const m = await s.saveMatch(a.id, b.id);

    expect(await s.deleteReading(a.id)).toBe(true);
    expect(await s.getReading(a.id)).toBeNull();
    expect(await s.getMatch(m.id)).toBeNull();
    // 다른 쪽 결과는 남는다.
    expect(await s.getReading(b.id)).not.toBeNull();
  });

  it("없는 결과를 지우면 거짓을 낸다", async () => {
    expect(await fileStore().deleteReading("없는아이디")).toBe(false);
  });

  it("구매를 기록하고 다시 찾는다", async () => {
    const s = fileStore();
    expect(await s.findPurchase("luck-deep", "abc")).toBeNull();

    await s.recordPurchase("luck-deep", "abc", null, false);
    const found = await s.findPurchase("luck-deep", "abc");
    expect(found?.productId).toBe("luck-deep");
    // 결제 수단이 없는 동안에는 실제 결제가 아니었음을 남긴다.
    expect(found?.settled).toBe(false);
  });

  it("금액과 결제 아이디를 넣어 구매를 기록하면 다시 찾을 때 같은 값이 나오고 환불 시각은 비어 있다", async () => {
    const s = fileStore();
    await s.recordPurchase("luck-deep", "abc", "tx-1", true, {
      amount: 1000,
      paymentId: "pay-1",
    });
    const found = await s.findPurchase("luck-deep", "abc");
    expect(found?.amount).toBe(1000);
    expect(found?.paymentId).toBe("pay-1");
    expect(found?.settled).toBe(true);
    expect(found?.refundedAt).toBeNull();
  });

  it("저장 파일에 적힌 환불 시각은 그대로 읽힌다", async () => {
    await mkdir(DATA, { recursive: true });
    await writeFile(
      path.join(DATA, "store.json"),
      JSON.stringify({
        purchases: {
          "luck-deep:abc": {
            id: "p1",
            productId: "luck-deep",
            targetId: "abc",
            transactionId: "tx-1",
            paidAt: "2026-10-01T00:00:00.000Z",
            settled: true,
            amount: 1000,
            paymentId: "pay-1",
            refundedAt: "2026-10-02T00:00:00.000Z",
          },
        },
      }),
      "utf8",
    );
    const found = await fileStore().findPurchase("luck-deep", "abc");
    expect(found?.refundedAt).toBe("2026-10-02T00:00:00.000Z");
  });

  // 열이 생기기 전에 저장한 무료 기간 기록이 파일에 남아 있을 수 있다.
  it("금액·결제 아이디·환불 시각·동의 시각이 없는 옛 구매 기록은 네 값이 비어 있고 나머지는 그대로 읽힌다", async () => {
    await mkdir(DATA, { recursive: true });
    await writeFile(
      path.join(DATA, "store.json"),
      JSON.stringify({
        purchases: {
          "luck-deep:abc": {
            id: "p1",
            productId: "luck-deep",
            targetId: "abc",
            transactionId: null,
            paidAt: "2026-01-01T00:00:00.000Z",
            settled: false,
          },
        },
      }),
      "utf8",
    );
    const found = await fileStore().findPurchase("luck-deep", "abc");
    expect(found?.amount).toBeNull();
    expect(found?.paymentId).toBeNull();
    expect(found?.refundedAt).toBeNull();
    expect(found?.consentedAt).toBeNull();
    expect(found?.paidAt).toBe("2026-01-01T00:00:00.000Z");
    expect(found?.settled).toBe(false);
  });

  it("상품이 다르면 구매도 따로 센다", async () => {
    const s = fileStore();
    await s.recordPurchase("luck-deep", "abc", null, false);
    expect(await s.findPurchase("match-deep", "abc")).toBeNull();
  });

  // 처리방침에 결과는 3년, 구매 기록은 5년 둔다고 적었다. 두 기한을 따로 센다.
  it("기한이 지난 결과와 그 궁합은 지우고 구매 기록은 제 기한까지 둔다", async () => {
    const s = fileStore();
    const a = await s.saveReading({ date: "1994-03-15" });
    const b = await s.saveReading({ date: "1991-08-23" });
    const m = await s.saveMatch(a.id, b.id);
    await s.recordPurchase("match-deep", m.id, null, false);

    // 결과 기한은 지났고 구매 기록 기한은 아직 남은 때.
    const removed = await s.purgeExpired("9999-01-01T00:00:00.000Z", "2000-01-01T00:00:00.000Z");

    // 예전 형식 파일이 남아 있으면 그 결과도 함께 지워지므로 개수는 두 건 이상이다.
    expect(removed.readings).toBeGreaterThanOrEqual(2);
    expect(removed.purchases).toBe(0);
    expect(await s.getReading(a.id)).toBeNull();
    expect(await s.getReading(b.id)).toBeNull();
    expect(await s.getMatch(m.id)).toBeNull();
    expect(await s.findPurchase("match-deep", m.id)).not.toBeNull();
  });

  it("기한이 남은 결과는 지우지 않는다", async () => {
    const s = fileStore();
    const a = await s.saveReading({ date: "1994-03-15" });
    await s.purgeExpired("2000-01-01T00:00:00.000Z", "2000-01-01T00:00:00.000Z");
    expect(await s.getReading(a.id)).not.toBeNull();
  });
});

/**
 * 처리방침은 결과가 지워질 때 그룹 멤버 기록과 남은 그룹 상세도 함께 지운다고 적는다.
 * 기한 만료로 지울 때도 결과 지우기(`removeResultEverywhere`)와 같은 행이 남아야 한다.
 */
describe.each([
  [
    "파일 저장소",
    () => ({ store: fileStore(), groups: createFileGroupStore(DATA) }),
  ],
  [
    "D1 저장소",
    () => {
      const db = sqliteD1();
      return { store: d1Store(db), groups: createD1GroupStore(db) };
    },
  ],
] as const)("기한 만료 삭제의 그룹 정리: %s", (_name, make) => {
  afterEach(async () => {
    vi.useRealTimers();
    await rm(path.join(DATA, "store.json"), { force: true });
    await rm(path.join(DATA, "groups.json"), { force: true });
  });

  const OLD = new Date("2020-01-01T00:00:00.000Z");
  const NEW = new Date("2026-10-01T00:00:00.000Z");
  const CUTOFF = "2023-10-01T00:00:00.000Z";

  function panel(purchaseId: string, groupId: string, viewer: string, peers: readonly string[]): KeptPanelInput {
    return {
      panel: {
        purchaseId,
        groupId,
        groupCreatedAt: NEW,
        viewerResultId: viewer,
        viewerMemberNo: 1,
        year: 2026,
        reason: "deleted",
        keptAt: NEW,
      },
      peers: peers.map((peerResultId, index) => ({
        purchaseId,
        peerResultId,
        peerMemberNo: index + 2,
        content: { memberNo: index + 2, axes: [], workTip: "" },
      })),
    };
  }

  it("지운 결과의 멤버 자리와 그 결과가 든 남은 그룹 상세를 지우고 멤버가 없어진 그룹을 지운다", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const { store, groups } = make();
    vi.setSystemTime(OLD);
    const old1 = await store.saveReading({ date: "1994-03-15" });
    const old2 = await store.saveReading({ date: "1991-08-23" });
    vi.setSystemTime(NEW);
    const keep = await store.saveReading({ date: "1990-01-01" });

    // 남는 멤버가 있는 그룹과 지울 결과만 든 그룹.
    await groups.createGroup({ id: "g-mixed", creatorResultId: old1.id, requestId: "c-mixed", now: NEW });
    await groups.addMember({ groupId: "g-mixed", resultId: keep.id, requestId: "j-keep", now: NEW });
    await groups.createGroup({ id: "g-old", creatorResultId: old1.id, requestId: "c-old", now: NEW });
    await groups.addMember({ groupId: "g-old", resultId: old2.id, requestId: "j-old2", now: NEW });
    // 남은 그룹 상세 둘: 남는 결과가 본 판(동료는 지울 결과)과 지울 결과가 본 판.
    await groups.createGroup({ id: "g-gone", creatorResultId: keep.id, requestId: "c-gone", now: NEW });
    await groups.deleteGroup("g-gone", [
      panel("p-keep", "g-gone", keep.id, [old1.id, old2.id]),
      panel("p-old", "g-gone", old2.id, [keep.id]),
    ]);

    const removed = await store.purgeExpired(CUTOFF, "2000-01-01T00:00:00.000Z");

    expect(removed.readings).toBeGreaterThanOrEqual(2);
    expect(await store.getReading(keep.id)).not.toBeNull();
    expect((await groups.listMembers("g-mixed")).map((m) => m.resultId)).toEqual([keep.id]);
    expect(await groups.findGroup("g-mixed")).not.toBeNull();
    expect(await groups.findGroup("g-old")).toBeNull();
    expect(await groups.listMembers("g-old")).toEqual([]);
    expect(await groups.listGroupsOfResult(old1.id)).toEqual([]);
    expect(await groups.listGroupsOfResult(old2.id)).toEqual([]);
    expect(await groups.findKeptPanel("p-keep")).not.toBeNull();
    expect(await groups.listKeptPeers("p-keep")).toEqual([]);
    expect(await groups.findKeptPanel("p-old")).toBeNull();
    expect(await groups.listKeptPeers("p-old")).toEqual([]);
  });

  it("기한이 남은 결과의 그룹 기록은 그대로 둔다", async () => {
    const { store, groups } = make();
    const a = await store.saveReading({ date: "1994-03-15" });
    const b = await store.saveReading({ date: "1991-08-23" });
    await groups.createGroup({ id: "g1", creatorResultId: a.id, requestId: "c1", now: NEW });
    await groups.addMember({ groupId: "g1", resultId: b.id, requestId: "j1", now: NEW });

    await store.purgeExpired("2000-01-01T00:00:00.000Z", "2000-01-01T00:00:00.000Z");

    expect((await groups.listMembers("g1")).map((m) => m.resultId)).toEqual([a.id, b.id]);
  });
});

/**
 * 두 구현이 같은 약속을 지키는지 같은 테스트로 고정한다. D1 쪽은 실제 migrations 를 적용한
 * SQLite 라서 부분 unique 인덱스와 조건부 upsert 가 진짜 SQL 로 돈다.
 */
describe.each([
  ["파일 저장소", () => fileStore()],
  ["D1 저장소(0005 까지)", () => d1Store(sqliteD1UpTo(5))],
  ["D1 저장소", () => d1Store(sqliteD1())],
] as const)("구매 기록의 결제 아이디 보호: %s", (_name, make) => {
  afterEach(async () => {
    vi.useRealTimers();
    await rm(path.join(DATA, "store.json"), { force: true });
  });

  const pay = (id: string, amount = 1000) => ({ amount, paymentId: id });

  it("무료 기간 기록 위에 결제를 기록하면 결제 아이디와 결제 시각으로 바뀌고 행은 하나다", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const s = make();
    vi.setSystemTime(new Date("2026-09-01T00:00:00.000Z"));
    await s.recordPurchase("luck-deep", "abc", null, false);

    vi.setSystemTime(new Date("2026-10-08T03:00:00.000Z"));
    const saved = await s.recordPurchase("luck-deep", "abc", "tx-1", true, pay("pay-1"));

    expect(saved?.paymentId).toBe("pay-1");
    expect(saved?.paidAt).toBe("2026-10-08T03:00:00.000Z");
    const found = await s.findPurchase("luck-deep", "abc");
    expect(found).toMatchObject({ settled: true, amount: 1000, paymentId: "pay-1" });
    expect(found?.paidAt).toBe("2026-10-08T03:00:00.000Z");
  });

  it("다른 결제가 이미 붙은 대상에 새 결제를 기록해도 덮지 않고 원래 행을 돌려준다", async () => {
    const s = make();
    await s.recordPurchase("luck-deep", "abc", "tx-1", true, pay("pay-1"));

    const saved = await s.recordPurchase("luck-deep", "abc", "tx-2", true, pay("pay-2", 1000));

    expect(saved?.paymentId).toBe("pay-1");
    expect(await s.findPurchase("luck-deep", "abc")).toMatchObject({
      transactionId: "tx-1",
      paymentId: "pay-1",
    });
  });

  it("결제가 붙은 대상에 무료 기록을 다시 써도 결제 정보는 지워지지 않는다", async () => {
    const s = make();
    await s.recordPurchase("luck-deep", "abc", "tx-1", true, pay("pay-1"));

    await s.recordPurchase("luck-deep", "abc", null, false);

    expect(await s.findPurchase("luck-deep", "abc")).toMatchObject({
      settled: true,
      amount: 1000,
      paymentId: "pay-1",
    });
  });

  it("같은 결제를 같은 대상에 다시 기록해도 행과 결제 시각이 그대로다", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const s = make();
    vi.setSystemTime(new Date("2026-10-08T03:00:00.000Z"));
    const first = await s.recordPurchase("luck-deep", "abc", "tx-1", true, pay("pay-1"));

    vi.setSystemTime(new Date("2026-10-09T03:00:00.000Z"));
    const again = await s.recordPurchase("luck-deep", "abc", "tx-1", true, pay("pay-1"));

    expect(again?.id).toBe(first?.id);
    expect(again?.paidAt).toBe("2026-10-08T03:00:00.000Z");
  });

  it("같은 결제 아이디를 다른 대상에 기록하려 하면 null 을 돌려주고 그 대상에는 행이 생기지 않는다", async () => {
    const s = make();
    await s.recordPurchase("luck-deep", "abc", "tx-1", true, pay("pay-1"));

    expect(await s.recordPurchase("luck-deep", "other", "tx-1", true, pay("pay-1"))).toBeNull();
    expect(await s.findPurchase("luck-deep", "other")).toBeNull();
  });

  it("결제 아이디가 없는 무료 기록은 여러 대상에 있어도 서로 걸리지 않는다", async () => {
    const s = make();
    await s.recordPurchase("luck-deep", "abc", null, false);
    await s.recordPurchase("luck-deep", "def", null, false);

    expect(await s.findPurchase("luck-deep", "abc")).not.toBeNull();
    expect(await s.findPurchase("luck-deep", "def")).not.toBeNull();
  });

  it("서로 다른 두 결제를 같은 대상에 동시에 기록하면 먼저 쓴 결제 하나만 남고 둘 다 그 행을 돌려받는다", async () => {
    const s = make();

    const [one, two] = await Promise.all([
      s.recordPurchase("luck-deep", "abc", "tx-1", true, pay("pay-1")),
      s.recordPurchase("luck-deep", "abc", "tx-2", true, pay("pay-2")),
    ]);

    const kept = (await s.findPurchase("luck-deep", "abc"))?.paymentId;
    expect(kept === "pay-1" || kept === "pay-2").toBe(true);
    expect(one?.paymentId).toBe(kept);
    expect(two?.paymentId).toBe(kept);
  });
});

/**
 * 환불 시각은 결제 아이디로 찾은 행에 처음 한 번만 남는다. 환불 스크립트와 취소 웹훅이
 * 같은 결제를 두 번 기록하려 할 수 있다. 그래서 두 번째 호출이 시각을 덮어쓰지 않는 것이 약속이다.
 */
describe.each([
  ["파일 저장소", () => fileStore()],
  ["D1 저장소(0005 까지)", () => d1Store(sqliteD1UpTo(5))],
  ["D1 저장소", () => d1Store(sqliteD1())],
] as const)("구매 기록의 환불 시각: %s", (_name, make) => {
  afterEach(async () => {
    await rm(path.join(DATA, "store.json"), { force: true });
  });

  const pay = (id: string) => ({ amount: 1000, paymentId: id });

  it("결제 아이디로 환불 시각을 남기면 그 행의 환불 시각만 채워지고 다른 열과 다른 대상의 행은 그대로다", async () => {
    const s = make();
    const target = await s.recordPurchase("luck-deep", "abc", "tx-1", true, pay("pay-1"));
    const other = await s.recordPurchase("luck-deep", "def", "tx-2", true, pay("pay-2"));

    const marked = await s.markPurchaseRefunded("pay-1", "2026-10-09T01:00:00.000Z");

    expect(marked).toEqual({ ...target, refundedAt: "2026-10-09T01:00:00.000Z" });
    expect(await s.findPurchase("luck-deep", "abc")).toEqual(marked);
    expect(await s.findPurchase("luck-deep", "def")).toEqual(other);
  });

  it("이미 환불 시각이 있는 결제에 다시 남기면 처음 시각을 덮어쓰지 않고 그 행을 돌려준다", async () => {
    const s = make();
    await s.recordPurchase("luck-deep", "abc", "tx-1", true, pay("pay-1"));
    await s.markPurchaseRefunded("pay-1", "2026-10-09T01:00:00.000Z");

    const again = await s.markPurchaseRefunded("pay-1", "2026-10-10T01:00:00.000Z");

    expect(again?.refundedAt).toBe("2026-10-09T01:00:00.000Z");
    expect((await s.findPurchase("luck-deep", "abc"))?.refundedAt).toBe("2026-10-09T01:00:00.000Z");
  });

  it("없는 결제 아이디에 환불 시각을 남기면 null 을 돌려주고 기존 행은 바뀌지 않는다", async () => {
    const s = make();
    const kept = await s.recordPurchase("luck-deep", "abc", "tx-1", true, pay("pay-1"));

    expect(await s.markPurchaseRefunded("pay-9", "2026-10-09T01:00:00.000Z")).toBeNull();
    expect(await s.findPurchase("luck-deep", "abc")).toEqual(kept);
  });
});

/**
 * 결과를 지우는 두 길(직접 지우기와 보관 기간 지우기)이 그 결과의 반응도 같이 지운다.
 * 파일은 반응을 같은 store.json 에 두므로 DATA 폴더의 반응 저장소로 넣고 읽는다.
 */
describe.each([
  [
    "파일 저장소",
    () => ({
      store: fileStore(),
      reactions: createFileReactionStore(DATA),
    }),
  ],
  [
    "D1 저장소",
    () => {
      const db = sqliteD1();
      return { store: d1Store(db), reactions: createD1ReactionStore(db) };
    },
  ],
] as const)("결과를 지울 때 반응 지우기: %s", (_name, make) => {
  afterEach(async () => {
    await rm(path.join(DATA, "store.json"), { force: true });
  });

  const T = new Date("2026-11-03T01:00:00.000Z");

  it("결과를 지우면 그 결과의 반응만 사라지고 다른 결과의 반응은 그대로다", async () => {
    const { store: s, reactions } = make();
    const a = await s.saveReading({ date: "1994-03-15" });
    const b = await s.saveReading({ date: "1991-08-23" });
    await reactions.saveReaction(a.id, "type32:a:0", "yes", T);
    await reactions.saveReaction(b.id, "type32:a:0", "no", T);

    expect(await s.deleteReading(a.id)).toBe(true);

    expect(await reactions.listReactions(a.id)).toEqual({});
    expect(await reactions.listReactions(b.id)).toEqual({ "type32:a:0": "no" });
  });

  it("보관 기간이 지난 결과를 지우면 그 반응도 사라지고 남긴 결과의 반응은 그대로다", async () => {
    const { store: s, reactions } = make();
    const old = await s.saveReading({ date: "1994-03-15" });
    await reactions.saveReaction(old.id, "type32:a:0", "yes", T);
    // 기준 시각 사이에 두 결과를 저장해 하나만 만료되게 한다.
    await new Promise((resolve) => setTimeout(resolve, 5));
    const cutoff = new Date().toISOString();
    await new Promise((resolve) => setTimeout(resolve, 5));
    const fresh = await s.saveReading({ date: "1991-08-23" });
    await reactions.saveReaction(fresh.id, "type32:a:0", "no", T);

    await s.purgeExpired(cutoff, "2000-01-01T00:00:00.000Z");

    expect(await reactions.listReactions(old.id)).toEqual({});
    expect(await reactions.listReactions(fresh.id)).toEqual({ "type32:a:0": "no" });
  });
});

describe("D1 결과 지우기 묶음", () => {
  it("결과를 지우는 요청은 열람 줄과 반응과 궁합과 결과를 db.batch 한 번에 담는다", async () => {
    const db = sqliteD1();
    const batch = vi.spyOn(db, "batch");
    const s = d1Store(db);
    const a = await s.saveReading({ date: "1994-03-15" });

    await s.deleteReading(a.id);

    expect(batch).toHaveBeenCalledTimes(1);
    // 궁합 열람 줄, 결과 열람 줄, 반응, 궁합, 결과 순서다.
    expect(batch.mock.calls[0]?.[0]).toHaveLength(5);
  });
});

/**
 * 해외 결제는 엑심베이 구매 저장소가 같은 구매 행에 통화(USD)를 쓴다. 결과 화면의 계약 내용 줄은 이 저장소로
 * 구매를 읽으므로 통화를 놓치면 USD 199 가 "199원" 으로 찍힌다. 칸이 없던 DB 와 옛 기록은 원화로 읽는다.
 */
describe("구매 기록의 결제 통화", () => {
  afterEach(async () => {
    await rm(path.join(DATA, "store.json"), { force: true });
  });

  it("D1 저장소는 currency 칸이 USD 인 행을 USD 로 읽고 국내 결제 행은 KRW 로 읽는다", async () => {
    const db = sqliteD1();
    const s = d1Store(db);
    await s.recordPurchase("luck-deep", "usd", "tx-1", true, { amount: 199, paymentId: "pay-usd" });
    await s.recordPurchase("luck-deep", "krw", "tx-2", true, { amount: 1000, paymentId: "pay-krw" });
    await db.prepare("update purchases set currency = 'USD' where payment_id = ?").bind("pay-usd").run();

    expect((await s.findPurchase("luck-deep", "usd"))?.currency).toBe("USD");
    expect((await s.findPurchase("luck-deep", "krw"))?.currency).toBe("KRW");
  });

  it("0007 이관 전 D1 저장소는 칸이 없어도 KRW 로 읽는다", async () => {
    const s = d1Store(sqliteD1UpTo(5));
    await s.recordPurchase("luck-deep", "old", "tx-1", true, { amount: 1000, paymentId: "pay-old" });

    expect((await s.findPurchase("luck-deep", "old"))?.currency).toBe("KRW");
  });

  it("파일 저장소는 같은 객체에 적힌 USD 를 읽고 통화가 없는 옛 기록은 KRW 로 읽는다", async () => {
    const base = {
      transactionId: null,
      paidAt: "2026-10-30T00:00:00.000Z",
      settled: true,
      refundedAt: null,
      consentedAt: null,
    };
    await mkdir(DATA, { recursive: true });
    await writeFile(
      path.join(DATA, "store.json"),
      JSON.stringify({
        readings: {},
        matches: {},
        purchases: {
          "luck-deep:usd": { ...base, id: "p1", productId: "luck-deep", targetId: "usd", amount: 199, paymentId: "pay-usd", currency: "USD" },
          "luck-deep:old": { ...base, id: "p2", productId: "luck-deep", targetId: "old", amount: 1000, paymentId: "pay-old" },
        },
      }),
    );
    const s = fileStore();

    expect((await s.findPurchase("luck-deep", "usd"))?.currency).toBe("USD");
    expect((await s.findPurchase("luck-deep", "old"))?.currency).toBe("KRW");
  });
});

describe("D1 이관", () => {
  // 0004 가 빠진 채 코드만 배포하면 구매 기록 insert 가 "no such column" 으로 실패한다.
  // 시험 도구가 migrations 폴더를 이름순으로 모두 적용하므로 DB 를 만드는 것만으로 0001~0004 가 오류 없이 돈다.
  it("이관을 처음부터 순서대로 적용한 DB 의 구매 표에 동의 시각 열이 있다", async () => {
    const column = await sqliteD1()
      .prepare("select name from pragma_table_info('purchases') where name = ?")
      .bind("consented_at")
      .first<{ name: string }>();

    expect(column?.name).toBe("consented_at");
  });
});

/**
 * 동의 시각은 청약철회 제한을 확인했다는 증빙이라 값이 사라지거나 바뀌면 안 된다.
 * 두 구현이 같은 약속을 지키는지 같은 테스트로 고정한다.
 */
describe.each([
  ["파일 저장소", () => fileStore()],
  ["D1 저장소(0005 까지)", () => d1Store(sqliteD1UpTo(5))],
  ["D1 저장소", () => d1Store(sqliteD1())],
] as const)("구매 기록의 동의 시각: %s", (_name, make) => {
  afterEach(async () => {
    await rm(path.join(DATA, "store.json"), { force: true });
  });

  const pay = (id: string, consentedAt?: string) => ({
    amount: 1000,
    paymentId: id,
    ...(consentedAt ? { consentedAt } : {}),
  });

  it("동의 시각을 넣어 구매를 기록하면 다시 찾을 때 같은 시각이 나온다", async () => {
    const s = make();
    await s.recordPurchase("luck-deep", "abc", "tx-1", true, pay("pay-1", "2026-10-10T03:04:05.000Z"));

    expect((await s.findPurchase("luck-deep", "abc"))?.consentedAt).toBe(
      "2026-10-10T03:04:05.000Z",
    );
  });

  it("동의 시각을 넣지 않고 구매를 기록하면 다시 찾을 때 동의 시각이 비어 있다", async () => {
    const s = make();
    await s.recordPurchase("luck-deep", "abc", "tx-1", true, pay("pay-1"));

    expect((await s.findPurchase("luck-deep", "abc"))?.consentedAt).toBeNull();
  });

  // 브라우저 확인이 먼저 시각을 남긴 뒤 시각 없는 웹훅이 같은 결제를 다시 기록해도 지우면 안 된다.
  it("동의 시각이 든 결제를 같은 결제 아이디로 동의 시각 없이 다시 기록해도 처음 시각이 그대로다", async () => {
    const s = make();
    await s.recordPurchase("luck-deep", "abc", "tx-1", true, pay("pay-1", "2026-10-10T03:04:05.000Z"));

    const again = await s.recordPurchase("luck-deep", "abc", "tx-1", true, pay("pay-1"));

    expect(again?.consentedAt).toBe("2026-10-10T03:04:05.000Z");
    expect((await s.findPurchase("luck-deep", "abc"))?.consentedAt).toBe(
      "2026-10-10T03:04:05.000Z",
    );
  });

  // 무료 기간에 남긴 동의는 이 결제에 대한 동의가 아니라서 이어받지 않고 결제 쪽 값으로 바꾼다.
  it("동의 시각이 든 무료 기간 기록 위에 다른 동의 시각이 든 결제를 기록하면 결제 쪽 시각으로 바뀐다", async () => {
    const s = make();
    await s.recordPurchase("luck-deep", "abc", null, false, {
      consentedAt: "2026-09-01T00:00:00.000Z",
    });

    await s.recordPurchase("luck-deep", "abc", "tx-1", true, pay("pay-1", "2026-10-10T03:04:05.000Z"));

    expect((await s.findPurchase("luck-deep", "abc"))?.consentedAt).toBe(
      "2026-10-10T03:04:05.000Z",
    );
  });

  // 바로 위 테스트의 짝이다. 결제 쪽에 시각이 없을 때 무료 기간의 시각을 이어받으면 이 결제와 무관한
  // 시각이 청약철회 동의 증빙처럼 남는다. 증거가 없으면 비어 있어야 한다.
  it("동의 시각이 든 무료 기간 기록 위에 동의 시각 없는 결제를 기록하면 무료 기간의 시각을 이어받지 않고 비어 있다", async () => {
    const s = make();
    await s.recordPurchase("luck-deep", "abc", null, false, {
      consentedAt: "2026-09-01T00:00:00.000Z",
    });

    await s.recordPurchase("luck-deep", "abc", "tx-1", true, pay("pay-1"));

    expect((await s.findPurchase("luck-deep", "abc"))?.consentedAt).toBeNull();
  });
});

describe.each([
  ["파일 저장소", () => ({ s: fileStore(), readingIds: async () => Object.keys((await loadFileDb()).readings) })],
  [
    "D1 저장소",
    () => {
      // 운영 D1 처럼 묶음이 실패하면 앞 문장도 되돌리는 대역이다.
      const db = countingD1(sqliteD1());
      const readingIds = async () => (await db.prepare("select id from readings").run<{ id: string }>()).results.map((row) => row.id);
      return { s: d1Store(db), readingIds };
    },
  ],
] as const)("초대받은 사람의 결과와 궁합을 함께 쓰기: %s", (_name, make) => {
  afterEach(async () => {
    await rm(path.join(DATA, "store.json"), { force: true });
  });

  it("결과와 궁합이 함께 남고 초대한 쪽이 궁합의 첫째다", async () => {
    const { s } = make();
    const inviter = await s.saveReading({ date: "1994-03-15", time: "07:20" }, "지민");

    const { reading, match } = await s.saveReadingAndMatch(inviter.id, { date: "1991-08-23" }, "현우");

    expect(reading).toMatchObject({ nickname: "현우", input: { date: "1991-08-23" } });
    expect(await s.getReading(reading.id)).toEqual(reading);
    expect(match).toMatchObject({ a: inviter.id, b: reading.id });
    expect(await s.getMatch(match.id)).toEqual(match);
  });

  it("그사이 초대한 쪽이 결과를 지웠으면 던지고 초대받은 사람의 결과도 남기지 않는다", async () => {
    const { s, readingIds } = make();
    const inviter = await s.saveReading({ date: "1994-03-15" });
    await s.deleteReading(inviter.id);
    const before = await readingIds();

    await expect(s.saveReadingAndMatch(inviter.id, { date: "1991-08-23" })).rejects.toThrow();

    expect(await readingIds()).toEqual(before);
  });
});

/** 초대한 사람의 화면이 읽는 목록이다. 두 구현이 같은 차례로 내야 1등이 여럿일 때 이름 차례도 같다. */
describe.each([
  ["파일 저장소", () => fileStore()],
  ["D1 저장소", () => d1Store(sqliteD1())],
] as const)("한 결과에 모인 궁합: %s", (_name, make) => {
  afterEach(async () => {
    vi.useRealTimers();
    await rm(path.join(DATA, "store.json"), { force: true });
  });

  it("초대한 쪽과 초대받은 쪽을 모두 최근 것부터 두 결과와 함께 내고 남의 궁합은 내지 않는다", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const s = make();
    vi.setSystemTime(new Date("2026-12-01T00:00:00.000Z"));
    const me = await s.saveReading({ date: "1994-03-15", time: "07:20" }, "지민");
    const b = await s.saveReading({ date: "1991-08-23" }, "현우");
    const c = await s.saveReading({ date: "1988-01-02" });
    const invited = await s.saveMatch(me.id, b.id);
    vi.setSystemTime(new Date("2026-12-02T00:00:00.000Z"));
    const joined = await s.saveMatch(c.id, me.id);
    await s.saveMatch(b.id, c.id);

    expect(await s.listMatchesOf(me.id, 200)).toEqual([
      { id: joined.id, createdAt: "2026-12-02T00:00:00.000Z", a: await s.getReading(c.id), b: await s.getReading(me.id) },
      { id: invited.id, createdAt: "2026-12-01T00:00:00.000Z", a: await s.getReading(me.id), b: await s.getReading(b.id) },
    ]);
    expect(await s.listMatchesOf("없는아이디", 200)).toEqual([]);
  });

  it("상대가 결과를 지우면 목록에서 빠진다", async () => {
    const s = make();
    const me = await s.saveReading({ date: "1994-03-15" });
    const gone = await s.saveReading({ date: "1991-08-23" });
    const stays = await s.saveReading({ date: "1988-01-02" });
    await s.saveMatch(me.id, gone.id);
    const kept = await s.saveMatch(me.id, stays.id);

    await s.deleteReading(gone.id);

    expect((await s.listMatchesOf(me.id, 200)).map((m) => m.id)).toEqual([kept.id]);
  });

  it("201건이면 최근 200건만 내고 같은 시각에 본 것은 아이디가 큰 것부터다", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const s = make();
    vi.setSystemTime(new Date("2026-12-01T00:00:00.000Z"));
    const me = await s.saveReading({ date: "1994-03-15" });
    const other = await s.saveReading({ date: "1991-08-23" });
    const oldest = await s.saveMatch(me.id, other.id);
    vi.setSystemTime(new Date("2026-12-02T00:00:00.000Z"));
    const same: string[] = [];
    for (let i = 0; i < 200; i += 1) same.push((await s.saveMatch(me.id, other.id)).id);

    const listed = (await s.listMatchesOf(me.id, 200)).map((m) => m.id);

    expect(listed).toEqual(same.sort((a, b) => (a < b ? 1 : -1)));
    expect(listed).not.toContain(oldest.id);
  });

  it("두 결과의 궁합은 어느 쪽이 초대했든 가장 최근 것 하나를 찾고 다른 사람과의 궁합은 찾지 않는다", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const s = make();
    vi.setSystemTime(new Date("2026-12-01T00:00:00.000Z"));
    const [a, b, c] = [
      await s.saveReading({ date: "1994-03-15" }),
      await s.saveReading({ date: "1991-08-23" }),
      await s.saveReading({ date: "1988-01-02" }),
    ];
    const first = await s.saveMatch(a.id, b.id);
    expect(await s.findMatchBetween(a.id, b.id)).toEqual(first);
    expect(await s.findMatchBetween(b.id, a.id)).toEqual(first);
    expect(await s.findMatchBetween(a.id, c.id)).toBeNull();

    vi.setSystemTime(new Date("2026-12-02T00:00:00.000Z"));
    const same = [await s.saveMatch(b.id, a.id), await s.saveMatch(a.id, b.id)].sort((x, y) => (x.id < y.id ? 1 : -1));
    await s.saveMatch(a.id, c.id);
    expect(await s.findMatchBetween(a.id, b.id)).toEqual(same[0]);

    for (const match of same) await s.deleteMatch(match.id);
    expect(await s.findMatchBetween(a.id, b.id)).toEqual(first);
  });

  it("궁합 하나만 지우면 두 결과와 다른 궁합은 남는다", async () => {
    const s = make();
    const me = await s.saveReading({ date: "1994-03-15" });
    const b = await s.saveReading({ date: "1991-08-23" });
    const c = await s.saveReading({ date: "1988-01-02" });
    const gone = await s.saveMatch(me.id, b.id);
    const kept = await s.saveMatch(me.id, c.id);

    await s.deleteMatch(gone.id);
    await s.deleteMatch("없는아이디");

    expect(await s.getMatch(gone.id)).toBeNull();
    expect((await s.listMatchesOf(me.id, 200)).map((m) => m.id)).toEqual([kept.id]);
    expect(await s.getReading(me.id)).not.toBeNull();
    expect(await s.getReading(b.id)).not.toBeNull();
  });
});
