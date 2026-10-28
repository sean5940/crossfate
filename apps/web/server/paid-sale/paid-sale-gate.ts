/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */
// TASK-0a 스텁, 몸체는 TASK-6 이 채운다.

export function isPaidSaleOpen(locale: string): boolean {
  return false;
}

export const PAID_LOCALE_CLOSED = "paid_locale_closed";

export function shouldOmitPaidOffer(locale: string, purchased: boolean): boolean {
  return false;
}

export function paidCheckoutRejection(
  locale: FormDataEntryValue | string | null | undefined,
): { error: "paid_locale_closed" } | null {
  return null;
}
