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

import { cache } from "react";

import type { ProductId } from "@crossfate/narrate";

import { store } from "./db";
import type { PaymentConfig } from "./payment/config";
import { encodeConsentCustomData } from "./payment/consent";
import { confirmPortonePayment, type ConfirmResult } from "./payment/confirm";
import { readPaymentConfig } from "./payment/env";
import { encodeCustomData } from "./payment/verify";

export type { Purchase } from "./db";

/** 화면 하나를 그리는 동안에는 한 번만 읽는다(`lib/store.ts` 의 `getReading` 과 같다). */
export const findPurchase = cache(async (productId: ProductId, targetId: string) => store().findPurchase(productId, targetId));

/**
 * 열려 있는 구매의 행. 환불한 구매는 닫혀 있어서 null 이다.
 * 무료 기간 기록(`settled` 거짓)은 환불하지 않았으면 열린 채다.
 * 행의 내용(`settled`·영수증)이 필요한 화면은 이 함수로 행을 받는다.
 */
export async function findUnlockedPurchase(productId: ProductId, targetId: string) {
  const purchase = await findPurchase(productId, targetId);
  return purchase && !purchase.refundedAt ? purchase : null;
}

export async function isUnlocked(
  productId: ProductId,
  targetId: string,
): Promise<boolean> {
  return (await findUnlockedPurchase(productId, targetId)) !== null;
}

export async function recordPurchase(
  productId: ProductId,
  targetId: string,
  transactionId: string | null,
  settled: boolean,
  payment?: { amount?: number; paymentId?: string; consentedAt?: string },
) {
  return store().recordPurchase(productId, targetId, transactionId, settled, payment);
}

/** 브라우저가 포트원 결제창을 열 때 쓰는 값. 모두 공개돼도 되는 값이다. */
export interface PaymentCheckout {
  storeId: string;
  channelKey: string;
  paymentId: string;
  orderName: string;
  totalAmount: number;
  customData: string;
}

export type PrepareResult =
  | { ok: true; mode: "instant" }
  | { ok: true; mode: "window"; checkout: PaymentCheckout }
  | { ok: false };

export type { ConfirmResult };

/**
 * 결제 어댑터.
 *
 * 결제는 두 단계다. `prepare` 가 결제창을 열지 바로 열지 알려 주고, `confirm`
 * 이 결제가 이뤄졌는지 서버가 확인해 구매로 기록한다.
 */
export interface PaymentAdapter {
  /** 결제가 실제로 이뤄지는가. */
  readonly live: boolean;
  /** 사용자에게 밝혀야 할 것. 문구 사전 purchase 아래 키다. 없으면 null. */
  readonly notice: "devNotice" | null;
  prepare(input: {
    productId: ProductId;
    targetId: string;
    orderName: string;
    amount: number;
    /** 서버가 확인 칸을 받은 시각(ISO). 있으면 서명해 결제창 값에 싣는다. 없으면 증거 없는 결제창 값이다. */
    consentedAt?: string;
  }): Promise<PrepareResult>;
  confirm(input: {
    productId: ProductId;
    targetId: string;
    /** 결제창을 거친 결제의 아이디. 개발용은 쓰지 않는다. */
    paymentId?: string;
    /**
     * 서버가 확인 칸을 받은 시각(ISO). 개발용만 쓴다. 포트원은 이 값을 믿지 않고
     * 결제에 실린 서명된 값만 읽는다.
     */
    consentedAt?: string;
  }): Promise<ConfirmResult>;
}

/** 환불한 행은 결제 아이디를 그대로 갖고 있어 새 결제가 기록되지 않는다. 돈이 나가기 전에 여기서 막는다. */
async function isRefundedTarget(productId: ProductId, targetId: string): Promise<boolean> {
  return Boolean((await findPurchase(productId, targetId))?.refundedAt);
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
  async prepare({ productId, targetId }) {
    if (await isRefundedTarget(productId, targetId)) return { ok: false };
    return { ok: true, mode: "instant" };
  },
  async confirm({ productId, targetId, consentedAt }) {
    await recordPurchase(
      productId,
      targetId,
      null,
      false,
      consentedAt ? { consentedAt } : undefined,
    );
    return { ok: true };
  },
};

/** 포트원 값이 없거나 일부만 있을 때(개발용을 명시한 경우 제외). 개발용으로 물러서지 않고 모든 결제를 거절한다. */
const blockedAdapter: PaymentAdapter = {
  live: true,
  notice: null,
  async prepare() {
    return { ok: false };
  },
  async confirm() {
    return { ok: false, retryable: false };
  },
};

function portoneAdapter(config: Extract<PaymentConfig, { mode: "portone" }>): PaymentAdapter {
  return {
    live: true,
    notice: null,
    async prepare({ productId, targetId, orderName, amount, consentedAt }) {
      if (await isRefundedTarget(productId, targetId)) return { ok: false };
      const paymentId = crypto.randomUUID();
      return {
        ok: true,
        mode: "window",
        checkout: {
          storeId: config.storeId,
          channelKey: config.channelKey,
          paymentId,
          orderName,
          totalAmount: amount,
          customData: consentedAt
            ? await encodeConsentCustomData(config.apiSecret, {
                paymentId,
                productId,
                targetId,
                consentedAt,
              })
            : encodeCustomData(productId, targetId),
        },
      };
    },
    async confirm({ productId, targetId, paymentId }) {
      return confirmPortonePayment({
        config,
        store: store(),
        request: { productId, targetId, paymentId },
      });
    },
  };
}

export function paymentAdapter(): PaymentAdapter {
  const config = readPaymentConfig();
  if (config.mode === "portone") return portoneAdapter(config);
  if (config.mode === "misconfigured") return blockedAdapter;
  return devAdapter;
}
