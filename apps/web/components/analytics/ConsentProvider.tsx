"use client";

/**
 * 분석 동의 제공자. 지금은 몸체 없는 스텁이라 아무것도 그리지 않는다.
 */
import type { ReactNode } from "react";
import type { AppLocale } from "@/i18n/config";
import type { AnalyticsConsent } from "@/lib/analytics/consent";

export interface ConsentProviderProps {
  initialConsent: AnalyticsConsent;
  measurementId: string | null;
  siteOrigin: string;
  locale: AppLocale;
  children: ReactNode;
}

export function ConsentProvider(props: ConsentProviderProps) {
  void props;
  return <></>;
}

export function useAnalyticsConsent(): {
  consent: AnalyticsConsent;
  bannerOpen: boolean;
  choose(value: "granted" | "denied"): void;
  openBanner(returnFocusTo?: HTMLElement | null): void;
} {
  return { consent: null, bannerOpen: false, choose() {}, openBanner() {} };
}
