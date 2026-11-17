"use client";

/**
 * 광고로 막 연 상세 화면에서 확정 이벤트를 한 번 보낸다 (ADR-0037 6절).
 *
 * 스텁이다. 아무것도 보내지 않는다. TASK-2 가 채운다.
 */

import type { AppLocale } from "@/i18n/config";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

export function AdGrantTracker(props: { product: PremiumProduct; subjectId: string; locale: AppLocale; storage?: Storage }): null {
  void props;
  return null;
}
