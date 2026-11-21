// @vitest-environment node
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import type { D1Database } from "@/lib/db/d1";
import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import { kstDateKey } from "@/server/fortune-calendar/kst-period";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import { adModeEnv, createTestSsvSigner, seedAdUnlockForTest, type TestSsvSigner } from "@/test-support/ad-unlock";

import { createD1AdUnlockStore } from "../d1-store";
import { createFileAdUnlockStore } from "../file-store";
import { handleAdRequest, handleSsvCallback, type AdUnlockDeps } from "../handlers";
import { monetizationConfig } from "../mode";
import type { SsvKeySource } from "../ssv";
import type { AdUnlockStore } from "../store";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const NOW = new Date("2026-12-01T03:00:00.000Z");
const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;
const SUBJECT_ID = "abcd1234";
const OLD_TOKEN = "e".repeat(32);

const after = (base: Date, ms: number): Date => new Date(base.getTime() + ms);

const tempDirs: string[] = [];

afterAll(() => {
  for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true });
});

afterEach(() => {
  vi.restoreAllMocks();
});

const implementations: [string, () => AdUnlockStore][] = [
  ["D1", () => createD1AdUnlockStore(sqliteD1())],
  [
    "파일",
    () => {
      const dir = mkdtempSync(join(tmpdir(), "ad-unlock-ssv-grant-"));
      tempDirs.push(dir);
      return createFileAdUnlockStore(dir);
    },
  ],
];

function depsAt(store: AdUnlockStore, at: Date, signer: TestSsvSigner, overrides: Partial<AdUnlockDeps> = {}): Partial<AdUnlockDeps> {
  return {
    store,
    purchases: createMemoryPurchaseStore([]),
    clock: { now: () => at },
    config: monetizationConfig(adModeEnv("ad")),
    access: { canView: async () => true },
    subjectExists: async () => true,
    keys: signer.keySource,
    ...overrides,
  };
}

/** `handleAdRequest` 로 요청 행을 만들고 요청 ID 를 돌려준다. */
async function issueRequest(store: AdUnlockStore, signer: TestSsvSigner, at: Date): Promise<string> {
  const request = new Request("https://crossfate.app/api/ad-unlock/requests", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ product: "luck-deep", subjectId: SUBJECT_ID, locale: "ko" }),
  });
  const result = await handleAdRequest(request, depsAt(store, at, signer));
  if (result.body.status !== "created") throw new Error(`요청 발급이 ${result.body.status} 다`);
  return result.body.requestId;
}

const ssvRequest = (query: string): Request => new Request(`https://crossfate.app/api/ad-unlock/ssv?${query}`);

const totalCount = async (store: AdUnlockStore): Promise<number> =>
  (await store.listRewardCounts()).reduce((sum, row) => sum + row.count, 0);

/** 확정 호출 수를 세는 저장소다. 나머지 메서드는 원래 저장소 그대로 돈다. */
function countingGrants(store: AdUnlockStore, overrides: Partial<AdUnlockStore> = {}): { store: AdUnlockStore; grantCalls: () => number } {
  let grantCalls = 0;
  const wrapped: AdUnlockStore = {
    ...store,
    grant: async (input) => {
      grantCalls += 1;
      return store.grant(input);
    },
    ...overrides,
  };
  return { store: wrapped, grantCalls: () => grantCalls };
}

