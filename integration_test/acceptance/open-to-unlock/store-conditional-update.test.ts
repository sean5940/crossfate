// @vitest-environment node
/**
 * 구매 저장소의 조건부 갱신이 열람·환불 선점·배포 때 채우기 조건대로 행을 바꾸는지 본다.
 * 같은 동작과 관측을 D1 구현과 로컬 파일 구현에 차례로 돌리고 두 구현의 결과가 같은지도 견준다.
 * 행과 동작은 support/store-rows.ts 와 support/store-scenario.ts 에 있다.
 * 파일 저장소 시드의 파일 이름과 새 시각 칸 이름은 가정이다. 구현 task 가 다르게 정하면 시드 함수만 고친다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { createD1PurchaseStore } from "@/server/purchases/d1-purchase-store";

import { describeError, found, settle, type Settled } from "./support/assert-helpers";
import { createRecordingD1, readPurchaseRow } from "./support/sqlite";
import {
  D,
  D_PRIME,
  OFFSET_ROW_ID,
  OTHER_PRODUCT_ID,
  OTHER_PRODUCT_ROW_ID,
  ROW_KEYS,
  STORE_ROWS,
  T,
  seedD1Rows,
  seedFileRows,
  seedOffsetRow,
} from "./support/store-rows";
import { iso, runStoreScenario, seedView, type StoreScenario } from "./support/store-scenario";
import { createTempFileStore } from "./support/temp-store";
import { plus } from "./support/times";

// 저장소 구현이 server-only 를 불러와도 이 파일이 깨지지 않게 env.test.ts 와 같은 형으로 대체한다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));

process.env.TZ = "UTC";

const disposers: Array<() => void> = [];

afterEach(() => {
  for (const dispose of disposers.splice(0)) dispose();
});

const D_ISO = D.toISOString();
const T_ISO = T.toISOString();
const TIME_COLUMNS = ["opened_at", "refund_claimed_at", "refunded_at", "refund_inquiry_at"];

function seedMessage(seeded: Settled<unknown>): string {
  return seeded.ok ? "시드 성공" : `시드가 던졌다: ${describeError(seeded.error)}`;
}

function isUtcIso(value: unknown): boolean {
  if (typeof value !== "string" || Number.isNaN(new Date(value).getTime())) return false;
  return new Date(value).toISOString() === value;
}

/** 두 구현이 같이 지켜야 하는 관측이다. 다섯 단계의 반환값과 행 상태를 차례로 본다. */
function expectConditionalUpdates(scenario: StoreScenario): void {
  expect(scenario.thrown, "저장소가 던진 호출").toEqual([]);

  // 같은 구매를 동시에 열면 하나만 열고 나머지는 이미 열린 것으로 답하며 열람 시각은 하나다.
  const { concurrentOpen } = scenario;
  expect([...concurrentOpen.results].sort()).toEqual(["already_opened", "opened"]);
  const winner = concurrentOpen.openedAts[0] ?? null;
  expect(winner, "이긴 열람 시각").not.toBeNull();
  expect(concurrentOpen.openedAts).toEqual([winner, winner]);
  expect(concurrentOpen.reads).toEqual([winner, winner]);

  // 환불을 선점한 구매는 열 수 없고 선점을 한 번 더 부르면 처리 중이라고 답한다.
  const { refundThenOpen } = scenario;
  expect(refundThenOpen.firstClaim).toBe("claimed");
  expect(refundThenOpen.open).toEqual({ result: "not_openable", reason: "refund_in_progress", openedAt: null });
  expect(refundThenOpen.secondClaim).toBe("claim_in_progress");
  expect(found(refundThenOpen.record, "p2 기록").openedAt).toBeNull();

  // 연 구매의 환불 선점은 열람함으로 답하고 선점 표시를 남기지 않는다.
  const { openThenClaim } = scenario;
  expect(openThenClaim.open?.result).toBe("opened");
  expect(openThenClaim.claim).toBe("opened");
  expect(found(openThenClaim.record, "p3 기록").refundClaimedAt).toBeNull();

  // 채우기는 배포보다 앞서 결제가 확인된 열지 않은 두 행만 바꾸고 두 번째 호출은 아무것도 바꾸지 않는다.
  const { backfill } = scenario;
  expect(backfill.first).toEqual({ updated: 2 });
  expect(backfill.second).toEqual({ updated: 0 });
  expect(backfill.rows).toEqual({
    a: seedView("a", { openedAt: D_ISO }),
    b: seedView("b", { openedAt: D_ISO }),
    c: seedView("c"),
    d: seedView("d"),
    e: seedView("e"),
    h: seedView("h"),
    p1: seedView("p1", { openedAt: winner }),
    p2: seedView("p2", { refundClaimedAt: T_ISO }),
    p3: seedView("p3", { openedAt: T_ISO }),
    p4: seedView("p4"),
  });

  // 환불을 마무리해도 선점 시각이 남고 열람 시각은 비어 있다. 선점을 푼 구매는 다시 열 수 있다.
  const finish = scenario.completeAndRelease;
  const refundedAt = iso(plus(T, { minutes: 3 }));
  const reopenedAt = iso(plus(T, { minutes: 4 }));
  expect(finish.completed).toEqual(
    seedView("p2", { refundedAt, refundInquiryAt: iso(plus(T, { hours: -1 })), refundClaimedAt: T_ISO }),
  );
  expect(finish.claim).toBe("claimed");
  expect(finish.released).toEqual(seedView("p4"));
  expect(finish.reopen).toEqual({ result: "opened", reason: null, openedAt: reopenedAt });
  expect(finish.reopened).toEqual(seedView("p4", { openedAt: reopenedAt }));
}

