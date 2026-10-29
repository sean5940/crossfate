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

/** 최소 단위 정수를 표시용 문자열로 옮긴다. USD 199 는 '1.99' 이고 KRW 는 원 그대로다. */
export function formatMajorAmount(currency: Currency, minor: number): string {
  if (!Number.isInteger(minor) || minor < 0) {
    throw new RangeError(`금액은 0 이상의 정수여야 합니다: ${minor}`);
  }
  if (currency === "KRW") {
    return String(minor);
  }
  const cents = String(minor % 100).padStart(2, "0");
  return `${Math.trunc(minor / 100)}.${cents}`;
}
