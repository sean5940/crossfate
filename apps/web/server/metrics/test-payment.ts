// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0018 6절).
export const TEST_PAYMENT_MAX_AMOUNT: Readonly<Record<string, number>> = { KRW: 1000 };

export function isTestPayment(_purchase: { amount: number; currency: string }): boolean {
  return false;
}
