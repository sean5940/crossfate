/**
 * 결제 확인 칸을 체크한 시각이 구매 기록의 어느 칸에 남는지 알려 주는 시험 도우미다 (ADR 6절 `payWithConsentChecked`).
 *
 * 운영에서 이 시각을 남기는 길을 그대로 부른다. 서버가 확인 칸을 받은 시각을 잡고(`unlockCore`),
 * 그 시각을 서명해 결제창 값에 싣고(`encodeConsentCustomData`), 결제 확인이 서명을 풀어 읽은 뒤
 * (`confirmPortonePayment`) D1 저장소가 구매 행에 쓴다(`recordPurchase`).
 * 결제 대행사의 조회 응답만 `fetchImpl` 대역으로 바꿨으므로 네트워크로 나가지 않는다.
 *
 * 반환값의 `table`·`column` 은 체크 시각이 남은 곳이고 `value` 는 그 칸에서 읽은 값이다.
 * `row` 는 그 구매 행 전체라서 시험이 DB 마다 칸 이름이 어떻게 다른지 견줄 수 있다.
 *
 * 시험 도움 모듈이라 운영 코드가 불러서는 안 된다.
 */

import { DEFAULT_LOCALE, products } from "@crossfate/narrate";

import { d1Store, type D1Database } from "@/lib/db/d1";
import type { PaymentConfig } from "@/lib/payment/config";
import { confirmPortonePayment, targetExists } from "@/lib/payment/confirm";
import { encodeConsentCustomData } from "@/lib/payment/consent";
import type { PaymentAdapter } from "@/lib/purchase";
import { unlockCore } from "@/lib/unlock";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

export interface ConsentRecordProbe {
  table: string;
  column: string;
  value: unknown;
  row: Record<string, unknown>;
}

// 아래 값은 모두 시험용 가짜다. 실제 포트원 비밀과 상점 값이 아니다.
const CONFIG: Extract<PaymentConfig, { mode: "portone" }> = {
  mode: "portone",
  apiSecret: "consent-probe-secret",
  webhookSecret: "unused",
  storeId: "store",
  channelKey: "channel",
  channelType: "LIVE",
};

const CREATED_AT = "2026-11-02T00:00:00.000Z";
const PORTONE_PAID_AT = "2026-11-02T01:00:00.000Z";

// 결제 준비는 운영의 `portoneAdapter().prepare` 와 같은 일을 한다. 그 함수는 비공개라 같은 순서로 다시 짰다.
// 결제창을 여는 방식이라 `confirm` 은 `unlockCore` 가 부르지 않는다. 결제 확인은 아래에서 직접 한다.
const adapter: PaymentAdapter = {
  live: true,
  notice: null,
  async prepare({ productId, targetId, orderName, amount, consentedAt }) {
    if (!consentedAt) throw new Error("서버가 잡은 체크 시각이 결제 준비에 넘어오지 않았습니다.");
    const paymentId = `consent-probe-${productId}`;
    return {
      ok: true,
      mode: "window",
      checkout: {
        storeId: CONFIG.storeId,
        channelKey: CONFIG.channelKey,
        paymentId,
        orderName,
        totalAmount: amount,
        customData: await encodeConsentCustomData(CONFIG.apiSecret, { paymentId, productId, targetId, consentedAt }),
      },
    };
  },
  async confirm() {
    return { ok: false, retryable: false };
  },
};

// 결제 대상 행은 아이디를 맞춰 직접 넣는다. `saveReading` 은 아이디를 새로 만들어서 쓸 수 없다.
// 궁합은 결과 둘을 가리키는 외래키가 있어 결과 둘을 먼저 넣는다.
async function insertTarget(db: D1Database, product: PremiumProduct, subjectId: string): Promise<void> {
  const insertReading = (id: string) =>
    db
      .prepare("insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)")
      .bind(id, null, "{}", CREATED_AT)
      .run();

  if (product === "luck-deep") {
    await insertReading(subjectId);
    return;
  }
  await insertReading(`${subjectId}-a`);
  await insertReading(`${subjectId}-b`);
  await db
    .prepare("insert into matches (id, reading_a, reading_b, created_at) values (?, ?, ?, ?)")
    .bind(subjectId, `${subjectId}-a`, `${subjectId}-b`, CREATED_AT)
    .run();
}

export async function payWithConsentChecked(
  db: D1Database,
  input: { product: PremiumProduct; subjectId: string; checkedAt: Date },
): Promise<ConsentRecordProbe> {
  const { product: productId, subjectId, checkedAt } = input;
  const product = products(DEFAULT_LOCALE)[productId];
  const store = d1Store(db);
  await insertTarget(db, productId, subjectId);

  // 이 도우미가 대상 행을 방금 넣었으므로 구매가 이미 있을 수 없다.
  const unlocked = await unlockCore(
    {
      now: () => checkedAt,
      targetExists: (id, target) => targetExists(store, id, target),
      isUnlocked: async () => false,
      adapter: () => adapter,
    },
    { product, targetId: subjectId, consent: true },
  );
  if (!unlocked.ok || !unlocked.checkout) {
    throw new Error(`확인 칸을 체크했는데 결제창 값을 받지 못했습니다: ${JSON.stringify(unlocked)}`);
  }
  const { paymentId, customData } = unlocked.checkout;

  const portonePayment = {
    id: paymentId,
    status: "PAID",
    transactionId: `tx-${paymentId}`,
    amount: { total: product.price, paid: product.price, cancelled: 0 },
    currency: "KRW",
    channel: { type: CONFIG.channelType, key: CONFIG.channelKey },
    customData,
    paidAt: PORTONE_PAID_AT,
  };
  const fetchImpl = (async () =>
    new Response(JSON.stringify(portonePayment), { status: 200 })) as unknown as typeof fetch;
  const confirmed = await confirmPortonePayment({
    config: CONFIG,
    store,
    request: { productId, targetId: subjectId, paymentId },
    fetchImpl,
  });
  if (!confirmed.ok) throw new Error(`결제 확인을 거절했습니다: ${JSON.stringify(confirmed)}`);

  const row = await db
    .prepare("select * from purchases where product_id = ? and target_id = ?")
    .bind(productId, subjectId)
    .first<Record<string, unknown>>();
  if (!row) throw new Error("결제 확인을 통과했는데 구매 행이 없습니다.");
  return { table: "purchases", column: "consented_at", value: row.consented_at, row };
}