describe("구매 저장소의 조건부 갱신", () => {
  it("TC-open-to-unlock-042 (가) SQL 저장소(D1 구현)의 조건부 갱신이 열람·환불 처리 중·채우기 조건대로 행을 바꾼다", async () => {
    const { raw, db, writes } = createRecordingD1();
    const seeded = await settle(() => seedD1Rows(raw));
    expect(seeded.ok, seedMessage(seeded)).toBe(true);

    const scenario = await runStoreScenario(createD1PurchaseStore(db), () => writes.length);

    expectConditionalUpdates(scenario);
    // 열기·환불 선점·채우기는 호출마다 쓰기 문장을 한 번만 친다.
    expect(scenario.writeChecks.filter((check) => check.writes !== check.calls)).toEqual([]);

    // 새로 쓴 시각 문자열은 모두 toISOString 이 내는 UTC Z 꼴이다.
    const notUtcIso: string[] = [];
    let checked = 0;
    for (const id of [...ROW_KEYS.map((key) => STORE_ROWS[key].id), OTHER_PRODUCT_ROW_ID]) {
      const row = found(await readPurchaseRow(raw, id), `행 ${id}`);
      for (const column of TIME_COLUMNS) {
        const value = row[column];
        if (value === null || value === undefined) continue;
        checked += 1;
        if (!isUtcIso(value)) notUtcIso.push(`${id}.${column}=${String(value)}`);
      }
    }
    expect(notUtcIso).toEqual([]);
    expect(checked, "검사한 시각 칸 수").toBeGreaterThan(0);

    // 상품 칸이 luck-deep·match-deep 밖인 행(f)은 채우기에 걸리지 않고 그대로다.
    expect(await readPurchaseRow(raw, OTHER_PRODUCT_ROW_ID)).toMatchObject({
      product_id: OTHER_PRODUCT_ID,
      opened_at: null,
      refund_claimed_at: null,
      refunded_at: null,
      refund_inquiry_at: null,
    });

    // 오프셋 꼴 paid_at 은 문자열이 아니라 시각으로 견줘야 배포 시각보다 앞선 결제로 채워진다.
    const offset = createRecordingD1();
    const offsetSeeded = await settle(() => seedOffsetRow(offset.raw));
    expect(offsetSeeded.ok, seedMessage(offsetSeeded)).toBe(true);
    const filled = await settle(() => createD1PurchaseStore(offset.db).backfillOpenedAt(D_PRIME));
    expect(filled).toEqual({ ok: true, value: { updated: 1 } });
    expect(await readPurchaseRow(offset.raw, OFFSET_ROW_ID)).toMatchObject({ opened_at: D_PRIME.toISOString() });
  });

  it("TC-open-to-unlock-042 (나) 파일 저장소 구현의 조건부 갱신이 열람·환불 처리 중·채우기 조건대로 행을 바꾼다", async () => {
    const { dir, store, dispose } = createTempFileStore();
    disposers.push(dispose);
    const seeded = await settle(async () => seedFileRows(dir));
    expect(seeded.ok, seedMessage(seeded)).toBe(true);

    const scenario = await runStoreScenario(store);

    expectConditionalUpdates(scenario);
  });

  it("TC-open-to-unlock-042 (가)(나) 두 저장소 구현이 같은 동작에 같은 결과와 행 상태를 낸다", async () => {
    const { raw, db } = createRecordingD1();
    const seededD1 = await settle(() => seedD1Rows(raw));
    expect(seededD1.ok, seedMessage(seededD1)).toBe(true);
    const { dir, store, dispose } = createTempFileStore();
    disposers.push(dispose);
    const seededFile = await settle(async () => seedFileRows(dir));
    expect(seededFile.ok, seedMessage(seededFile)).toBe(true);

    const fromD1 = await runStoreScenario(createD1PurchaseStore(db));
    const fromFile = await runStoreScenario(store);

    // 대조군: 두 구현이 똑같이 아무것도 못 해서 같아지는 일을 막으려고 D1 쪽이 실제로 열었는지 먼저 본다.
    expect(fromD1.concurrentOpen.results).toContain("opened");
    expect(fromFile).toEqual(fromD1);
  });
});
