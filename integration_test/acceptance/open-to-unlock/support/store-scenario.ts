/**
 * 저장소 조건부 갱신 시나리오를 저장소 하나에 돌려 관측을 순수 데이터로 모으는 실행기다.
 *
 * 단계는 다섯이고 구매 행은 store-rows.ts 의 p1~p4 와 a~h 다.
 *   1  p1 에 열기를 동시에 두 번 부르고 p1 을 두 번 읽는다.
 *   2  p2 의 환불을 선점한 뒤 열기를 부르고 선점을 한 번 더 부른다.
 *   3  p3 를 연 뒤 환불을 선점한다.
 *   4  배포 때 채우기를 두 번 부르고 모든 행을 읽는다.
 *   5  선점한 p2 의 환불을 마무리한다. p4 는 선점했다가 풀고 다시 연다.
 * 던진 호출은 `thrown` 에 단계 이름과 사유를 남기고 값은 null 로 돌아온다. 스텁처럼 기록이 없는 저장소를 만나도
 * 이 실행기는 던지지 않고 null 이 든 데이터를 돌려준다. 비교는 시험이 한다.
 *
 * `countWrites` 를 주면 열기·환불 선점·채우기 호출 앞뒤로 쓰기 문장 수를 재서 `writeChecks` 에 남긴다.
 * 호출 하나가 쓰기 문장 하나만 쳐야 하므로 `writes` 는 `calls` 와 같아야 한다.
 * 날짜는 모두 ISO 문자열로 바꿔 담아 두 구현의 데이터를 `toEqual` 로 견줄 수 있다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { MarkOpenedResult, PurchaseRecord, PurchaseStore } from "@/server/purchases/purchase-store";

import { describeError, settle } from "./assert-helpers";
import { D, ROW_KEYS, STORE_ROWS, T, type RowKey } from "./store-rows";
import { plus } from "./times";

export interface RecordView {
  id: string;
  product: string;
  subjectId: string;
  amount: number;
  paymentKey: string;
  paymentConfirmedAt: string | null;
  openedAt: string | null;
  refundedAt: string | null;
  refundInquiryAt: string | null;
  refundClaimedAt: string | null;
}

export interface MarkView {
  result: string;
  reason: string | null;
  openedAt: string | null;
}

export interface StoreScenario {
  thrown: string[];
  writeChecks: Array<{ call: string; calls: number; writes: number }>;
  concurrentOpen: { results: string[]; openedAts: Array<string | null>; reads: Array<string | null> };
  refundThenOpen: { firstClaim: string | null; open: MarkView | null; secondClaim: string | null; record: RecordView | null };
  openThenClaim: { open: MarkView | null; claim: string | null; record: RecordView | null };
  backfill: { first: { updated: number } | null; second: { updated: number } | null; rows: Record<RowKey, RecordView | null> };
  completeAndRelease: {
    completed: RecordView | null;
    claim: string | null;
    released: RecordView | null;
    reopen: MarkView | null;
    reopened: RecordView | null;
  };
}

export const iso = (date: Date | null): string | null => {
  if (date === null) return null;
  return Number.isNaN(date.getTime()) ? "Invalid Date" : date.toISOString();
};

export function viewOf(record: PurchaseRecord | null): RecordView | null {
  if (record === null) return null;
  return {
    id: record.id,
    product: record.product,
    subjectId: record.subjectId,
    amount: record.amount,
    paymentKey: record.paymentKey,
    paymentConfirmedAt: iso(record.paymentConfirmedAt),
    openedAt: iso(record.openedAt),
    refundedAt: iso(record.refundedAt),
    refundInquiryAt: iso(record.refundInquiryAt),
    refundClaimedAt: iso(record.refundClaimedAt),
  };
}

/** 시드 그대로의 기록 모양이다. 달라져야 할 칸만 `patch` 로 준다. */
export function seedView(key: RowKey, patch: Partial<RecordView> = {}): RecordView {
  return { ...(viewOf(STORE_ROWS[key]) as RecordView), ...patch };
}

