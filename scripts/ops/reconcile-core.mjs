/**
 * 결제 대조의 순수 판정: 포트원에는 있는데 D1 에 없는 결제 찾기.
 * 네트워크와 파일을 만지지 않고 취소도 부르지 않는다.
 */

// apps/web/lib/payment/verify.ts 의 encodeCustomData 가 { p: 상품 아이디, t: 대상 아이디 } 로 저장한다. 한쪽만 고치지 않는다.
function readTarget(customData) {
  if (typeof customData !== "string") return null;
  try {
    const parsed = JSON.parse(customData);
    if (parsed && typeof parsed.p === "string" && typeof parsed.t === "string" && parsed.t) {
      return { productId: parsed.p, targetId: parsed.t };
    }
  } catch {
    // JSON 이 아니면 아래에서 대상을 읽을 수 없는 결제로 돌려준다.
  }
  return null;
}

/**
 * @param {object[]} portonePayments 포트원 결제 목록 (id / status / amount.total / currency / channel.type / paidAt / customData)
 * @param {{ payment_id: string, product_id: string, target_id: string }[]} d1Rows
 * @returns {{ checked: number, missing: object[] }} checked 는 결제 완료 상태의 서로 다른 결제 수
 */
export function findUnrecordedPayments(portonePayments, d1Rows) {
  const recorded = new Set(d1Rows.map((row) => row.payment_id));
  const seen = new Set();
  const missing = [];
  for (const payment of portonePayments) {
    // 목록 조회의 상태 필터가 어긋나도 오탐하지 않도록 상태를 한 번 더 본다.
    if (payment.status !== "PAID" || seen.has(payment.id)) continue;
    seen.add(payment.id);
    if (recorded.has(payment.id)) continue;
    const target = readTarget(payment.customData);
    const sameTarget = target
      ? d1Rows.find((row) => row.product_id === target.productId && row.target_id === target.targetId)
      : undefined;
    missing.push({
      paymentId: payment.id,
      total: payment.amount?.total,
      currency: payment.currency,
      channelType: payment.channel?.type,
      paidAt: payment.paidAt,
      target,
      sameTargetPaymentId: sameTarget?.payment_id ?? null,
    });
  }
  return { checked: seen.size, missing };
}
