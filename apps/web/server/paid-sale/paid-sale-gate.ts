import { DEFAULT_LOCALE } from "@/i18n/config";

export function isPaidSaleOpen(locale: string): boolean {
  return locale === DEFAULT_LOCALE;
}

export const PAID_LOCALE_CLOSED = "paid_locale_closed";

export function shouldOmitPaidOffer(locale: string, purchased: boolean): boolean {
  return !purchased && !isPaidSaleOpen(locale);
}

export function paidCheckoutRejection(
  locale: FormDataEntryValue | string | null | undefined,
): { error: "paid_locale_closed" } | null {
  if (typeof locale === "string" && isPaidSaleOpen(locale)) return null;
  return { error: PAID_LOCALE_CLOSED };
}
