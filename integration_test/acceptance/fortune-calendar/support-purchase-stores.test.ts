// @vitest-environment node
/**
 * 세 구현 구매 저장소 도우미와 승인 호출 대체 값이 계획대로 서는지 확인한다.
 * 파일 구현의 기간 행 seed 는 구현(TASK-3)이 채워진 뒤에야 실제 저장소로 볼 수 있어, 여기서는 저장하는 대역과
 * 저장하지 않는 대역 저장소로 도우미의 순서와 거절만 본다.
 */

import { existsSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";

import { describe, expect, it } from "vitest";

import type { PurchaseRecord, PurchaseStore } from "@/server/purchases/purchase-store";

import { readPurchaseRow } from "../open-to-unlock/support/sqlite";

import { countingApprovalModule, countingCanceller } from "./support/approval";
import { purchaseSeed } from "./support/purchases";
import { TEMP_DIR_PREFIX, createPurchaseWorlds, eachStore, seedPeriodRowsThroughStore } from "./support/purchase-stores";
import type { PurchaseWorld } from "./support/purchase-stores";

const tempDirCount = () => readdirSync(tmpdir()).filter((name) => name.startsWith(TEMP_DIR_PREFIX)).length;

const normalized = (record: PurchaseRecord | null) =>
  record === null
    ? null
    : {
        id: record.id,
        product: record.product,
        subjectId: record.subjectId,
        amount: record.amount,
        paymentKey: record.paymentKey,
        paymentConfirmedAt: record.paymentConfirmedAt?.toISOString() ?? null,
        openedAt: record.openedAt?.toISOString() ?? null,
        refundedAt: record.refundedAt?.toISOString() ?? null,
      };

describe("env: 세 구현 구매 저장소", () => {
  const premiumSeed = [
    purchaseSeed("luck-deep", "preOpen"),
    purchaseSeed("luck-deep", "opened", { subjectId: "r-y" }),
    purchaseSeed("match-deep", "refunded"),
    purchaseSeed("match-deep", "pending", { subjectId: "m-fc-y" }),
  ];

  it("env: 같은 두 상품 seed 로 메모리·D1·파일 저장소를 세우면 세 구현이 같은 칸 값을 읽어 준다", async () => {
    const readings: Record<string, unknown[]> = {};

    await eachStore(premiumSeed, async (world) => {
      readings[world.kind] = await Promise.all(premiumSeed.map(async (row) => normalized(await world.store.findBySubject(row.product as "luck-deep", row.subjectId))));
    });

    expect(Object.keys(readings)).toEqual(["memory", "d1", "file"]);
    expect(readings.d1).toEqual(readings.memory);
    expect(readings.file).toEqual(readings.memory);
    expect(readings.memory?.[1]).toMatchObject({ openedAt: "2026-10-01T02:00:00.000Z" });
    expect(readings.memory?.[3]).toMatchObject({ paymentConfirmedAt: null, paymentKey: "" });
  });

  // 메모리 구현은 같은 기간 둘을 그냥 받아 들인다. 메모리만 골라도 던지는지 보면 도우미의 거절인지 가려진다.
  it("env: 같은 기간 환불 안 된 행 둘인 seed 는 두 행의 id 를 밝히고 메모리 저장소만 골라도 던진다", async () => {
    const before = tempDirCount();
    const first = purchaseSeed("week-deep", "preOpen");
    const second = purchaseSeed("week-deep", "pending");

    await expect(createPurchaseWorlds([first, second], { kinds: ["memory"] })).rejects.toThrow(`${first.id}, ${second.id}`);

    expect(tempDirCount()).toBe(before);
    const worlds = await createPurchaseWorlds([purchaseSeed("luck-deep", "preOpen")]);
    expect(worlds).toHaveLength(3);
    worlds.forEach((world) => world.dispose());
  });

  it("env: 시험이 던지면 던진 구현 이름이 메시지 앞에 붙고 파일 구현의 임시 디렉터리가 지워진다", async () => {
    let fileDir = "";
    let existedDuring = false;

    const run = eachStore([purchaseSeed("luck-deep", "preOpen")], async (world: PurchaseWorld) => {
      if (world.kind !== "file") return;
      fileDir = world.dir ?? "";
      existedDuring = existsSync(fileDir);
      throw new Error("일부러 던짐");
    });

    await expect(run).rejects.toThrow("[file] 일부러 던짐");
    expect(existedDuring).toBe(true);
    expect(existsSync(fileDir)).toBe(false);
  });

  it("env: D1 구현은 결제 확인 전 행의 payment_id 를 null 로 넣어 결제 확인 전 행 둘이 함께 선다", async () => {
    const seed = [
      purchaseSeed("week-deep", "pending"),
      purchaseSeed("week-deep", "pending", { subjectId: "m-fc-y" }),
      purchaseSeed("group-deep", "opened"),
    ];

    await eachStore(
      seed,
      async (world) => {
        const [pendingId, otherPendingId, groupId] = seed.map((row) => world.idOf(row.id));
        if (world.d1 !== undefined) {
          const pendingRow = await readPurchaseRow(world.d1.raw, pendingId ?? "");
          const otherRow = await readPurchaseRow(world.d1.raw, otherPendingId ?? "");
          const groupRow = await readPurchaseRow(world.d1.raw, groupId ?? "");
          expect(pendingRow).toMatchObject({ payment_id: null, settled: 0, period_key: "2026-10-12", viewer_result_id: null });
          expect(otherRow).toMatchObject({ payment_id: null, target_id: "m-fc-y" });
          expect(groupRow).toMatchObject({ settled: 1, period_key: "2027", viewer_result_id: "r-b" });
        } else {
          expect(await world.store.findById(pendingId ?? "")).toMatchObject({ periodKey: "2026-10-12", viewerResultId: null, paymentKey: "" });
        }
      },
      { kinds: ["memory", "d1"] },
    );
  });
});

// 기간 행을 저장하는 대역 저장소다. 부른 메서드를 순서대로 남긴다.
// findPeriodPurchase 는 실제 저장소처럼 결제 확인 전 행에 null 을 내고 부를 때마다 reads 에 id 를 남긴다.
function fakePeriodStore(
  saves: boolean,
  createStatus: "created" | "already_bought" = "created",
): { store: PurchaseStore; log: string[]; periodReads: string[] } {
  const log: string[] = [];
  const periodReads: string[] = [];
  const created = new Map<string, PurchaseRecord>();
  const settledIds = new Set<string>();
  let counter = 0;
  const keyOf = (product: string, subjectId: string, periodKey: string) => [product, subjectId, periodKey].join("|");
  const store = {
    createPendingPeriodPurchase: async (input: { product: "week-deep"; subjectId: string; periodKey: string; amount: number }) => {
      counter += 1;
      const purchase = { ...purchaseSeed(input.product, "pending"), id: `fake-${counter}`, subjectId: input.subjectId, periodKey: input.periodKey };
      log.push(`create fake-${counter}`);
      if (saves) created.set(keyOf(input.product, input.subjectId, input.periodKey), purchase);
      return { status: createStatus, purchase };
    },
    findById: async (purchaseId: string) => [...created.values()].find((row) => row.id === purchaseId) ?? null,
    findPeriodPurchase: async (query: { product: string; subjectId: string; periodKey: string }) => {
      const row = created.get(keyOf(query.product, query.subjectId, query.periodKey)) ?? null;
      if (row !== null) periodReads.push(row.id);
      return row !== null && settledIds.has(row.id) ? row : null;
    },
    settlePeriodPurchase: async (input: { purchaseId: string }) => {
      log.push(`settle ${input.purchaseId}`);
      settledIds.add(input.purchaseId);
      return { settled: true };
    },
    markOpened: async (purchaseId: string, openedAt: Date) => {
      log.push(`open ${purchaseId}`);
      return { result: "opened" as const, openedAt };
    },
    claimRefund: async (purchaseId: string) => {
      log.push(`claim ${purchaseId}`);
      return "claimed" as const;
    },
    completeRefund: async (purchaseId: string) => {
      log.push(`complete ${purchaseId}`);
    },
  } as unknown as PurchaseStore;
  return { store, log, periodReads };
}

describe("env: 기간 행을 공개 메서드로 seed 하는 도우미", () => {
  it("env: 환불됨 행을 먼저 만들고 결제 확인·열람·환불 순서로 부르며 seed id 를 만들어진 id 에 대응시킨다", async () => {
    const live = purchaseSeed("week-deep", "opened");
    const refunded = purchaseSeed("week-deep", "refunded");
    const { store, log } = fakePeriodStore(true);

    const ids = await seedPeriodRowsThroughStore(store, [live, refunded]);

    expect(log).toEqual([
      "create fake-1",
      "settle fake-1",
      "claim fake-1",
      "complete fake-1",
      "create fake-2",
      "settle fake-2",
      "open fake-2",
    ]);
    expect(ids.get(refunded.id)).toBe("fake-1");
    expect(ids.get(live.id)).toBe("fake-2");
  });

  it("env: 결제 확인 전 행은 만들기만 하고 결제 확인과 열람과 환불 메서드는 부르지 않는다", async () => {
    const { store, log } = fakePeriodStore(true);

    await seedPeriodRowsThroughStore(store, [purchaseSeed("year-deep", "pending")]);

    expect(log).toEqual(["create fake-1"]);
  });

  it("env: 저장소가 기간 행을 저장하지 않으면 어느 행인지와 사유를 밝히고 던진다", async () => {
    const row = purchaseSeed("week-deep", "preOpen");
    const { store } = fakePeriodStore(false);

    const seeding = seedPeriodRowsThroughStore(store, [row]);

    await expect(seeding).rejects.toThrow(`저장소가 기간 행을 저장하지 않았다: week-deep m-fc-x 2026-10-12 - (${row.id})`);
  });

  it("env: 결제 확인 전 기간 행을 seed 하면 던지지 않고 그 행에 findPeriodPurchase 를 부르지 않는다", async () => {
    const row = purchaseSeed("week-deep", "pending");
    const { store, periodReads } = fakePeriodStore(true);

    const ids = await seedPeriodRowsThroughStore(store, [row]);

    expect(ids.get(row.id)).toBe("fake-1");
    expect(periodReads).toEqual([]);
  });

  it("env: 열기 전·연·환불됨 기간 행은 결제 확인 뒤에만 findPeriodPurchase 로 읽고 던지지 않는다", async () => {
    const rows = [purchaseSeed("week-deep", "preOpen"), purchaseSeed("year-deep", "opened"), purchaseSeed("group-deep", "refunded")];
    const { store, periodReads } = fakePeriodStore(true);

    const ids = await seedPeriodRowsThroughStore(store, rows);

    expect([...ids.keys()].sort()).toEqual(rows.map((row) => row.id).sort());
    expect(periodReads).toHaveLength(3);
  });

  it("env: 저장소가 새 행을 만들지 않으면 행과 만들기 결과를 밝히고 던진다", async () => {
    const row = purchaseSeed("week-deep", "pending");
    const { store } = fakePeriodStore(true, "already_bought");

    const seeding = seedPeriodRowsThroughStore(store, [row]);

    await expect(seeding).rejects.toThrow(new RegExp(`week-deep m-fc-x 2026-10-12 - \\(${row.id}\\).*만들기 결과 already_bought`));
  });
});

describe("env: 승인 호출 대체 값", () => {
  it("env: fetchPayment 를 부를 때마다 결제 아이디가 차례로 쌓이고 setResult 로 바꾼 결과가 그다음 호출부터 나온다", async () => {
    const approval = countingApprovalModule({ ok: false, retryable: true });

    const first = await approval.overrides.fetchPayment("order-1");
    approval.setResult({ ok: true, payment: { id: "order-1" } });
    const second = await approval.overrides.fetchPayment("order-1");

    expect(first).toEqual({ ok: false, retryable: true });
    expect(second).toEqual({ ok: true, payment: { id: "order-1" } });
    expect(approval.calls).toEqual(["order-1", "order-1"]);
  });

  it("env: 부르지 않은 승인 대체 값의 호출 수는 0이고 취소 대역은 부른 입력을 남긴다", async () => {
    const approval = countingApprovalModule({ ok: false, retryable: false });
    const { canceller, calls } = countingCanceller();

    await canceller.cancel({ paymentId: "pay-1", amount: 1000, reason: "문의 환불" } as Parameters<typeof canceller.cancel>[0]);

    expect(approval.calls).toHaveLength(0);
    expect(calls).toHaveLength(1);
  });
});
