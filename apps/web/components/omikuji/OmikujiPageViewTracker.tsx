"use client";

/**
 * 뽑기 화면 페이지 보기 이벤트다 (ADR-0056 2.6·6절). 라우트 `page.tsx` 가 한 번 그린다. 결과·공유 페이지에는 두지 않는다.
 * 동의 규칙은 `trackEvent` 의 한 길(ADR-0024)을 그대로 따른다.
 */

import { useEffect, useRef } from "react";

import { trackEvent } from "@/lib/analytics/client";
import { sanitizePageUrl } from "@/lib/analytics/events";

/** 이벤트에 실을 페이지 주소다. 쿼리·조각을 떼고 경로의 아이디를 가린 값이고 주소로 읽히지 않으면 빈 글이다. */
export function omikujiPageLocation(href: string): string {
  try {
    return sanitizePageUrl(href, new URL(href).origin);
  } catch {
    return "";
  }
}

/** 마운트 때 페이지 보기 이벤트를 한 번 보낸다. 다시 그려도 더 보내지 않는다. */
export function OmikujiPageViewTracker(): null {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    trackEvent("page_view", { page_location: omikujiPageLocation(window.location.href) });
  }, []);
  return null;
}
