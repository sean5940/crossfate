"use client";

// 날짜 도구 입구 가운데 하나라도 처음 반 넘게 보이면 노출을 한 번 센다(ADR-0081 6절). 누름은 입구 조각이 센다.
import { useEffect } from "react";

import { TIMING_VIEW_THRESHOLD } from "@/components/analytics/TrackOnFirstView";
import { trackEvent } from "@/lib/analytics/client";
import type { DateToolPlace } from "@/lib/date-tools/entries";

export function DateToolEntryTracker(props: { place: DateToolPlace }): null {
  const { place } = props;

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    let sent = false;
    const observer = new IntersectionObserver(
      (entries) => {
        // 끊기 전에 쌓인 알림이 뒤늦게 올 수 있다.
        if (sent) return;
        if (!entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= TIMING_VIEW_THRESHOLD)) return;
        sent = true;
        observer.disconnect();
        trackEvent("date_tool_entry_view", { place });
      },
      { threshold: TIMING_VIEW_THRESHOLD },
    );
    document.querySelectorAll("[data-date-tool-entry]").forEach((entry) => observer.observe(entry));
    return () => observer.disconnect();
  }, [place]);

  return null;
}