function markViewOf(result: MarkOpenedResult | null): MarkView | null {
  if (result === null) return null;
  if (result.result === "not_openable") return { result: result.result, reason: result.reason, openedAt: null };
  return { result: result.result, reason: null, openedAt: iso(result.openedAt) };
}

export async function runStoreScenario(store: PurchaseStore, countWrites?: () => number): Promise<StoreScenario> {
  const thrown: string[] = [];
  const writeChecks: StoreScenario["writeChecks"] = [];
  const idOf = (key: RowKey) => STORE_ROWS[key].id;

  const attempt = async <V>(name: string, fn: () => Promise<V>): Promise<V | null> => {
    const result = await settle(fn);
    if (result.ok) return result.value;
    thrown.push(`${name}: ${describeError(result.error)}`);
    return null;
  };

  const counted = async <V>(name: string, calls: number, fn: () => Promise<V>): Promise<V | null> => {
    const before = countWrites?.() ?? 0;
    const value = await attempt(name, fn);
    if (countWrites !== undefined) writeChecks.push({ call: name, calls, writes: countWrites() - before });
    return value;
  };

  const read = async (key: RowKey): Promise<RecordView | null> => viewOf(await attempt(`findById ${key}`, () => store.findById(idOf(key))));

  const pair = await counted("markOpened p1 동시 두 번", 2, () =>
    Promise.all([store.markOpened(idOf("p1"), T), store.markOpened(idOf("p1"), plus(T, { ms: 1 }))]),
  );
  const pairResults: MarkOpenedResult[] = pair ?? [];
  const marks = pairResults.map((mark) => markViewOf(mark) as MarkView);
  const concurrentOpen = {
    results: marks.map((mark) => mark.result),
    openedAts: marks.map((mark) => mark.openedAt),
    reads: [(await read("p1"))?.openedAt ?? null, (await read("p1"))?.openedAt ?? null],
  };

  const firstClaim = await counted("claimRefund p2 첫 호출", 1, () => store.claimRefund(idOf("p2"), T));
  const open2 = await counted("markOpened p2", 1, () => store.markOpened(idOf("p2"), plus(T, { minutes: 1 })));
  const secondClaim = await counted("claimRefund p2 둘째 호출", 1, () => store.claimRefund(idOf("p2"), plus(T, { minutes: 2 })));
  const refundThenOpen = { firstClaim, open: markViewOf(open2), secondClaim, record: await read("p2") };

  const open3 = await counted("markOpened p3", 1, () => store.markOpened(idOf("p3"), T));
  const claim3 = await counted("claimRefund p3", 1, () => store.claimRefund(idOf("p3"), plus(T, { minutes: 1 })));
  const openThenClaim = { open: markViewOf(open3), claim: claim3, record: await read("p3") };

  const first = await counted("backfillOpenedAt 첫 호출", 1, () => store.backfillOpenedAt(D));
  const second = await counted("backfillOpenedAt 둘째 호출", 1, () => store.backfillOpenedAt(D));
  const rows = {} as Record<RowKey, RecordView | null>;
  for (const key of ROW_KEYS) rows[key] = await read(key);

  await attempt("completeRefund p2", () => store.completeRefund(idOf("p2"), plus(T, { minutes: 3 }), plus(T, { hours: -1 })));
  const completed = await read("p2");
  const claim4 = await counted("claimRefund p4", 1, () => store.claimRefund(idOf("p4"), plus(T, { minutes: 3 })));
  await attempt("releaseRefundClaim p4", () => store.releaseRefundClaim(idOf("p4")));
  const released = await read("p4");
  const reopen = await counted("markOpened p4", 1, () => store.markOpened(idOf("p4"), plus(T, { minutes: 4 })));
  const reopened = await read("p4");

  return {
    thrown,
    writeChecks,
    concurrentOpen,
    refundThenOpen,
    openThenClaim,
    backfill: { first, second, rows },
    completeAndRelease: { completed, claim: claim4, released, reopen: markViewOf(reopen), reopened },
  };
}
