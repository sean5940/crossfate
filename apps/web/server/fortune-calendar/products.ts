/**
 * 기간 상품 규칙이다 (ADR-0006 6절 `products.ts`). 가격·기간 키·로캘·지금 기간 판정은 TASK-3 이 채웠고,
 * 결제 복귀 표지(`PaidMarker`·`formatPaidMarker`·`parsePaidMarker`)와 `periodReturnPath` 는 TASK-7 이 채울 스텁으로 남아 있다.
 *
 * Source 배치 확인(impl 문서 N절 행 7·10): 결제 복귀 경로는 `/api/payment/return/[locale]/[productId]/[targetId]` 이다
 * (`app/api/payment/return/[locale]/[productId]/[targetId]/route.ts:23-41`). 한국어 코드는 `ko` 이고 한국어 주소는 접두어 없이
 * `/result/<id>` 이며 `/ko/…` 도 같은 페이지에 닿는다 (`apps/web/i18n/config.ts:14,24-36,57-61`·`next.config.ts:8-12`).
 */

import type { PeriodProduct } from "@/server/purchases/purchase-store";

import { kstWeekKey, kstYear, type WeekKey } from "./kst-period";

export const PERIOD_PRODUCT_PRICE = 1000;

/** week-deep -> `kstWeekKey(at)` 이고 나머지는 `String(kstYear(at))` 다. */
export function periodKeyOf(product: PeriodProduct, at: Date): string {
  return product === "week-deep" ? kstWeekKey(at) : String(kstYear(at));
}

export function isPeriodProduct(raw: string): raw is PeriodProduct {
  return raw === "week-deep" || raw === "year-deep" || raw === "group-deep";
}

export function isKoreanLocale(locale: string): boolean {
  return locale === "ko";
}

/** `periodKey === periodKeyOf(product, now)` */
export function isCurrentPeriod(product: PeriodProduct, periodKey: string, now: Date): boolean {
  return periodKey === periodKeyOf(product, now);
}

export type PaidMarker =
  | { kind: "week"; week: WeekKey }
  | { kind: "year"; year: number }
  | { kind: "group"; year: number }
  | { kind: "kept"; groupId: string; year: number };

/** 'week:2026-10-12' · 'year:2026' · 'group:2027' · 'kept:<groupId>:2027' */
export function formatPaidMarker(_marker: PaidMarker): string {
  return "";
}

/** 꼴이 틀리면 null 이다. */
export function parsePaidMarker(_raw: string | undefined): PaidMarker | null {
  return null;
}

/**
 * 결제 복귀 뒤 이동할 경로다.
 *   - week-deep: '/<locale>/match/<id>?paid=week:<periodKey>' 에 지금 주가 아니면 '&week=<periodKey>'
 *   - year-deep: '/<locale>/result/<id>?paid=year:<periodKey>' 에 지금 해가 아니면 '&year=<periodKey>'
 *   - group-deep 이고 groupStillMember: '/<locale>/group/<id>?paid=group:<periodKey>' 에 지금 해가 아니면 '&year=<periodKey>'
 *   - group-deep 이고 아니면: '/<locale>/result/<viewerResultId>?paid=kept:<id>:<periodKey>'
 */
export function periodReturnPath(_input: {
  product: PeriodProduct;
  subjectId: string;
  locale: string;
  periodKey: string;
  now: Date;
  viewerResultId?: string;
  groupStillMember?: boolean;
}): string {
  return "";
}
