/**
 * global-launch TC 가 함께 쓰는 시각·생년월일 픽스처와 호출을 세는 대역이다 (테스트 계획 1절 공통 규칙).
 *
 * - `C`: 기준 결제 확인 시각 `2026-11-02T10:00:00+09:00`. 환불 TC 는 AC 에 적힌 KST 시각을 따로 쓴다.
 * - `fixedClock(at)`: 늘 같은 순간을 내는 `Clock`. `now()` 는 부를 때마다 새 `Date` 를 돌려준다.
 * - `BIRTH_INVITER`·`BIRTH_PARTNER`: TC-global-launch-002·003·023 의 생년월일. 숫자뿐이고 출생지는 넣지 않는다.
 * - `pendingOpener()`: `open` 이 풀리지 않는 Promise 를 내고 받은 값을 `calls` 에 쌓는 결제창 대역(TC-global-launch-037).
 * - `scriptedOpener(results)`: 부를 때마다 `results` 를 차례로 내는 결제창 대역. 다 쓰면 던진다(시험이 몇 번 열리는지 잘못 셌다는 뜻이다).
 * - `createStartCalls()`: `checkoutFlowScreenElement` 의 `startCalls` 에 넘길 카운터.
 * - `countingCanceller`: 호출을 세는 `PaymentCanceller` 대역. open-to-unlock 지원 모듈 것을 그대로 다시 내보낸다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { PaymentWindowOpener, PaymentWindowResult } from "@/components/global-launch/payment-window";
import type { PortOneCheckoutParams } from "@/server/payment/checkout-params";
import type { Clock } from "@/server/time";

export { countingCanceller } from "../../open-to-unlock/support/stubs";

export const C_ISO = "2026-11-02T10:00:00+09:00";

/** 기준 결제 확인 시각이다. 고치지 않도록 시험은 `new Date(C.getTime())` 이나 `fixedClock()` 을 쓴다. */
export const C = new Date(C_ISO);

export function fixedClock(at: Date = C): Clock {
  return { now: () => new Date(at.getTime()) };
}

export const BIRTH_INVITER = { birthDate: "1990-05-17", birthTime: "08:30" } as const;

export const BIRTH_PARTNER = { birthDate: "1992-11-03" } as const;

/** 출생지를 넣는 TC 가 쓰는 영문 도시 이름이다. */
export const BIRTH_PLACE_EN = "Seoul";

export interface CountingOpener extends PaymentWindowOpener {
  calls: PortOneCheckoutParams[];
}

export function pendingOpener(): CountingOpener {
  const calls: PortOneCheckoutParams[] = [];
  return {
    calls,
    open: (params) => {
      calls.push(params);
      return new Promise<PaymentWindowResult>(() => {});
    },
  };
}

export function scriptedOpener(results: readonly PaymentWindowResult[]): CountingOpener {
  const calls: PortOneCheckoutParams[] = [];
  return {
    calls,
    open: async (params) => {
      calls.push(params);
      const result = results[calls.length - 1];
      if (result === undefined) throw new Error(`scriptedOpener: 준비한 응답 ${results.length}개보다 많이 열었다(${calls.length}번째)`);
      return result;
    },
  };
}

export function createStartCalls(): { count: number } {
  return { count: 0 };
}
