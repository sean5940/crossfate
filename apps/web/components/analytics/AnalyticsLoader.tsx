"use client";

/**
 * 동의가 granted 가 되면 GA4 스크립트를 한 번 불러온다. granted 전에는 script 요소도 전역 값도 만들지 않는다.
 */
import { useEffect } from "react";
import type { AnalyticsConsent } from "@/lib/analytics/consent";
import {
  flushQueuedEvents,
  isGtagLoaded,
  markGtagLoaded,
  setAnalyticsSiteOrigin,
} from "@/lib/analytics/client";
import { pageKind, sanitizePageUrl } from "@/lib/analytics/events";

export interface AnalyticsLoaderProps {
  measurementId: string | null;
  siteOrigin: string;
  consent: AnalyticsConsent;
}

type GtagWindow = Window & {
  dataLayer?: unknown[];
  gtag?: unknown;
  [key: string]: unknown;
};

function loadGtag(measurementId: string, siteOrigin: string): void {
  const w = window as unknown as GtagWindow;
  setAnalyticsSiteOrigin(siteOrigin);
  w.dataLayer = w.dataLayer ?? [];
  if (typeof w.gtag !== "function") {
    w.gtag = function () {
      // gtag.js 는 rest 배열이 아니라 arguments 객체를 명령으로 읽는다
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer?.push(arguments);
    };
  }
  const gtag = w.gtag as (...args: unknown[]) => void;

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);

  gtag("js", new Date());
  gtag("config", measurementId, {
    send_page_view: false,
    page_location: sanitizePageUrl(window.location.href, siteOrigin),
    page_referrer: sanitizePageUrl(document.referrer, siteOrigin),
    page_title: pageKind(window.location.pathname),
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  markGtagLoaded();
}

export function AnalyticsLoader(props: AnalyticsLoaderProps): null {
  const { measurementId, consent, siteOrigin } = props;

  useEffect(() => {
    if (measurementId === null || consent !== "granted") return;
    try {
      if (!isGtagLoaded()) {
        loadGtag(measurementId, siteOrigin);
      } else {
        const w = window as unknown as GtagWindow;
        const key = `ga-disable-${measurementId}`;
        if (w[key] === true) w[key] = false;
      }
      flushQueuedEvents();
    } catch {
      // 지표 불러오기 실패는 화면 동작에 영향을 주지 않는다
    }
  }, [measurementId, consent, siteOrigin]);

  return null;
}
