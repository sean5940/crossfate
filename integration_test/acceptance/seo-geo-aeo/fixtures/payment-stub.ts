/**
 * 결제 대역이다. 결제 요청 값을 만든 횟수와 저장한 구매 기록 수를 센다.
 *
 * `countingPayment()` 는 `paymentAdapter()` 를 대신하는 객체를 만든다. `prepare` 는 고정 값을 내고 부른 횟수를 센다.
 * `recordedPurchases()` 는 비공개 페이지 대역 저장소의 `recordPurchase` 호출 수이고
 * `storedPurchases()` 는 그 저장소에 들어 있는 구매 기록 수다(시드는 비어 있어 0 으로 시작한다).
 * 결제 취소 대역은 open-to-unlock 의 `countingCanceller` 를 그대로 다시 내보낸다.
 *
 * vi.mock 은 호이스팅 때문에 지원 모듈에서 대신 걸 수 없다. 이 값을 쓰는 시험 파일이 머리에 아래 줄을 복사한다.
 *
 *   vi.mock("@/lib/purchase", async (importOriginal) => ({
 *     ...(await importOriginal<typeof import("@/lib/purchase")>()),
 *     ...(await import("./fixtures/payment-stub")).paymentAdapterModule,
 *   }));
 *
 * 원래 모듈을 펼친 뒤 `paymentAdapter` 만 덮는다. 결과·궁합 페이지가 같은 모듈의 `findUnlockedPurchase` 도 쓰기 때문이다.
 *
 * 한 번 만든 대역은 모듈 안에서 계속 쓰인다. 시험마다 `resetPayment()` 로 횟수를 0 으로 되돌린다.
 */

import { holderPurchaseStoreModule } from "../../open-to-unlock/support/store-holder";

import { recordPurchaseCalls } from "./private-pages";

export { countingCanceller } from "../../open-to-unlock/support/stubs";

/**
 * 결제 화면으로 가는 링크의 실제 href 표본이다(원문 1절: ADR-0021 N절에 TASK-0a 가 적은 `CHECKOUT_LINK_PATTERNS` 마다 하나).
 * TASK-0a 는 결제 링크가 화면의 `a[href]` 에 0건이고 `CHECKOUT_LINK_PATTERNS` 를 빈 배열로 둔다고 적었다
 * (결제 화면 전용 route 가 없다, 구현 문서 TASK-0a). 원문대로 표본이 없으면 빈 배열이다.
 * 패턴이 생기면 TASK-6 이 ADR-0021 N절에 표본을 적고 이 상수를 채운다.
 */
export const CHECKOUT_HREF_SAMPLES: readonly string[] = [];

export interface CountingPayment {
  readonly live: false;
  readonly notice: "devNotice";
  readonly prepareCalls: () => number;
  prepare(): Promise<{ ok: true; mode: "instant" }>;
  confirm(): Promise<{ ok: true }>;
}

export function countingPayment(): CountingPayment {
  let prepares = 0;
  return {
    live: false,
    notice: "devNotice",
    prepareCalls: () => prepares,
    prepare: async () => {
      prepares += 1;
      return { ok: true, mode: "instant" };
    },
    confirm: async () => ({ ok: true }),
  };
}

let adapter = countingPayment();

/** 횟수를 0 으로 되돌린다. */
export function resetPayment(): void {
  adapter = countingPayment();
}

export const paymentAdapterModule = {
  paymentAdapter: (): CountingPayment => adapter,
};

export const preparedRequests = (): number => adapter.prepareCalls();

export const recordedPurchases = (): number => recordPurchaseCalls();

export async function storedPurchases(): Promise<number> {
  return (await holderPurchaseStoreModule.getPurchaseStore().listPurchaseTimes()).length;
}
