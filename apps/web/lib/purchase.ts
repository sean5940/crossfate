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

import { getCloudflareContext } from "@opennextjs/cloudflare";

import { DEFAULT_LOCALE, findProduct, type ProductId } from "@crossfate/narrate";

import { store } from "./db";
import { resolvePaymentConfig, type PaymentConfig, type PaymentEnv } from "./payment/config";
import { fetchPayment } from "./payment/portoneClient";
import { settlePayment } from "./payment/settle";
import { encodeCustomData, verifyPayment } from "./payment/verify";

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

export type ConfirmResult = { ok: true } | { ok: false; retryable: boolean };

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
  }): Promise<PrepareResult>;
  confirm(input: {
    productId: ProductId;
    targetId: string;
    /** 결제창을 거친 결제의 아이디. 개발용은 쓰지 않는다. */
    paymentId?: string;
  }): Promise<ConfirmResult>;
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
  async prepare() {
    return { ok: true, mode: "instant" };
  },
  async confirm({ productId, targetId }) {
    await recordPurchase(productId, targetId, null, false);
    return { ok: true };
  },
};

/** 포트원 값이 일부만 있을 때. 개발용으로 물러서지 않고 모든 결제를 거절한다. */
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
    async prepare({ productId, targetId, orderName, amount }) {
      return {
        ok: true,
        mode: "window",
        checkout: {
          storeId: config.storeId,
          channelKey: config.channelKey,
          paymentId: crypto.randomUUID(),
          orderName,
          totalAmount: amount,
          customData: encodeCustomData(productId, targetId),
        },
      };
    },
    async confirm({ productId, targetId, paymentId }) {
      if (!paymentId) return { ok: false, retryable: false };
      const fetched = await fetchPayment(paymentId, config.apiSecret);
      if (!fetched.ok) return { ok: false, retryable: fetched.retryable };

      const verified = verifyPayment(fetched.payment, {
        paymentId,
        priceOf: (id) => findProduct(id, DEFAULT_LOCALE)?.price,
        channelType: config.channelType,
        expected: { productId, targetId },
      });
      if (!verified.ok) {
        console.error(`[payment] 결제 확인 거절 ${paymentId}: ${verified.code}`);
        return { ok: false, retryable: false };
      }

      const settled = await settlePayment(store(), verified.record);
      if (!settled.ok) {
        console.error(`[payment] 결제 기록 거절 ${paymentId}: ${settled.code}`);
        return { ok: false, retryable: false };
      }
      return { ok: true };
    },
  };
}

/**
 * 비밀값을 읽는다. Worker 에서는 바인딩을, Worker 밖(로컬 `next dev`)에서는
 * 환경 변수를 본다. `lib/ownership.ts` 가 같은 방식이다.
 */
function readPaymentEnv(): PaymentEnv {
  let bound: PaymentEnv = {};
  try {
    bound = getCloudflareContext().env as PaymentEnv;
  } catch {
    // Worker 밖이다. 아래 환경 변수를 본다.
  }
  const pick = (name: keyof PaymentEnv) => bound[name] || process.env[name];
  return {
    PORTONE_API_SECRET: pick("PORTONE_API_SECRET"),
    PORTONE_WEBHOOK_SECRET: pick("PORTONE_WEBHOOK_SECRET"),
    PORTONE_STORE_ID: pick("PORTONE_STORE_ID"),
    PORTONE_CHANNEL_KEY: pick("PORTONE_CHANNEL_KEY"),
    PORTONE_CHANNEL_TYPE: pick("PORTONE_CHANNEL_TYPE"),
  };
}

export function paymentAdapter(): PaymentAdapter {
  const config = resolvePaymentConfig(readPaymentEnv());
  if (config.mode === "portone") return portoneAdapter(config);
  if (config.mode === "misconfigured") return blockedAdapter;
  return devAdapter;
}
