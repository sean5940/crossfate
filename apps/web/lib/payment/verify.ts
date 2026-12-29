/**
 * 포트원 결제 조회 응답을 보고 구매로 기록해도 되는지 판정한다.
 *
 * 브라우저가 보낸 금액이나 상태는 믿지 않는다. 서버가 결제 조회 API 로 받은
 * 값만 여기에 넣는다. Next 런타임과 저장소를 모르는 순수 함수라 단위 테스트가
 * 바로 돌린다.
 */

import { PRODUCT_IDS, type ProductId } from "@crossfate/narrate";

/** 포트원 결제 조회 응답에서 이 판정이 쓰는 필드만 둔다. */
export interface PortonePayment {
  id?: string;
  status?: string;
  transactionId?: string;
  amount?: { total?: number; paid?: number; cancelled?: number };
  currency?: string;
  channel?: { type?: string; key?: string };
  /** 결제 요청 때 실어 보낸 JSON 문자열. */
  customData?: string | null;
  paidAt?: string;
  /** 결제가 실패한 까닭이다. `status` 가 FAILED 일 때 온다. */
  failure?: { reason?: string; pgCode?: string; pgMessage?: string };
  /** 고른 결제 수단이다. 카드이면 `card` 에, 간편결제이면 `provider` 에 회사 이름이 온다. 없을 수도 있다. 카드 번호 칸은 읽지 않으려고 두지 않는다. */
  method?: { type?: string; provider?: string; card?: { issuer?: string; publisher?: string } };
}

export interface VerifyContext {
  /** 우리가 확인하려고 조회한 결제 아이디. */
  paymentId: string;
  priceOf(productId: ProductId): number | undefined;
  /**
   * 상품 가격표 말고도 받아들이는 원화 금액. 해외 접속 판매가(`OVERSEAS_PRICE_KRW`)가 국내와 같은
   * KG이니시스 채널로 들어오므로 결제 확인과 웹훅이 이 값을 넘긴다. 없으면 가격표 가격만 받는다.
   */
  extraPrices?: readonly number[];
  /** 기록을 받아들일 채널 종류. 운영은 LIVE 다. */
  channelType: "LIVE" | "TEST";
  /** 결제창에 실어 보낸 채널 키. 다른 채널로 낸 결제는 받지 않는다. */
  channelKey: string;
  /** 브라우저가 말한 상품과 대상. 웹훅 경로에서는 없다. */
  expected?: { productId: ProductId; targetId: string };
}

export interface PaymentRecord {
  productId: ProductId;
  targetId: string;
  paymentId: string;
  transactionId: string | null;
  amount: number;
  paidAt: string | null;
}

export type VerifyFailure =
  | "payment_id"
  | "not_paid"
  | "custom_data"
  | "target"
  | "channel"
  | "currency"
  | "amount";

export type VerifyResult =
  | { ok: true; record: PaymentRecord }
  | { ok: false; code: VerifyFailure };

export function encodeCustomData(productId: ProductId, targetId: string): string {
  return JSON.stringify({ p: productId, t: targetId });
}

/** JSON 이 아니거나 모양이 틀리거나 모르는 상품이면 null. */
export function decodeCustomData(
  raw: string | null | undefined,
): { productId: ProductId; targetId: string } | null {
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof parsed !== "object" || parsed === null) return null;
  const { p, t } = parsed as { p?: unknown; t?: unknown };
  if (typeof p !== "string" || typeof t !== "string" || !t) return null;
  if (!(PRODUCT_IDS as string[]).includes(p)) return null;
  return { productId: p as ProductId, targetId: t };
}

export function verifyPayment(payment: PortonePayment, ctx: VerifyContext): VerifyResult {
  if (payment.id !== ctx.paymentId) return { ok: false, code: "payment_id" };
  if (payment.status !== "PAID") return { ok: false, code: "not_paid" };

  const custom = decodeCustomData(payment.customData);
  if (!custom) return { ok: false, code: "custom_data" };

  if (
    ctx.expected &&
    (ctx.expected.productId !== custom.productId ||
      ctx.expected.targetId !== custom.targetId)
  ) {
    return { ok: false, code: "target" };
  }

  if (payment.channel?.type !== ctx.channelType) return { ok: false, code: "channel" };
  if (payment.channel?.key !== ctx.channelKey) return { ok: false, code: "channel" };
  if (payment.currency !== "KRW") return { ok: false, code: "currency" };

  // 총액(total)만 보면 쿠폰·포인트로 덜 낸 결제나 이미 취소된 결제도 통과한다.
  // 실제로 낸 돈(paid)이 상품 가격이고 취소된 금액이 0 이어야 한다. 필드가 없으면 거절한다.
  // 가격표 가격이 없는 상품은 덧붙인 금액만으로 받아들이지 않는다.
  const total = payment.amount?.total;
  const price = ctx.priceOf(custom.productId);
  const accepted = price === undefined ? [] : [price, ...(ctx.extraPrices ?? [])];
  if (
    total === undefined ||
    !accepted.includes(total) ||
    payment.amount?.paid !== total ||
    payment.amount?.cancelled !== 0
  ) {
    return { ok: false, code: "amount" };
  }

  return {
    ok: true,
    record: {
      productId: custom.productId,
      targetId: custom.targetId,
      paymentId: payment.id,
      transactionId: payment.transactionId ?? null,
      amount: total,
      paidAt: payment.paidAt ?? null,
    },
  };
}
