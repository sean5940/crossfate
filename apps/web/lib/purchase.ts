/**
 * 구매 기록과 결제.
 *
 * 실제 결제는 사업자 등록과 결제대행사 계약이 있어야 붙는다. 아직 그것이
 * 없으므로 결제 어댑터를 인터페이스로 두고, 지금은 개발용 구현만 물린다.
 * 나중에 계약이 끝나면 이 파일의 어댑터만 갈아끼우면 된다.
 *
 * 개발용 구현은 결제한 척하지 않는다. 결제 화면에서 무엇이 아직 안 되는지
 * 그대로 밝히고, 리포트는 열어 준다. 만들다 만 것을 다 된 것처럼 보이게
 * 하지 않는 편이 낫다.
 *
 * 구매 기록을 어디에 두는지는 `lib/db` 가 정한다.
 */

import type { ProductId } from "@crossfate/narrate";

import { store } from "./db";

export type { Purchase } from "./db";

export async function findPurchase(productId: ProductId, targetId: string) {
  return store().findPurchase(productId, targetId);
}

export async function isUnlocked(
  productId: ProductId,
  targetId: string,
): Promise<boolean> {
  return (await findPurchase(productId, targetId)) !== null;
}

export async function recordPurchase(
  productId: ProductId,
  targetId: string,
  transactionId: string | null,
  settled: boolean,
  payment?: { amount?: number; paymentId?: string },
) {
  return store().recordPurchase(productId, targetId, transactionId, settled, payment);
}

/**
 * 결제 어댑터.
 *
 * 실제 결제대행사를 붙일 때 이 모양만 맞추면 된다.
 */
export interface PaymentAdapter {
  /** 결제가 실제로 이뤄지는가. */
  readonly live: boolean;
  /** 사용자에게 밝혀야 할 것. 문구 사전 purchase 아래 키다. 없으면 null. */
  readonly notice: "devNotice" | null;
  charge(input: {
    productId: ProductId;
    targetId: string;
    amount: number;
  }): Promise<{ ok: true; transactionId: string | null } | { ok: false; reason: string }>;
}

/**
 * 개발용 어댑터.
 *
 * 돈을 받지 않고 리포트를 열어 준다. 결제된 척하지 않도록 `settled` 를
 * 거짓으로 남겨 두고, 화면에도 그대로 밝힌다.
 */
const devAdapter: PaymentAdapter = {
  live: false,
  // 궁합과 상세 리포트에 함께 쓰므로 문구에 어느 한쪽 이름을 넣지 않는다.
  notice: "devNotice",
  async charge() {
    return { ok: true, transactionId: null };
  },
};

export function paymentAdapter(): PaymentAdapter {
  // 결제대행사를 붙이면 환경 변수로 갈아끼운다.
  return devAdapter;
}
