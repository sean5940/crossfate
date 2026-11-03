"use client";

/**
 * 마운트 때 이벤트를 한 번 보낸다. 개발 모드의 효과 두 번 실행은 ref 로 막는다.
 */
import { useEffect, useRef } from "react";
import { trackEvent } from "@/lib/analytics/client";
import type {
  AnalyticsEventName,
  AnalyticsEventParamMap,
} from "@/lib/analytics/events";

export function TrackOnMount<E extends AnalyticsEventName>(props: {
  event: E;
  params: AnalyticsEventParamMap[E];
}): null {
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    trackEvent(props.event, props.params);
    // 마운트 때 한 번만 보내려고 의존성 배열을 비운다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