describe.each(implementations)("SSV 콜백 처리 %s", (_name, create) => {
  /** 요청 하나를 맞는 서명으로 확정해 열기 행 하나·건수 1 인 상태로 만든다. */
  async function openOnce() {
    const store = create();
    const signer = await createTestSsvSigner();
    const requestId = await issueRequest(store, signer, NOW);
    const query = signer.signedQuery({ customData: requestId, transactionId: "tx-1" });
    const first = await handleSsvCallback(ssvRequest(query), depsAt(store, NOW, signer));
    expect(first).toEqual({ body: { status: "granted" }, status: 200 });
    return { store, signer, requestId, query };
  }

  it("틀린 서명이면 403 bad_signature 이고 확정을 부르지 않아 아무 행도 늘지 않는다", async () => {
    const base = create();
    const { store, grantCalls } = countingGrants(base);
    const signer = await createTestSsvSigner();
    const requestId = await issueRequest(store, signer, NOW);

    const result = await handleSsvCallback(
      ssvRequest(signer.badSignatureQuery({ customData: requestId, transactionId: "tx-1" })),
      depsAt(store, NOW, signer),
    );

    expect(result).toEqual({ body: { status: "error", code: "bad_signature" }, status: 403 });
    expect(grantCalls()).toBe(0);
    expect((await base.listRequestRows())[0]?.grantedAt).toBeNull();
    expect(await base.listUnlockRows()).toEqual([]);
    expect(await base.listRewardCounts()).toEqual([]);
  });

  it("맞는 서명이면 200 granted 이고 요청 행이 확정되며 열기 행 하나와 그날 건수 1 이 생긴다", async () => {
    const { store, requestId } = await openOnce();

    const [row] = await store.listRequestRows();
    expect(row).toMatchObject({ requestId, transactionId: "tx-1" });
    expect(row?.grantedAt?.toISOString()).toBe(NOW.toISOString());
    expect(await store.listUnlockRows()).toEqual([
      {
        token: row?.token,
        product: "luck-deep",
        subjectId: SUBJECT_ID,
        unlockedAt: NOW,
        expiresAt: new Date("2026-12-31T03:00:00.000Z"),
      },
    ]);
    expect(await store.listRewardCounts()).toEqual([{ kstDay: "2026-12-01", product: "luck-deep", locale: "ko", count: 1 }]);
  });

  it("같은 쿼리를 다시 보내면 200 ignored 이고 건수 합은 1 그대로다", async () => {
    const { store, signer, query } = await openOnce();

    const again = await handleSsvCallback(ssvRequest(query), depsAt(store, after(NOW, MINUTE_MS), signer));

    expect(again).toEqual({ body: { status: "ignored" }, status: 200 });
    expect(await totalCount(store)).toBe(1);
    expect(await store.listUnlockRows()).toHaveLength(1);
  });

  it("같은 transaction_id 를 다른 요청에 쓰면 200 ignored 이고 그 요청은 확정되지 않으며 건수 합은 1 그대로다", async () => {
    const { store, signer, requestId } = await openOnce();
    const otherId = await issueRequest(store, signer, NOW);

    const result = await handleSsvCallback(
      ssvRequest(signer.signedQuery({ customData: otherId, transactionId: "tx-1" })),
      depsAt(store, NOW, signer),
    );

    expect(result).toEqual({ body: { status: "ignored" }, status: 200 });
    const rows = await store.listRequestRows();
    expect(rows.find((row) => row.requestId === otherId)?.grantedAt).toBeNull();
    expect(rows.find((row) => row.requestId === requestId)?.grantedAt).not.toBeNull();
    expect(await totalCount(store)).toBe(1);
  });

  it("요청을 만든 지 61분 뒤에 온 콜백은 200 ignored 이고 건수 합은 1 그대로다", async () => {
    const { store, signer } = await openOnce();
    const lateId = await issueRequest(store, signer, NOW);

    const result = await handleSsvCallback(
      ssvRequest(signer.signedQuery({ customData: lateId, transactionId: "tx-late" })),
      depsAt(store, after(NOW, 61 * MINUTE_MS), signer),
    );

    expect(result).toEqual({ body: { status: "ignored" }, status: 200 });
    expect((await store.listRequestRows()).find((row) => row.requestId === lateId)?.grantedAt).toBeNull();
    expect(await totalCount(store)).toBe(1);
  });

  it("custom_data 가 요청 ID 꼴이 아니면 서명이 맞아도 200 ignored 이고 확정을 부르지 않는다", async () => {
    const { store: base, signer } = await openOnce();
    const { store, grantCalls } = countingGrants(base);

    const result = await handleSsvCallback(
      ssvRequest(signer.signedQuery({ customData: "not-a-request-id", transactionId: "tx-2" })),
      depsAt(store, NOW, signer),
    );

    expect(result).toEqual({ body: { status: "ignored" }, status: 200 });
    expect(grantCalls()).toBe(0);
    expect(await totalCount(base)).toBe(1);
  });

  it("처음 보는 요청 ID 는 200 ignored 이고 건수 합은 1 그대로다", async () => {
    const { store, signer } = await openOnce();

    const result = await handleSsvCallback(
      ssvRequest(signer.signedQuery({ customData: "0".repeat(32), transactionId: "tx-2" })),
      depsAt(store, NOW, signer),
    );

    expect(result).toEqual({ body: { status: "ignored" }, status: 200 });
    expect(await totalCount(store)).toBe(1);
  });

  it("transaction_id 가 비어 있으면 서명이 맞아도 200 ignored 이고 요청은 확정되지 않는다", async () => {
    const store = create();
    const signer = await createTestSsvSigner();
    const requestId = await issueRequest(store, signer, NOW);

    const result = await handleSsvCallback(
      ssvRequest(signer.signedQuery({ customData: requestId, transactionId: "" })),
      depsAt(store, NOW, signer),
    );

    expect(result).toEqual({ body: { status: "ignored" }, status: 200 });
    expect((await store.listRequestRows())[0]?.grantedAt).toBeNull();
    expect(await store.listRewardCounts()).toEqual([]);
  });

  it("서명 칸이 없는 쿼리는 400 invalid_input 이고 키 목록도 저장소도 부르지 않는다", async () => {
    const { store: base, signer } = await openOnce();
    const { store, grantCalls } = countingGrants(base);
    let keyCalls = 0;
    const keys: SsvKeySource = {
      keys: async () => {
        keyCalls += 1;
        return [];
      },
    };

    const noSignature = await handleSsvCallback(ssvRequest(`custom_data=${"0".repeat(32)}&transaction_id=tx-9`), depsAt(store, NOW, signer, { keys }));
    const noQuery = await handleSsvCallback(new Request("https://crossfate.app/api/ad-unlock/ssv"), depsAt(store, NOW, signer, { keys }));

    expect(noSignature).toEqual({ body: { status: "error", code: "invalid_input" }, status: 400 });
    expect(noQuery).toEqual({ body: { status: "error", code: "invalid_input" }, status: 400 });
    expect(keyCalls).toBe(0);
    expect(grantCalls()).toBe(0);
  });

  it("키 목록을 받지 못하면 서명을 가리지 못해 500 store_failed 이고 확정을 부르지 않는다", async () => {
    const base = create();
    const { store, grantCalls } = countingGrants(base);
    const signer = await createTestSsvSigner();
    const requestId = await issueRequest(store, signer, NOW);
    const keys: SsvKeySource = {
      keys: async () => {
        throw new Error("키 목록 서버 오류");
      },
    };

    const result = await handleSsvCallback(
      ssvRequest(signer.signedQuery({ customData: requestId, transactionId: "tx-1" })),
      depsAt(store, NOW, signer, { keys }),
    );

    expect(result).toEqual({ body: { status: "error", code: "store_failed" }, status: 500 });
    expect(grantCalls()).toBe(0);
  });

  it("확정이 던지면 500 store_failed 이고 요청 행은 확정되지 않는다", async () => {
    const base = create();
    const { store } = countingGrants(base, {
      grant: async () => {
        throw new Error("확정 실패");
      },
    });
    const signer = await createTestSsvSigner();
    const requestId = await issueRequest(store, signer, NOW);

    const result = await handleSsvCallback(
      ssvRequest(signer.signedQuery({ customData: requestId, transactionId: "tx-1" })),
      depsAt(store, NOW, signer),
    );

    expect(result).toEqual({ body: { status: "error", code: "store_failed" }, status: 500 });
    expect((await base.listRequestRows())[0]?.grantedAt).toBeNull();
    expect(await base.listRewardCounts()).toEqual([]);
  });

  /** 241일 전·240일 전에 연 기록을 심는다. 열기 행은 둘 다 만료됐고 건수 행은 각각 그날 하나씩이다. */
  async function seedOldOpens(store: AdUnlockStore): Promise<{ edgeDay: string }> {
    await seedAdUnlockForTest(
      { token: OLD_TOKEN, product: "luck-deep", subjectId: "old00241", unlockedAt: new Date(NOW.getTime() - 241 * DAY_MS) },
      store,
    );
    const edgeAt = new Date(NOW.getTime() - 240 * DAY_MS);
    await seedAdUnlockForTest({ token: OLD_TOKEN, product: "match-deep", subjectId: "old00240", unlockedAt: edgeAt }, store);
    return { edgeDay: kstDateKey(edgeAt) };
  }

  const countDays = async (store: AdUnlockStore): Promise<string[]> => (await store.listRewardCounts()).map((row) => row.kstDay).sort();

  it("확정하면 만료된 열기 행과 241일 된 건수 행을 지우고 240일 된 건수 행은 남긴다", async () => {
    const store = create();
    const signer = await createTestSsvSigner();
    const { edgeDay } = await seedOldOpens(store);
    expect(await store.listUnlockRows()).toHaveLength(2);
    expect(await countDays(store)).toHaveLength(2);
    const requestId = await issueRequest(store, signer, NOW);

    const result = await handleSsvCallback(
      ssvRequest(signer.signedQuery({ customData: requestId, transactionId: "tx-1" })),
      depsAt(store, NOW, signer),
    );

    expect(result).toEqual({ body: { status: "granted" }, status: 200 });
    expect((await store.listUnlockRows()).map((row) => row.subjectId)).toEqual([SUBJECT_ID]);
    expect(await countDays(store)).toEqual([edgeDay, "2026-12-01"]);
  });

  it("열기 행 지우기가 실패해도 건수 행 지우기는 돌고 200 granted 를 내며 로그를 한 줄 남긴다", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const base = create();
    const store: AdUnlockStore = {
      ...base,
      purgeUnlocksExpiredBefore: async () => {
        throw new Error("지우기 실패");
      },
    };
    const signer = await createTestSsvSigner();
    await seedOldOpens(base);
    const requestId = await issueRequest(store, signer, NOW);

    const result = await handleSsvCallback(
      ssvRequest(signer.signedQuery({ customData: requestId, transactionId: "tx-1" })),
      depsAt(store, NOW, signer),
    );

    expect(result).toEqual({ body: { status: "granted" }, status: 200 });
    expect(warn).toHaveBeenCalledTimes(1);
    expect((await base.listRewardCounts()).map((row) => row.kstDay)).not.toContain(kstDateKey(new Date(NOW.getTime() - 241 * DAY_MS)));
  });
});

describe("SSV 콜백 처리 D1 batch 실패", () => {
  it("batch 가 던지면 500 store_failed 이고 요청 행은 확정되지 않으며 건수 행도 없다", async () => {
    const db = sqliteD1();
    const failing: D1Database = {
      prepare: db.prepare,
      batch: async () => {
        throw new Error("batch 실패");
      },
    };
    const healthy = createD1AdUnlockStore(db);
    const signer = await createTestSsvSigner();
    const requestId = await issueRequest(healthy, signer, NOW);

    const result = await handleSsvCallback(
      ssvRequest(signer.signedQuery({ customData: requestId, transactionId: "tx-1" })),
      depsAt(createD1AdUnlockStore(failing), NOW, signer),
    );

    expect(result).toEqual({ body: { status: "error", code: "store_failed" }, status: 500 });
    expect((await healthy.listRequestRows())[0]?.grantedAt).toBeNull();
    expect(await healthy.listRewardCounts()).toEqual([]);
  });
});
