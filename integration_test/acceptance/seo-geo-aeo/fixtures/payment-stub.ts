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
import { PROD_ORIGIN } from "../support/constants";

import { recordPurchaseCalls } from "./private-pages";

export { countingCanceller } from "../../open-to-unlock/support/stubs";

/**
 * 결제 화면으로 가는 주소 표본이다. 결제 화면 전용 route 는 없어서 결제 폼 자리 앵커·그 자리를 여는 쿼리·결제 복귀 주소가 권한 꼴이다.
 * 상대 주소 세 개와 그 절대 주소 세 개다.
 */
const CHECKOUT_PATHS = ["/ko/result/x#paywall", "/result/x?pay=failed", "/api/payment/return/ko/luck-deep/x"] as const;
export const CHECKOUT_HREF_SAMPLES: readonly string[] = [...CHECKOUT_PATHS, ...CHECKOUT_PATHS.map((path) => PROD_ORIGIN + path)];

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
