/**
 * 테스트 결제 판정이다 (ADR-0018 2절). 통화별 상한 이하의 금액은 테스트 결제로 보고 전환 대조에서 뺀다.
 *
 * 운영자가 Node 로 직접 읽는 파일이라 외부 import 가 없다.
 */
export const TEST_PAYMENT_MAX_AMOUNT: Readonly<Record<string, number>> = { KRW: 1000 };

/** 상한이 정해지지 않은 통화는 테스트 결제가 아니다. 상한과 같은 금액은 테스트 결제다. */
export function isTestPayment(purchase: { amount: number; currency: string }): boolean {
  const max = Object.hasOwn(TEST_PAYMENT_MAX_AMOUNT, purchase.currency)
    ? TEST_PAYMENT_MAX_AMOUNT[purchase.currency]
    : undefined;
  return max !== undefined && purchase.amount <= max;
}
