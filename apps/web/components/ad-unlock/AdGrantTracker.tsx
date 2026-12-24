"use client";

/**
 * 광고로 막 연 상세 화면에서 확정 이벤트를 한 번 보낸다 (ADR-0037 6절).
 *
 * 열림 표시는 꺼내면서 지우므로 다시 그리거나 새로 고쳐도, Strict Mode 가 효과를 두 번 돌려도 이벤트는 한 번이다.
 * 열림 표시가 없으면(기록으로 다시 연 화면) 보내지 않는다.
 */

import { useEffect } from "react";

import type { CopyLocale } from "@/i18n/config";
import { trackEvent } from "@/lib/analytics/client";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { takeFreshGrant } from "./unlock-client";

export function AdGrantTracker(props: { product: PremiumProduct; subjectId: string; locale: CopyLocale; storage?: Storage }): null {
  const { product, subjectId, locale, storage } = props;

  useEffect(() => {
    if (takeFreshGrant(product, subjectId, storage)) trackEvent("reward_ad_granted", { product, locale });
  }, [product, subjectId, locale, storage]);

  return null;
}
