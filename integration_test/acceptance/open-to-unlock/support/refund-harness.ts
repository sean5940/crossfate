/**
 * 환불 시험이 구매를 시드한 메모리 저장소와 결제 취소 대역과 고정 시계로 `runRefund` 를 부르는 도우미다.
 *
 * `refundWorld` 는 구매 하나(또는 여럿)를 넣은 메모리 저장소와 `cancel` 호출을 세는 대역을 묶어 돌려준다.
 * `run(inquiryAt, now, purchaseId?)` 은 `runRefund` 를 부르고 던짐을 `Settled` 로 감싼다.
 * 구매 id 를 안 주면 처음 넣은 구매를 가리킨다. 없는 구매를 부르려면 id 를 직접 넘긴다.
 * `now` 는 시계가 돌려줄 값이다. 문의 접수 시각과 따로 정해야 하는 시험(문의가 실행보다 한참 앞선 경우)이 있어서 따로 받는다.
 *
 * `opts.cancelResult` 는 결제 취소가 돌려줄 결과를 바꾼다. 안 주면 성공이다.
 * `opts.beforeClaim` 은 `claimRefund` 가 불리기 직전에 먼저 도는 함수다.
 * 판정과 선점 사이에 다른 요청이 끼어드는 경우를 만들 때 쓴다. 인자의 저장소는 감싸지 않은 원래 저장소다.
 * 감싼 저장소는 `Proxy` 라서 저장소 구현이 `this` 를 써도 원래 메서드를 그대로 부른다.
 *
 * 나머지 도우미는 결과 값에서 거절 근거나 오류 코드를 꺼내는 것들이다. 해당하지 않는 결과에는 null 을 돌려준다.
 *
 * apps/web 의 타입은 `import type` 으로 가져온다. 런타임으로 쓰는 것은 메모리 저장소 팩터리와 `runRefund` 둘이다.
 */

import { expect } from "vitest";

import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { MemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";
import { RefundInputError } from "@/server/refund/decide-refund";
import type { PaymentCanceller } from "@/server/refund/payment-canceller";
import { runRefund } from "@/server/refund/run-refund";
import type { RefundRunResult } from "@/server/refund/run-refund";

import { describeError, settle } from "./assert-helpers";
import type { Settled } from "./assert-helpers";
import { countingCanceller } from "./stubs";

type CancelResult = Awaited<ReturnType<PaymentCanceller["cancel"]>>;

export interface RefundWorldOptions {
  cancelResult?: CancelResult;
  beforeClaim?: (store: MemoryPurchaseStore, purchaseId: string) => Promise<void>;
}

export interface RefundWorld {
  store: MemoryPurchaseStore;
  calls: ReturnType<typeof countingCanceller>["calls"];
  run: (inquiryAt: Date, now: Date, purchaseId?: string) => Promise<Settled<RefundRunResult>>;
}

function hookClaimRefund(
  store: MemoryPurchaseStore,
  beforeClaim: NonNullable<RefundWorldOptions["beforeClaim"]>,
): MemoryPurchaseStore {
  return new Proxy(store, {
    get(target, prop) {
      if (prop === "claimRefund") {
        return async (purchaseId: string, claimedAt: Date) => {
          await beforeClaim(target, purchaseId);
          return target.claimRefund(purchaseId, claimedAt);
        };
      }
      const value = Reflect.get(target, prop, target);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
}

export function refundWorld(purchases: PurchaseRecord | readonly PurchaseRecord[], opts: RefundWorldOptions = {}): RefundWorld {
  const seed: readonly PurchaseRecord[] = "id" in purchases ? [purchases] : purchases;
  const store = createMemoryPurchaseStore(seed);
  const { canceller, calls } = countingCanceller(opts.cancelResult);
  const target = opts.beforeClaim ? hookClaimRefund(store, opts.beforeClaim) : store;
  const defaultId = seed[0]?.id ?? "";

  const run: RefundWorld["run"] = (inquiryAt, now, purchaseId = defaultId) =>
    settle(() => runRefund({ purchaseId, inquiryAt }, { store: target, canceller, clock: { now: () => now } }));

  return { store, calls, run };
}

/** 던지지 않았다고 단언하고 값을 돌려준다. 던졌으면 던진 사유를 메시지에 담아 assertion 실패를 낸다. */
export function okValue<T>(settled: Settled<T>, what: string): T {
  const message = settled.ok ? what : `${what} 이 던졌다: ${describeError(settled.error)}`;
  expect(settled.ok, message).toBe(true);
  return (settled as { ok: true; value: T }).value;
}

/** 거절 결과의 근거다. 거절이 아니면 null 이다. */
export function decisionOf(result: RefundRunResult) {
  return result.outcome === "rejected" ? result.decision : null;
}

/** 오류 결과의 코드다. 오류가 아니면 null 이다. */
export function codeOf(result: RefundRunResult) {
  return result.outcome === "error" ? result.code : null;
}

/** 던진 것이 `RefundInputError` 일 때만 그 코드를 돌려준다. 던지지 않았거나 다른 오류면 null 이다. */
export function inputErrorCode(settled: Settled<unknown>): RefundInputError["code"] | null {
  return !settled.ok && settled.error instanceof RefundInputError ? settled.error.code : null;
}
