/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */
// TASK-0a 스텁, 몸체는 TASK-6 이 채운다.
import type { SupportedLocale } from "@/i18n/config";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

export interface PaidEntrySite {
  page: "home" | "type" | "system" | "compare" | "birth" | "result" | "match" | "invite" | "guide";
  module: string;
  selector: string;
}

export const PAID_ENTRY_SITES: readonly PaidEntrySite[] = [];

export const CHECKOUT_PAGE_PATTERNS: readonly RegExp[] = [];

export function isCheckoutHref(href: string): boolean {
  return false;
}

/** 결제 화면 route 가 없다. ADR 와 다름. S5. 빈 문자열을 낸다. */
export function checkoutPagePath(locale: SupportedLocale, product: PremiumProduct, subjectId: string): string {
  return "";
}

export function countPaidEntryPoints(root: ParentNode): number {
  return 0;
}
