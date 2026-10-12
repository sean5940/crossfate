/**
 * 결제 취소와 리포트 접근 판정의 시험용 대역이다.
 *
 * `countingCanceller` 는 `cancel` 을 부른 값을 `calls` 에 순서대로 남긴다. 결과를 안 주면 성공을 돌려준다.
 * 환불 시험은 `calls.length` 로 결제 취소가 몇 번 일어났는지 본다.
 * `allowAllAccess` 는 어떤 요청에도 볼 수 있다고 답하고 `denyAllAccess` 는 볼 수 없다고 답한다.
 *
 * `reportAccessModule(access)` 와 `purchaseStoreModule(store)` 는 `vi.mock` 의 factory 가 돌려줄 모듈 값이다.
 * 실제 모듈의 `getReportAccess`·`getPurchaseStore` 를 넘긴 객체를 돌려주는 함수로 바꾼다.
 * 스텁 기준으로 두 모듈에는 함수 말고 런타임 export 가 없어서 `importOriginal` 로 원래 값을 펼치지 않는다.
 * 구현이 상수 같은 export 를 더하면 factory 에서 `importOriginal` 로 펼쳐 함께 돌려준다.
 * vi.mock 은 호이스팅 때문에 지원 모듈에서 대신 걸 수 없다. 이 값을 쓰는 시험 파일이 머리에 아래 줄을 복사한다.
 * 첫 줄은 server-only 대체다. 두 모듈은 지금 server-only 를 불러오지 않지만 구현이 채워지면 불러올 수 있어 함께 건다.
 * 원문 형 vi.mock("server-only", ...) 은 대체 키가 어긋나 실패하므로 apps/web 쪽 실제 경로로 건다(report-source-mock.ts 와 같다).
 * 상대 경로는 integration_test/acceptance/open-to-unlock/ 바로 아래 시험 파일 기준이다.
 * factory 는 모듈을 처음 불러올 때 한 번 돌아서 넘긴 객체가 그 시험 파일 안에서 계속 쓰인다.
 *
 *   vi.mock("@/node_modules/server-only/index.js", () => ({}));
 *   vi.mock("@/server/open-step/report-access", async () => {
 *     const { allowAllAccess, reportAccessModule } = await import("./support/stubs");
 *     return reportAccessModule(allowAllAccess);
 *   });
 *   vi.mock("@/server/purchases/purchase-store", async () => {
 *     const { purchaseStoreModule } = await import("./support/stubs");
 *     return purchaseStoreModule(시험 파일이 만든 PurchaseStore);
 *   });
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { ReportAccess } from "@/server/open-step/report-access";
import type { PurchaseStore } from "@/server/purchases/purchase-store";
import type { PaymentCanceller } from "@/server/refund/payment-canceller";

type CancelInput = Parameters<PaymentCanceller["cancel"]>[0];
type CancelResult = Awaited<ReturnType<PaymentCanceller["cancel"]>>;

export function countingCanceller(result: CancelResult = { ok: true }): { canceller: PaymentCanceller; calls: CancelInput[] } {
  const calls: CancelInput[] = [];
  const canceller: PaymentCanceller = {
    cancel: async (input) => {
      calls.push(input);
      return result;
    },
  };
  return { canceller, calls };
}

export const allowAllAccess: ReportAccess = { canView: async () => true };

export const denyAllAccess: ReportAccess = { canView: async () => false };

/** `vi.mock` 의 factory 가 돌려줄 모듈 값이다. 실제 모듈의 `getReportAccess` 를 대신한다. */
export const reportAccessModule = (access: ReportAccess) => ({
  getReportAccess: (): ReportAccess => access,
});

/** `vi.mock` 의 factory 가 돌려줄 모듈 값이다. 실제 모듈의 `getPurchaseStore` 를 대신한다. */
export const purchaseStoreModule = (store: PurchaseStore) => ({
  getPurchaseStore: (): PurchaseStore => store,
});
