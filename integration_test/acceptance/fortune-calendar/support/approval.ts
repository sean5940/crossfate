/**
 * 결제 대행사 승인 호출을 세는 대체 값과 환불 취소 포트 대역이다.
 *
 * `confirmPortonePayment` 는 승인 조회에 `fetchPayment`(`@/lib/payment/portoneClient`)를 부른다. 이 함수를 모듈 대체해
 * 호출 수와 첫 인자(결제 아이디, 곧 주문 id)를 센다. 시험이 정한 결과를 돌려주고 결제 대행사에는 닿지 않는다.
 * `PAYMENT_MODE=dev` 로 도는 개발용 어댑터(`confirmPayment` 의 dev 경로)에서는 승인 호출 자체가 없어 이 대체가 아무것도 세지 않는다.
 * 그래서 승인 호출 수를 보는 TC 는 포트원 경로(`confirmPortonePayment`)를 타게 해서 센다.
 *
 * 시험 파일이 머리에 아래 줄을 복사한다. `vi.mock` 은 호이스팅 때문에 이 파일이 대신 걸 수 없다.
 * 원래 모듈의 다른 export 를 살리려고 `importOriginal` 로 펼친다. 대체 값은 factory 가 처음 돌 때 한 번 만들어
 * 그 시험 파일 안에서 계속 쓰인다. 호출 기록은 `approval.calls` 로 읽는다.
 *
 *   const approval = vi.hoisted(() => ({ current: null as null | ReturnType<typeof import("./support/approval").countingApprovalModule> }));
 *   vi.mock("@/lib/payment/portoneClient", async (importOriginal) => {
 *     const { countingApprovalModule } = await import("./support/approval");
 *     approval.current = countingApprovalModule({ ok: false, retryable: true });
 *     return { ...(await importOriginal<object>()), ...approval.current.overrides };
 *   });
 *
 * - `countingApprovalModule(result)`: `overrides`(`fetchPayment` 하나), `calls`(부른 결제 아이디 순서), `setResult(next)` 를 낸다.
 *   결과 꼴은 `{ ok: true, payment }` 또는 `{ ok: false, retryable }` 이다.
 * - `countingCanceller`: 환불 취소 포트 대역이다. open-to-unlock 의 것을 그대로 다시 내보낸다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다. 이 파일은 apps/web 을 런타임으로 불러오지 않는다.
 */

export { countingCanceller } from "../../open-to-unlock/support/stubs";

export type ApprovalResult = { ok: true; payment: unknown } | { ok: false; retryable: boolean };

export interface CountingApproval {
  overrides: { fetchPayment: (paymentId: string, ...rest: unknown[]) => Promise<ApprovalResult> };
  /** 부른 결제 아이디를 부른 차례대로 담는다. */
  calls: string[];
  setResult(next: ApprovalResult): void;
}

export function countingApprovalModule(result: ApprovalResult): CountingApproval {
  let current = result;
  const calls: string[] = [];
  return {
    overrides: {
      fetchPayment: async (paymentId) => {
        calls.push(paymentId);
        return current;
      },
    },
    calls,
    setResult: (next) => {
      current = next;
    },
  };
}
