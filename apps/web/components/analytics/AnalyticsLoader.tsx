"use client";

/**
 * GA4 스크립트 불러오기. 지금은 몸체 없는 스텁이라 아무것도 하지 않는다.
 */
import type { AnalyticsConsent } from "@/lib/analytics/consent";

export interface AnalyticsLoaderProps {
  measurementId: string | null;
  siteOrigin: string;
  consent: AnalyticsConsent;
}

export function AnalyticsLoader(props: AnalyticsLoaderProps): null {
  void props;
  return null;
}
