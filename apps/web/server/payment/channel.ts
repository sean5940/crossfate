// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0013 6절 그대로.
export type PayChannel = "domestic" | "eximbay";
export type Currency = "KRW" | "USD";

export function toPortOneAmount(currency: Currency, minor: number): number {
  void currency;
  void minor;
  return 0;
}

export function fromPortOneAmount(currency: Currency, total: number): number {
  void currency;
  void total;
  return 0;
}

export function formatMajorAmount(currency: Currency, minor: number): string {
  void currency;
  void minor;
  return "";
}
